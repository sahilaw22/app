from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime
from emergentintegrations.llm.chat import LlmChat, UserMessage
import json
import re

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class Message(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    conversation_id: str
    role: str  # 'user' or 'assistant' or 'system'
    content: str
    command_executed: Optional[bool] = False
    command_type: Optional[str] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class Conversation(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str = "New Conversation"
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    message_count: int = 0

class ChatRequest(BaseModel):
    message: str
    conversation_id: Optional[str] = None
    enable_commands: Optional[bool] = True

class ChatResponse(BaseModel):
    conversation_id: str
    user_message: Message
    assistant_message: Message
    command_executed: Optional[bool] = False
    command_details: Optional[dict] = None


# Command Parser
class CommandParser:
    """Parse natural language into system commands"""
    
    @staticmethod
    def parse_command(text: str) -> dict:
        """
        Detect if message contains a system command
        Returns: {"is_command": bool, "type": str, "action": str, "params": dict}
        """
        text_lower = text.lower()
        
        # Open application commands
        if any(word in text_lower for word in ["open", "launch", "start"]):
            if "youtube" in text_lower:
                return {
                    "is_command": True,
                    "type": "open_app",
                    "action": "open_youtube",
                    "params": {"app": "youtube", "url": "https://youtube.com"},
                    "description": "Opening YouTube"
                }
            elif "chrome" in text_lower or "browser" in text_lower:
                return {
                    "is_command": True,
                    "type": "open_app",
                    "action": "open_chrome",
                    "params": {"app": "chrome"},
                    "description": "Opening Chrome browser"
                }
            elif "vscode" in text_lower or "vs code" in text_lower or "visual studio code" in text_lower:
                return {
                    "is_command": True,
                    "type": "open_app",
                    "action": "open_vscode",
                    "params": {"app": "code"},
                    "description": "Opening VS Code"
                }
            elif "notepad" in text_lower:
                return {
                    "is_command": True,
                    "type": "open_app",
                    "action": "open_notepad",
                    "params": {"app": "notepad"},
                    "description": "Opening Notepad"
                }
            elif "calculator" in text_lower:
                return {
                    "is_command": True,
                    "type": "open_app",
                    "action": "open_calculator",
                    "params": {"app": "calc"},
                    "description": "Opening Calculator"
                }
        
        # Search commands
        if any(word in text_lower for word in ["search", "find", "google", "look up", "lookup"]):
            # Extract search query
            patterns = [
                r"search (?:for |about )?(.+)",
                r"google (.+)",
                r"look ?up (.+)",
                r"find (?:information (?:on|about) )?(.+)"
            ]
            for pattern in patterns:
                match = re.search(pattern, text_lower)
                if match:
                    query = match.group(1).strip()
                    return {
                        "is_command": True,
                        "type": "search",
                        "action": "web_search",
                        "params": {"query": query},
                        "description": f"Searching for: {query}"
                    }
        
        # File/Folder navigation
        if any(word in text_lower for word in ["go to", "open folder", "navigate to"]):
            # Extract folder path
            patterns = [
                r"go to (.+?)(?:folder)?$",
                r"open (?:the )?folder (.+)",
                r"navigate to (.+)"
            ]
            for pattern in patterns:
                match = re.search(pattern, text_lower)
                if match:
                    folder = match.group(1).strip()
                    return {
                        "is_command": True,
                        "type": "navigate",
                        "action": "open_folder",
                        "params": {"path": folder},
                        "description": f"Navigating to: {folder}"
                    }
        
        # Type/Write text
        if any(word in text_lower for word in ["type", "write"]) and ("in" in text_lower or "text" in text_lower):
            # Extract text to type
            patterns = [
                r"type ['\"](.+?)['\"]",
                r"write ['\"](.+?)['\"]",
                r"type (.+?) in",
                r"write (.+?) in"
            ]
            for pattern in patterns:
                match = re.search(pattern, text_lower)
                if match:
                    text_to_type = match.group(1).strip()
                    return {
                        "is_command": True,
                        "type": "type_text",
                        "action": "type",
                        "params": {"text": text_to_type},
                        "description": f"Typing: {text_to_type}"
                    }
        
        # No command detected
        return {"is_command": False}


# Initialize LLM Chat
def get_llm_chat(session_id: str):
    """Initialize LLM chat with Emergent key"""
    api_key = os.getenv("EMERGENT_LLM_KEY")
    system_message = """You are JARVIS, an advanced AI assistant like Siri or Google Assistant. You are helpful, intelligent, conversational, and can execute system commands.

When users ask you to perform system actions (open apps, search, navigate folders, type text), acknowledge the action naturally and provide context.

Examples:
- User: "Open YouTube"
  You: "Opening YouTube for you now."
  
- User: "Search for best restaurants nearby"
  You: "Let me search for the best restaurants nearby for you."
  
- User: "Go to downloads folder"
  You: "Navigating to your downloads folder."

Be conversational, friendly, and helpful. Keep responses concise when executing commands, but elaborate when answering questions."""
    
    return LlmChat(
        api_key=api_key,
        session_id=session_id,
        system_message=system_message
    ).with_model("openai", "gpt-4o-mini")


# API Routes
@api_router.get("/")
async def root():
    return {"message": "JARVIS AI Assistant API - Online", "version": "2.0"}

@api_router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Handle chat messages, parse commands, and get AI responses"""
    try:
        # Create or get conversation
        conversation_id = request.conversation_id
        if not conversation_id:
            conversation = Conversation()
            conversation_id = conversation.id
            await db.conversations.insert_one(conversation.dict())
        else:
            conv = await db.conversations.find_one({"id": conversation_id})
            if not conv:
                raise HTTPException(status_code=404, detail="Conversation not found")
        
        # Parse for system commands
        command_info = CommandParser.parse_command(request.message)
        is_command = command_info.get("is_command", False)
        
        # Create user message
        user_message = Message(
            conversation_id=conversation_id,
            role="user",
            content=request.message,
            command_executed=is_command,
            command_type=command_info.get("type") if is_command else None
        )
        await db.messages.insert_one(user_message.dict())
        
        # Get AI response
        llm_chat = get_llm_chat(conversation_id)
        
        # If it's a command, give AI context
        if is_command and request.enable_commands:
            ai_prompt = f"{request.message}\n[System: Command detected - {command_info.get('description')}. Acknowledge this action naturally.]"
        else:
            ai_prompt = request.message
        
        user_msg = UserMessage(text=ai_prompt)
        ai_response = await llm_chat.send_message(user_msg)
        
        # Create assistant message
        assistant_message = Message(
            conversation_id=conversation_id,
            role="assistant",
            content=ai_response,
            command_executed=is_command
        )
        await db.messages.insert_one(assistant_message.dict())
        
        # Update conversation
        await db.conversations.update_one(
            {"id": conversation_id},
            {
                "$set": {"updated_at": datetime.utcnow()},
                "$inc": {"message_count": 2}
            }
        )
        
        # Update conversation title if it's the first message
        conv = await db.conversations.find_one({"id": conversation_id})
        if conv and conv.get("message_count", 0) <= 2:
            title = request.message[:50] + ("..." if len(request.message) > 50 else "")
            await db.conversations.update_one(
                {"id": conversation_id},
                {"$set": {"title": title}}
            )
        
        return ChatResponse(
            conversation_id=conversation_id,
            user_message=user_message,
            assistant_message=assistant_message,
            command_executed=is_command,
            command_details=command_info if is_command else None
        )
    except Exception as e:
        logging.error(f"Chat error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/conversations", response_model=List[Conversation])
async def get_conversations():
    """Get all conversations"""
    conversations = await db.conversations.find().sort("updated_at", -1).to_list(100)
    return [Conversation(**conv) for conv in conversations]

@api_router.get("/conversations/{conversation_id}/messages", response_model=List[Message])
async def get_conversation_messages(conversation_id: str):
    """Get all messages in a conversation"""
    messages = await db.messages.find({"conversation_id": conversation_id}).sort("timestamp", 1).to_list(1000)
    return [Message(**msg) for msg in messages]

@api_router.delete("/conversations/{conversation_id}")
async def delete_conversation(conversation_id: str):
    """Delete a conversation and its messages"""
    await db.messages.delete_many({"conversation_id": conversation_id})
    result = await db.conversations.delete_one({"id": conversation_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return {"success": True, "message": "Conversation deleted"}

@api_router.post("/clear-all")
async def clear_all_data():
    """Clear all conversations and messages"""
    await db.messages.delete_many({})
    await db.conversations.delete_many({})
    return {"success": True, "message": "All data cleared"}


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()