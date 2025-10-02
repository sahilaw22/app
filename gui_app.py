import customtkinter as ctk
from threading import Thread
import requests
import json
from voice_engine import VoiceEngine
from system_controller import SystemController
import os
from dotenv import load_dotenv

load_dotenv()

ctk.set_appearance_mode("dark")
ctk.set_default_color_theme("blue")

class JarvisGUI(ctk.CTk):
    def __init__(self):
        super().__init__()
        self.title("J.A.R.V.I.S AI Assistant - Desktop Client")
        self.geometry("800x600")
        self.resizable(True, True)

        # Backend URL - Try environment variable first, fallback to localhost
        self.backend_url = os.getenv("BACKEND_URL", "http://localhost:8001")
        self.api_url = f"{self.backend_url}/api"
        
        # Initialize components
        self.voice = VoiceEngine()
        self.sys_controller = SystemController()
        self.conversation_id = None
        self.is_listening = False

        self.status = ctk.StringVar(value="Ready")
        self.create_widgets()
        
        # Test backend connection
        self.test_connection()

    def create_widgets(self):
        # Title
        self.label = ctk.CTkLabel(
            self, 
            text="J.A.R.V.I.S AI Desktop Client", 
            font=("Arial", 28, "bold")
        )
        self.label.pack(pady=20)

        # Status
        self.status_label = ctk.CTkLabel(
            self, 
            textvariable=self.status, 
            font=("Arial", 14)
        )
        self.status_label.pack(pady=5)

        # Connection status
        self.connection_label = ctk.CTkLabel(
            self, 
            text=f"Backend: {self.backend_url}", 
            font=("Arial", 10),
            text_color="gray"
        )
        self.connection_label.pack(pady=2)

        # Console/Chat display
        self.console = ctk.CTkTextbox(
            self, 
            width=720, 
            height=350,
            font=("Consolas", 12)
        )
        self.console.pack(pady=10, padx=20)
        self.console.insert("end", "🤖 JARVIS Desktop Client Ready\n")
        self.console.insert("end", "=" * 50 + "\n\n")

        # Control buttons frame
        self.button_frame = ctk.CTkFrame(self, fg_color="transparent")
        self.button_frame.pack(pady=10)

        # Listen button
        self.listen_btn = ctk.CTkButton(
            self.button_frame, 
            text="🎤 Start Listening",
            command=self.toggle_listening,
            width=180,
            height=40,
            font=("Arial", 14, "bold")
        )
        self.listen_btn.grid(row=0, column=0, padx=10)

        # New conversation button
        self.new_conv_btn = ctk.CTkButton(
            self.button_frame,
            text="➕ New Chat",
            command=self.new_conversation,
            width=140,
            height=40
        )
        self.new_conv_btn.grid(row=0, column=1, padx=10)

        # System control button
        self.system_btn = ctk.CTkButton(
            self.button_frame,
            text="⚙️ System Mode",
            command=self.toggle_system_mode,
            width=140,
            height=40
        )
        self.system_btn.grid(row=0, column=2, padx=10)

        # Text input frame
        self.input_frame = ctk.CTkFrame(self, fg_color="transparent")
        self.input_frame.pack(pady=5, padx=20, fill="x")

        self.text_input = ctk.CTkEntry(
            self.input_frame,
            placeholder_text="Type your message here...",
            height=40,
            font=("Arial", 12)
        )
        self.text_input.pack(side="left", fill="x", expand=True, padx=(0, 10))
        self.text_input.bind("<Return>", lambda e: self.send_text_message())

        self.send_btn = ctk.CTkButton(
            self.input_frame,
            text="Send",
            command=self.send_text_message,
            width=80,
            height=40
        )
        self.send_btn.pack(side="right")

    def test_connection(self):
        """Test connection to backend"""
        try:
            response = requests.get(f"{self.api_url}/", timeout=2)
            if response.status_code == 200:
                self.connection_label.configure(text=f"✅ Connected: {self.backend_url}", text_color="green")
                self.log_message("✅ Backend connection successful\n")
            else:
                self.connection_label.configure(text=f"⚠️ Connection issue: {self.backend_url}", text_color="orange")
        except Exception as e:
            self.connection_label.configure(text=f"❌ Cannot connect: {self.backend_url}", text_color="red")
            self.log_message(f"⚠️ Backend connection failed: {e}\n")
            self.log_message("💡 Using offline mode (limited functionality)\n\n")

    def log_message(self, message):
        """Add message to console"""
        self.console.insert("end", message)
        self.console.see("end")

    def new_conversation(self):
        """Start a new conversation"""
        self.conversation_id = None
        self.console.delete("1.0", "end")
        self.log_message("🆕 New conversation started\n")
        self.log_message("=" * 50 + "\n\n")
        self.status.set("New conversation")

    def toggle_system_mode(self):
        """Toggle between AI chat and system control mode"""
        # This is a placeholder for system control mode
        self.log_message("\n⚙️ System Control Mode\n")
        self.log_message("Available commands:\n")
        self.log_message("  - 'open [app]' - Open application\n")
        self.log_message("  - 'close [app]' - Close application\n")
        self.log_message("  - 'type [text]' - Type text\n")
        self.log_message("  - 'click' - Click mouse\n\n")

    def toggle_listening(self):
        """Toggle voice listening on/off"""
        if self.is_listening:
            self.is_listening = False
            self.listen_btn.configure(text="🎤 Start Listening")
            self.status.set("Stopped listening")
        else:
            self.is_listening = True
            self.listen_btn.configure(text="⏹️ Stop Listening")
            self.status.set("Listening...")
            Thread(target=self.voice_loop, daemon=True).start()

    def voice_loop(self):
        """Continuous voice listening loop"""
        while self.is_listening:
            command = self.voice.listen()
            if command:
                self.log_message(f"🗣️ You: {command}\n")
                self.process_command(command)

    def send_text_message(self):
        """Send text message"""
        message = self.text_input.get().strip()
        if message:
            self.log_message(f"💬 You: {message}\n")
            self.text_input.delete(0, "end")
            self.process_command(message)

    def process_command(self, command):
        """Process command - either send to AI or execute system command"""
        # Check for system commands
        if command.lower().startswith("open "):
            app = command[5:].strip()
            self.log_message(f"🚀 Opening {app}...\n")
            self.sys_controller.open_app(app)
            self.voice.speak(f"Opening {app}")
            return

        elif command.lower().startswith("close "):
            app = command[6:].strip()
            self.log_message(f"❌ Closing {app}...\n")
            self.sys_controller.close_app(app)
            self.voice.speak(f"Closing {app}")
            return

        elif command.lower().startswith("type "):
            text = command[5:].strip()
            self.log_message(f"⌨️ Typing: {text}\n")
            self.sys_controller.type_text(text)
            return

        elif command.lower() == "click":
            self.log_message("🖱️ Clicking...\n")
            self.sys_controller.click()
            return

        # Otherwise, send to AI backend
        Thread(target=self.send_to_ai, args=(command,), daemon=True).start()

    def send_to_ai(self, message):
        """Send message to AI backend"""
        try:
            self.status.set("Thinking...")
            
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
                
                self.log_message(f"🤖 JARVIS: {ai_response}\n\n")
                self.voice.speak(ai_response)
                self.status.set("Ready")
            else:
                error_msg = f"Error: {response.status_code}"
                self.log_message(f"❌ {error_msg}\n\n")
                self.status.set("Error")
                
        except requests.exceptions.Timeout:
            self.log_message("⏱️ Request timed out\n\n")
            self.status.set("Timeout")
        except Exception as e:
            self.log_message(f"❌ Error: {e}\n\n")
            self.status.set("Error")

if __name__ == "__main__":
    app = JarvisGUI()
    app.mainloop()