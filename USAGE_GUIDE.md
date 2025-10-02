# 🎤 JARVIS Voice Assistant - Complete Usage Guide

## 🌟 Overview

JARVIS is your personal AI assistant with a clean, modern interface (like ChatGPT/Claude) that can:
- 💬 Have natural conversations
- 🖥️ Control your system (open apps, search, navigate)
- 🎤 Listen to your voice commands
- 🗣️ Speak responses back to you
- 📝 Remember conversation history

---

## 🎯 How to Use

### 🌐 Web Interface

**Access:** https://function-boost-2.preview.emergentagent.com/

#### Features:
1. **Voice Input** 🎤
   - Click the microphone button
   - Speak your command or question
   - It will transcribe to text automatically
   - Click again to stop listening

2. **Voice Output** 🔊
   - Toggle speaker icon in top-right to enable/disable
   - When enabled, JARVIS will speak all responses
   - Click "Speaking..." to stop mid-speech

3. **Text Chat** 💬
   - Type in the message box at bottom
   - Press Enter to send
   - Shift+Enter for new line

4. **Conversations** 📚
   - All chats are saved automatically
   - Click conversation in sidebar to resume
   - Click trash icon to delete
   - Click + to start fresh conversation

---

## 🎮 Commands You Can Use

### 🚀 Open Applications

```
"Open YouTube"
"Launch Chrome"
"Open VS Code"
"Start Notepad"
"Open Calculator"
"Launch Spotify"
```

**What happens:**
- JARVIS acknowledges: "Opening YouTube for you now"
- Command is executed automatically
- "✓ Command executed" indicator appears

### 🔍 Web Search

```
"Search for best AI tools 2025"
"Google latest tech news"
"Find restaurants near me"
"Look up Python tutorials"
```

**What happens:**
- Opens Google search with your query
- Shows search results in new tab

### 📁 Navigate Folders

```
"Go to Downloads"
"Open Documents folder"
"Navigate to Desktop"
"Go to Pictures"
```

**What happens:**
- Opens the specified folder in File Explorer
- Works with common folders automatically

### ⌨️ Type Text

```
"Type 'Hello World'"
"Write 'import React' in VS Code"
```

**What happens:**
- Types the text at your current cursor position
- Useful for quick text insertion

### 💬 General Chat

```
"What's the weather today?"
"Tell me a joke"
"Explain quantum computing"
"Help me write an email"
```

**What happens:**
- AI provides intelligent responses
- No command execution, just conversation

---

## 🎤 Voice Interaction Examples

### Example 1: Opening YouTube
**You:** *Click mic* "Open YouTube for me"
**JARVIS:** *Speaks* "Opening YouTube for you now. Enjoy browsing!"
**Result:** YouTube opens in browser

### Example 2: Search Query
**You:** "Search for best programming languages 2025"
**JARVIS:** *Speaks* "Let me search for the best programming languages 2025 for you."
**Result:** Google search opens with results

### Example 3: Regular Question
**You:** "What can you help me with?"
**JARVIS:** *Speaks* "I can assist you with a variety of tasks! Here are some things I can do..."
**Result:** Lists capabilities in chat

---

## 🖥️ Desktop Client (Full System Control)

### Running Desktop Client

```bash
# GUI Version (Recommended)
python gui_app.py

# Console Version
python main_desktop.py
```

### Desktop-Only Features
- ✅ Full Windows system control
- ✅ Mouse and keyboard automation
- ✅ Open/close any application
- ✅ File system navigation
- ✅ Typing in active window
- ✅ Click and move mouse
- ✅ Offline mode available

### Desktop Commands

**Open Applications:**
```
"Open Chrome"
"Open VS Code"
"Open Notepad"
"Launch Calculator"
```

**System Control:**
```
"Type Hello World"
"Click"
"Move mouse to 500 300"
"Press Enter"
```

**File Management:**
```
"Go to Downloads folder"
"Open Documents"
"Find myfile.txt"
```

**Web Actions:**
```
"Search for Python tutorials"
"Open YouTube"
```

---

## 🎨 Interface Guide

### Clean, Modern Design
The interface is inspired by ChatGPT/Claude with:
- ✨ White/light theme
- 📱 Minimal, clean design
- 🎯 Focus on conversation
- 🔲 Simple, intuitive controls

### Layout:
```
┌─────────────┬──────────────────────────┐
│             │    🔊 Voice Toggle       │
│  Sidebar    ├──────────────────────────┤
│             │                          │
│ + New Chat  │    Chat Messages         │
│             │                          │
│ Convos...   │    J = JARVIS            │
│             │    Y = You               │
│             │                          │
│             ├──────────────────────────┤
│             │ 🎤 Message Box 📤        │
└─────────────┴──────────────────────────┘
```

