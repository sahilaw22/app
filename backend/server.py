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
    role: str  # 'user' or 'assistant'
    content: str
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

class ChatResponse(BaseModel):
    conversation_id: str
    user_message: Message
    assistant_message: Message

class VoiceCommandRequest(BaseModel):
    command: str
    conversation_id: Optional[str] = None

class CommandResponse(BaseModel):
    success: bool
    message: str
    response: Optional[str] = None


# Initialize LLM Chat
def get_llm_chat(session_id: str):
    """Initialize LLM chat with Emergent key"""
    api_key = os.getenv("EMERGENT_LLM_KEY")
    return LlmChat(
        api_key=api_key,
        session_id=session_id,
        system_message="You are JARVIS, an advanced AI assistant inspired by Tony Stark's AI. You are helpful, intelligent, and slightly witty. You assist users with their tasks, answer questions, and provide information in a professional yet friendly manner."
    ).with_model("openai", "gpt-4o-mini")


# API Routes
@api_router.get("/")
async def root():
    return {"message": "JARVIS AI Assistant API - Online"}

@api_router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Handle chat messages and get AI responses"""
    try:
        # Create or get conversation
        conversation_id = request.conversation_id
        if not conversation_id:
            # Create new conversation
            conversation = Conversation()
            conversation_id = conversation.id
            await db.conversations.insert_one(conversation.dict())
        else:
            # Check if conversation exists
            conv = await db.conversations.find_one({"id": conversation_id})
            if not conv:
                raise HTTPException(status_code=404, detail="Conversation not found")
        
        # Create user message
        user_message = Message(
            conversation_id=conversation_id,
            role="user",
            content=request.message
        )
        await db.messages.insert_one(user_message.dict())
        
        # Get AI response using LLM Chat
        llm_chat = get_llm_chat(conversation_id)
        user_msg = UserMessage(text=request.message)
        ai_response = await llm_chat.send_message(user_msg)
        
        # Create assistant message
        assistant_message = Message(
            conversation_id=conversation_id,
            role="assistant",
            content=ai_response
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
            # Generate title from first message
            title = request.message[:50] + ("..." if len(request.message) > 50 else "")
            await db.conversations.update_one(
                {"id": conversation_id},
                {"$set": {"title": title}}
            )
        
        return ChatResponse(
            conversation_id=conversation_id,
            user_message=user_message,
            assistant_message=assistant_message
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
    # Delete messages
    await db.messages.delete_many({"conversation_id": conversation_id})
    # Delete conversation
    result = await db.conversations.delete_one({"id": conversation_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return {"success": True, "message": "Conversation deleted"}

@api_router.post("/voice-command", response_model=CommandResponse)
async def process_voice_command(request: VoiceCommandRequest):
    """Process voice commands with AI interpretation"""
    try:
        # Get AI to interpret and execute command
        conversation_id = request.conversation_id or str(uuid.uuid4())
        llm_chat = get_llm_chat(conversation_id)
        
        # Send command to AI
        command_message = UserMessage(text=f"Voice command: {request.command}")
        response = await llm_chat.send_message(command_message)
        
        return CommandResponse(
            success=True,
            message="Command processed",
            response=response
        )
    except Exception as e:
        logging.error(f"Voice command error: {e}")
        return CommandResponse(
            success=False,
            message=str(e),
            response=None
        )

@api_router.post("/clear-all")
async def clear_all_data():
    """Clear all conversations and messages (useful for testing)"""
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