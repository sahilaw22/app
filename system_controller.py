import os
import pyautogui
import requests

class SystemController:
    def open_app(self, app_name):
        if app_name == "chrome":
            os.system("start chrome")
        elif app_name == "notepad":
            os.system("start notepad")
        elif app_name == "cmd":
            os.system("start cmd")
        else:
            os.system(f"start {app_name}")

    def close_app(self, process_name):
        os.system(f"taskkill /f /im {process_name}.exe")

    def click(self, x=None, y=None):
        if x and y:
            pyautogui.click(x, y)
        else:
            pyautogui.click()

    def type_text(self, text):
        pyautogui.write(text)

    def press_key(self, key):
        pyautogui.press(key)

    def move_mouse(self, x, y):
        pyautogui.moveTo(x, y)

    def download_file(self, url, filename):
        try:
            response = requests.get(url)
            with open(filename, 'wb') as file:
                file.write(response.content)
            return f"Downloaded to {filename}"
        except Exception as e:
            return f"Download failed: {e}"

    def find_file(self, filename, start_dir="C:\\"):
        for root, dirs, files in os.walk(start_dir):
            if filename in files:
                return os.path.join(root, filename)
        return "File not found"