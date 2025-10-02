from voice_engine import VoiceEngine
from system_controller import SystemController
from command_parser import CommandParser

def run_assistant():
    voice = VoiceEngine()
    sys_controller = SystemController()
    parser = CommandParser(voice, sys_controller)

    voice.speak("JARVIS at your service. Awaiting your command.")
    while True:
        command = voice.listen()
        if command:
            parser.handle(command)

if __name__ == "__main__":
    run_assistant()