# 🚀 J.A.R.V.I.S AI Assistant - Advanced & Fully Functional

An advanced AI assistant system with **both web and desktop interfaces**, powered by state-of-the-art AI technology.

---

## 🌟 What's New

### ✅ **Fully Integrated System**
- 🌐 **Modern Web Interface** - Beautiful, responsive chat UI accessible from any browser
- 🖥️ **Desktop Client** - Enhanced Windows application with voice control
- 🔗 **Connected Architecture** - Desktop client connects to web backend for AI responses
- 🧠 **Advanced AI** - Powered by GPT-4o-mini with Emergent LLM integration
- 💬 **Conversation Management** - Persistent chat history stored in MongoDB
- 🎤 **Voice Integration** - Voice input in both web and desktop versions

---

## 📋 Features

### Web Application
- ✨ Modern, gradient-themed UI with dark mode
- 💬 Real-time chat interface
- 🎤 Browser-based voice input (Web Speech API)
- 📝 Conversation history with sidebar
- 🗑️ Delete conversations
- ➕ Create new conversations
- 📱 Responsive design
- 🔄 Real-time message updates
- 💾 Persistent storage in MongoDB

### Desktop Application
- 🎙️ Advanced voice recognition
- 🗣️ Text-to-speech responses
- 🖱️ Mouse and keyboard automation
- 📂 Open/close Windows applications
- 🔗 Connected to web backend for AI responses
- ⚙️ System control mode
- 💻 Modern CustomTkinter GUI
- 🔌 Connection status monitoring

### Backend API
- 🚀 FastAPI server
- 🧠 AI chat completions
- 💾 MongoDB for data persistence
- 🔐 Secure API endpoints
- 📊 Conversation management
- 🎯 Command processing

---

## 🛠️ Setup Guide

### Prerequisites
```bash
# Backend requirements
- Python 3.8+
- MongoDB
- FastAPI
- Emergent LLM integration

# Frontend requirements
- Node.js 16+
- Yarn package manager
- Modern web browser

# Desktop requirements
- Windows OS
- Python 3.8+
- Microphone for voice input
```

### 1. 🔧 Backend Setup

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Configure environment (.env file)
MONGO_URL="mongodb://localhost:27017"
DB_NAME="jarvis_db"
CORS_ORIGINS="*"
EMERGENT_LLM_KEY=your-emergent-key-here

# Run the server
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

### 2. 🌐 Frontend Setup

```bash
cd frontend

# Install dependencies
yarn install

# Configure environment (.env file)
REACT_APP_BACKEND_URL=http://localhost:8001

# Run development server
yarn start
```

### 3. 🖥️ Desktop Client Setup

```bash
# Install dependencies
pip install -r requirements.txt

# Configure environment (.env file at root)
BACKEND_URL=http://localhost:8001

# Run GUI application
python gui_app.py

# Or run console version
python main_desktop.py
```

---

## 🚀 Quick Start

### For Web Users:
1. Open browser to `http://localhost:3000`
2. Start chatting with JARVIS!
3. Use 🎤 button for voice input
4. All conversations are saved automatically

### For Desktop Users:
1. Run `python gui_app.py`
2. Click "Start Listening" for voice commands
3. Or type messages directly
4. Use system commands: "open chrome", "close notepad", etc.

---

## 📁 Project Structure

```
jarvis-ai-assistant/
├── backend/              # FastAPI server
│   ├── server.py        # Main API with AI integration
│   ├── requirements.txt
│   └── .env
│
├── frontend/            # React web app
│   ├── src/
│   │   ├── App.js      # Main chat interface
│   │   ├── App.css
│   │   └── index.js
│   ├── package.json
│   └── .env
│
├── gui_app.py           # Enhanced desktop GUI
├── main_desktop.py      # Console desktop client
├── voice_engine.py      # Voice I/O system
├── system_controller.py # Windows automation
├── ai_chat_module.py    # Legacy AI module (deprecated)
├── command_parser.py    # Legacy parser (deprecated)
├── requirements.txt     # Desktop dependencies
└── .env                # Desktop configuration
```

---

## 🎯 Usage Examples

### Web Interface:
```
You: What's the weather like today?
JARVIS: I can help you with that! However, I don't have 
        real-time weather data access. You can check...

You: Tell me a joke
JARVIS: Why don't scientists trust atoms? 
        Because they make up everything! 😄
```

### Desktop Voice Commands:
```
You: "Hey JARVIS, open Chrome"
JARVIS: "Opening Chrome"

You: "Search for best pizza near me"
JARVIS: "Searching for best pizza near me"

You: "What is artificial intelligence?"
JARVIS: "Artificial intelligence is..."
```

### System Commands:
- `open [application]` - Opens Windows applications
- `close [application]` - Closes applications
- `type [text]` - Types text at cursor position
- `click` - Performs mouse click
- `search [query]` - Opens Google search

---

## 🔌 API Endpoints

### Chat
```http
POST /api/chat
{
  "message": "Hello JARVIS",
  "conversation_id": "optional-uuid"
}
```

### Get Conversations
```http
GET /api/conversations
```

### Get Messages
```http
GET /api/conversations/{conversation_id}/messages
```

### Delete Conversation
```http
DELETE /api/conversations/{conversation_id}
```

### Voice Command
```http
POST /api/voice-command
{
  "command": "open chrome",
  "conversation_id": "optional-uuid"
}
```

---

## 🎨 Customization

### Change AI Model
Edit `backend/server.py`:
```python
def get_llm_chat(session_id: str):
    return LlmChat(
        api_key=api_key,
        session_id=session_id,
        system_message="Your custom system message"
    ).with_model("openai", "gpt-4o")  # Change model here
```

### Customize UI Theme
Edit `frontend/src/App.js` - Change Tailwind classes:
```javascript
// Current: Purple gradient theme
className="bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900"

// Example: Blue theme
className="bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900"
```

---

## 🔮 Advanced Features

### Wake Word Detection (Coming Soon)
- "Hey JARVIS" activation
- Always-on listening mode
- Background operation

### Multi-User Support
- User authentication
- Personal conversation history
- User preferences

### Enhanced System Control
- Volume control
- Spotify/YouTube integration
- Email sending
- Calendar management

---

## 🐛 Troubleshooting

### Backend won't start
```bash
# Check MongoDB is running
sudo systemctl status mongodb

# Check port availability
lsof -i :8001
```

### Frontend can't connect
```bash
# Verify backend URL in .env
cat frontend/.env

# Check CORS settings in backend
```

### Voice not working (Desktop)
```bash
# Check microphone permissions
# Test with: python -c "import speech_recognition as sr; print(sr.Microphone.list_microphone_names())"
```

---

## 🤝 Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Submit a pull request

---

## 📄 License

MIT License - Feel free to use and modify!

---

## 🙏 Credits

- Built with ❤️ using FastAPI, React, and OpenAI
- Inspired by Marvel's JARVIS
- Powered by Emergent LLM integration

---

## 📞 Support

For issues and questions:
- Check troubleshooting section
- Review API documentation
- Check backend logs: `tail -f /var/log/supervisor/backend.*.log`

---

**Made with ❤️ by your AI Engineering team**

🚀 **Ready to experience the future of AI assistants!**