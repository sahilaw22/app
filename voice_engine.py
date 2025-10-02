import pyttsx3
import speech_recognition as sr

class VoiceEngine:
    def __init__(self):
        self.recognizer = sr.Recognizer()
        self.engine = pyttsx3.init()
        self.set_voice()

    def set_voice(self, rate=180, volume=1.0, voice_id=None):
        voices = self.engine.getProperty('voices')
        self.engine.setProperty('rate', rate)
        self.engine.setProperty('volume', volume)
        self.engine.setProperty('voice', voice_id or voices[1].id)

    def speak(self, text):
        print(f"[AI]: {text}")
        self.engine.say(text)
        self.engine.runAndWait()

    def listen(self):
        with sr.Microphone() as source:
            print("🎙 Listening...")
            self.recognizer.adjust_for_ambient_noise(source)
            audio = self.recognizer.listen(source)
            try:
                command = self.recognizer.recognize_google(audio)
                print(f"🗣 You: {command}")
                return command.lower()
            except sr.UnknownValueError:
                self.speak("Sorry, I didn't understand that.")
                return ""
            except sr.RequestError:
                self.speak("Voice service is down.")
                return ""