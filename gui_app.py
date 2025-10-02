import customtkinter as ctk
from threading import Thread
from main import run_assistant

ctk.set_appearance_mode("dark")
ctk.set_default_color_theme("blue")

class JarvisGUI(ctk.CTk):
    def __init__(self):
        super().__init__()
        self.title("J.A.R.V.I.S AI Assistant")
        self.geometry("600x400")
        self.resizable(False, False)

        self.status = ctk.StringVar(value="Idle")
        self.create_widgets()

    def create_widgets(self):
        self.label = ctk.CTkLabel(self, text="J.A.R.V.I.S AI", font=("Arial", 28))
        self.label.pack(pady=20)

        self.status_label = ctk.CTkLabel(self, textvariable=self.status, font=("Arial", 16))
        self.status_label.pack(pady=5)

        self.console = ctk.CTkTextbox(self, width=520, height=200)
        self.console.pack(pady=10)

        self.listen_btn = ctk.CTkButton(self, text="Start Listening", command=self.start_jarvis)
        self.listen_btn.pack(pady=10)

    def start_jarvis(self):
        self.status.set("Listening...")
        self.console.insert("end", ">> Voice Assistant Started...\n")
        Thread(target=run_assistant, daemon=True).start()

if __name__ == "__main__":
    app = JarvisGUI()
    app.mainloop()