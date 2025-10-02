# 🧠 J.A.R.V.I.S AI Assistant for Windows

A voice-activated personal assistant inspired by Marvel's JARVIS. It can control your Windows system via voice commands, open/close apps, type, click, search the web, and even chat with you using ChatGPT.

---

## ✅ Features

- 🎤 Voice recognition
- 🗣 Text-to-speech replies
- 🖱 Mouse and keyboard automation
- 📂 Open/close apps
- 🌐 Web search and AI Q&A via ChatGPT
- 🧠 Smart GUI with background mode
- 📦 Ready to compile into `.exe` (PyInstaller)
- 🔐 Secure `.env` for your OpenAI API key

---

## 🛠 Setup Guide

### 1. 🔽 Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. 🔑 Add Your API Key
Edit `.env` file:
```
OPENAI_API_KEY=your-openai-api-key-here
```

### 3. 🖥️ Run GUI Assistant
```bash
python gui_app.py
```

---

## 🔧 Build `.exe` File (Windows)
```bash
pip install pyinstaller
pyinstaller jarvis.spec
```

The `.exe` will be generated in the `dist/` folder.

---

## 📁 File Structure

| File | Purpose |
|------|---------|
| `gui_app.py` | Main GUI app |
| `main.py` | Console-only mode |
| `voice_engine.py` | Voice I/O |
| `system_controller.py` | OS controls |
| `ai_chat_module.py` | ChatGPT replies |
| `command_parser.py` | Command handler |
| `.env` | API key config |
| `requirements.txt` | Dependency list |
| `jarvis.spec` | EXE build config |
| `README.md` | Setup and usage guide |

---

## 🔜 Upcoming Features

- ✅ Wake-word ("Hey Jarvis") detection
- ✅ YouTube/Spotify/Volume commands
- ✅ Email & notifications
- ✅ Face recognition alerts
- ✅ Local/offline fallback LLM

Stay tuned for the next updates!

---
Made with ❤️ by your Python AI engineer.