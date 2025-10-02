"""
Enhanced desktop client for JARVIS AI Assistant
Connects to web backend for AI responses
Includes voice recognition and system control
"""

from voice_engine import VoiceEngine
from system_controller import SystemController
import requests
import os
from dotenv import load_dotenv

load_dotenv()

class JarvisDesktopClient:
    def __init__(self):
        self.voice = VoiceEngine()
        self.sys_controller = SystemController()
        self.backend_url = os.getenv("BACKEND_URL", "http://localhost:8001")
        self.api_url = f"{self.backend_url}/api"
        self.conversation_id = None
        
        # Test connection
        self.test_connection()

    def test_connection(self):
        """Test backend connection"""
        try:
            response = requests.get(f"{self.api_url}/", timeout=2)
            if response.status_code == 200:
                print("✅ Connected to JARVIS backend")
                self.voice.speak("Backend connection successful")
            else:
                print("⚠️ Backend connection issue")
        except Exception as e:
            print(f"❌ Cannot connect to backend: {e}")
            print("💡 Running in offline mode (limited functionality)")

    def process_command(self, command):
        """Process voice command"""
        command = command.lower()
        
        # System commands
        if "open" in command:
            app = command.replace("open", "").strip()
            print(f"🚀 Opening {app}")
            self.sys_controller.open_app(app)
            self.voice.speak(f"Opening {app}")
            
        elif "close" in command:
            app = command.replace("close", "").strip()
            print(f"❌ Closing {app}")
            self.sys_controller.close_app(app)
            self.voice.speak(f"Closing {app}")
            
        elif "type" in command:
            text = command.replace("type", "").strip()
            print(f"⌨️ Typing: {text}")
            self.sys_controller.type_text(text)
            
        elif "click" in command:
            print("🖱️ Clicking")
            self.sys_controller.click()
            
        elif "search" in command:
            from webbrowser import open as browse
            query = command.replace("search", "").strip()
            print(f"🔍 Searching for: {query}")
            self.voice.speak(f"Searching for {query}")
            browse(f"https://www.google.com/search?q={query}")
            
        elif "exit" in command or "stop" in command or "quit" in command:
            self.voice.speak("Goodbye")
            exit()
            
        else:
            # Send to AI backend
            self.send_to_ai(command)

    def send_to_ai(self, message):
        """Send message to AI backend"""
        try:
            print("🤔 Thinking...")
            self.voice.speak("Let me think about that")
            
            payload = {
                "message": message,
                "conversation_id": self.conversation_id
            }
            
            response = requests.post(
                f"{self.api_url}/chat",
                json=payload,
                timeout=30
            )
            
            if response.status_code == 200:
                data = response.json()
                self.conversation_id = data["conversation_id"]
                ai_response = data["assistant_message"]["content"]
                
                print(f"🤖 JARVIS: {ai_response}")
                self.voice.speak(ai_response)
            else:
                error_msg = f"Error: {response.status_code}"
                print(f"❌ {error_msg}")
                self.voice.speak("Sorry, I encountered an error")
                
        except Exception as e:
            print(f"❌ Error: {e}")
            self.voice.speak("Sorry, I couldn't process that request")

    def run(self):
        """Main loop"""
        self.voice.speak("JARVIS desktop client at your service. Awaiting your command.")
        print("\n🤖 JARVIS Desktop Client")
        print("=" * 50)
        print("System commands: open, close, type, click, search")
        print("AI commands: Ask anything!")
        print("Say 'exit' or 'stop' to quit")
        print("=" * 50 + "\n")
        
        while True:
            command = self.voice.listen()
            if command:
                print(f"🗣️ You: {command}")
                self.process_command(command)

if __name__ == "__main__":
    client = JarvisDesktopClient()
    client.run()