### Visual Indicators:
- **🎤 Red mic** = Listening to your voice
- **🔴 Speaking...** = JARVIS is talking
- **✓ Command executed** = Action completed
- **⏳ Thinking...** = AI processing

---

## 💡 Pro Tips

### 1. Natural Language
You don't need exact commands. JARVIS understands natural speech:
- ❌ "execute command open youtube"
- ✅ "Hey, can you open YouTube for me?"

### 2. Multitasking
Ask multiple things in sequence:
```
"Open VS Code, then search for React hooks tutorial"
```

### 3. Voice + Text
Mix both methods:
- Use voice for quick commands
- Use text for complex questions
- Switch anytime!

### 4. Conversation Context
JARVIS remembers your conversation:
```
You: "Open YouTube"
JARVIS: "Opening YouTube for you"
You: "Now search for cooking videos"
JARVIS: "Searching for cooking videos"
```

### 5. Toggle Voice Output
- Turn off voice for quiet environments
- Turn on for hands-free experience
- Speaker icon in top-right

---

## 🔧 Troubleshooting

### Voice Input Not Working?
1. Check browser permissions (Allow microphone)
2. Try Chrome/Edge (best support)
3. Click mic button again to restart
4. Speak clearly, not too fast

### Voice Output Not Working?
1. Check speaker icon is blue (enabled)
2. Unmute your system volume
3. Try different browser
4. Check browser doesn't have tabs muted

### Commands Not Executing?
1. **Web Version:** Commands are detected but need desktop client for full execution
2. **Desktop Client:** Make sure you're running `python gui_app.py`
3. Check if app names are correct (e.g., "Chrome" not "Google")

### App Won't Open?
1. Make sure app is installed
2. Try full name: "Visual Studio Code" instead of "VSCode"
3. Check if app is already open

---

## 🎯 Best Use Cases

### 1. **Hands-Free Computing**
Control your computer while:
- Cooking and need a recipe
- Exercising and want music
- Working and need to multitask

### 2. **Quick Commands**
Faster than clicking through menus:
- "Open YouTube" vs navigating to browser → bookmarks → YouTube
- "Search for weather" vs typing in search bar

### 3. **Accessibility**
Great for:
- Visual impairments (voice input/output)
- Physical limitations (voice control)
- Multitasking scenarios

### 4. **Productivity**
Combine tasks:
- "Open VS Code and search for Python decorators"
- "Go to Documents folder"
- Quick text insertion

### 5. **Learning & Information**
Ask anything:
- Explanations
- Tutorials
- Quick facts
- Recommendations

---

## 📱 Platform Support

### ✅ Web Interface (All Platforms)
- Windows ✅
- macOS ✅
- Linux ✅
- Mobile (iOS/Android) ✅

### ⚙️ Desktop Client (Limited)
- Windows ✅ (Full support)
- macOS ⚠️ (Partial - basic commands)
- Linux ⚠️ (Partial - basic commands)

---

## 🎪 Example Sessions

### Session 1: Productivity
```
You: "Open VS Code"
JARVIS: "Opening VS Code for you"
You: "Search for React best practices"
JARVIS: "Searching for React best practices"
You: "What are React hooks?"
JARVIS: "React hooks are functions that let you use state..."
```

### Session 2: Entertainment
```
You: "Open YouTube"
JARVIS: "Opening YouTube for you. Enjoy browsing!"
You: "Search for funny cat videos"
JARVIS: "Searching for funny cat videos for you"
```

### Session 3: General Assistant
```
You: "What's 15% of 200?"
JARVIS: "15% of 200 is 30"
You: "Open Calculator"
JARVIS: "Opening Calculator for you"
```

---

## 🔐 Privacy & Data

- 💾 Conversations stored locally in MongoDB
- 🔒 No data shared with third parties
- 🗑️ Delete conversations anytime
- 🎤 Voice not recorded (real-time transcription only)
- 🔑 Emergent LLM Key used for AI (secure)

---

## 🚀 Getting Started - Quick Start

1. **Open the web app:** https://function-boost-2.preview.emergentagent.com/
2. **Try a command:** Click mic and say "Open YouTube"
3. **Ask a question:** Type "What can you do?"
4. **Enable voice:** Click speaker icon for voice responses
5. **Start chatting!** 🎉

---

## 📞 Support

Having issues? Check:
- Browser compatibility (Chrome/Edge recommended)
- Microphone permissions
- System volume
- Backend status
- This guide's troubleshooting section

---

**Made with ❤️ - Your AI Assistant is Ready!**

🎤 Say "Hello JARVIS" to get started!