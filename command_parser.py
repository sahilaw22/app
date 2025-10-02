from ai_chat_module import ChatGPT_AI

class CommandParser:
    def __init__(self, voice_engine, system_controller):
        self.voice = voice_engine
        self.sys = system_controller
        self.ai = ChatGPT_AI()

    def handle(self, command):
        if "open" in command:
            app = command.replace("open", "").strip()
            self.voice.speak(f"Opening {app}")
            self.sys.open_app(app)

        elif "close" in command:
            app = command.replace("close", "").strip()
            self.voice.speak(f"Closing {app}")
            self.sys.close_app(app)

        elif "type" in command:
            text = command.replace("type", "").strip()
            self.voice.speak("Typing text.")
            self.sys.type_text(text)

        elif "click" in command:
            self.voice.speak("Clicking")
            self.sys.click()

        elif "press enter" in command:
            self.sys.press_key("enter")

        elif "move mouse" in command:
            self.sys.move_mouse(300, 300)

        elif "search" in command:
            from webbrowser import open as browse
            query = command.replace("search", "").strip()
            self.voice.speak(f"Searching for {query}")
            browse(f"https://www.google.com/search?q={query}")

        elif command.startswith("jarvis") or "what is" in command or "who is" in command:
            self.voice.speak("Thinking...")
            response = self.ai.ask(command)
            self.voice.speak(response)

        elif "exit" in command or "stop" in command:
            self.voice.speak("Goodbye.")
            exit()
        else:
            self.voice.speak("I didn't understand that command.")