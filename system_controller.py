import os
import pyautogui
import requests
import webbrowser
import subprocess
import platform

class SystemController:
    """Enhanced system controller with full system access capabilities"""
    
    def __init__(self):
        self.system = platform.system()
    
    def open_app(self, app_name):
        """Open applications with smart detection"""
        app_lower = app_name.lower()
        
        if self.system == "Windows":
            if "youtube" in app_lower:
                webbrowser.open("https://youtube.com")
                return "Opened YouTube in browser"
            elif "chrome" in app_lower or "browser" in app_lower:
                os.system("start chrome")
                return "Opened Chrome browser"
            elif "vscode" in app_lower or "vs code" in app_lower or "visual studio code" in app_lower:
                try:
                    subprocess.Popen(["code"])
                    return "Opened VS Code"
                except:
                    os.system("start code")
                    return "Opened VS Code"
            elif "notepad" in app_lower:
                os.system("start notepad")
                return "Opened Notepad"
            elif "calculator" in app_lower or "calc" in app_lower:
                os.system("start calc")
                return "Opened Calculator"
            elif "cmd" in app_lower or "command prompt" in app_lower:
                os.system("start cmd")
                return "Opened Command Prompt"
            elif "explorer" in app_lower or "file explorer" in app_lower:
                os.system("start explorer")
                return "Opened File Explorer"
            elif "spotify" in app_lower:
                os.system("start spotify:")
                return "Opened Spotify"
            elif "discord" in app_lower:
                os.system("start discord:")
                return "Opened Discord"
            else:
                os.system(f"start {app_name}")
                return f"Attempted to open {app_name}"
        
        elif self.system == "Darwin":  # macOS
            if "youtube" in app_lower:
                webbrowser.open("https://youtube.com")
                return "Opened YouTube in browser"
            elif "chrome" in app_lower:
                os.system("open -a 'Google Chrome'")
                return "Opened Chrome"
            elif "vscode" in app_lower or "code" in app_lower:
                os.system("open -a 'Visual Studio Code'")
                return "Opened VS Code"
            else:
                os.system(f"open -a '{app_name}'")
                return f"Attempted to open {app_name}"
        
        elif self.system == "Linux":
            if "youtube" in app_lower:
                webbrowser.open("https://youtube.com")
                return "Opened YouTube in browser"
            else:
                os.system(f"{app_name} &")
                return f"Attempted to open {app_name}"

    def close_app(self, process_name):
        """Close applications"""
        if self.system == "Windows":
            os.system(f"taskkill /f /im {process_name}.exe")
            return f"Closed {process_name}"
        elif self.system == "Darwin":
            os.system(f"killall '{process_name}'")
            return f"Closed {process_name}"
        elif self.system == "Linux":
            os.system(f"pkill -f {process_name}")
            return f"Closed {process_name}"

    def web_search(self, query):
        """Perform web search"""
        search_url = f"https://www.google.com/search?q={query.replace(' ', '+')}"
        webbrowser.open(search_url)
        return f"Searching for: {query}"

    def open_folder(self, path):
        """Navigate to folder"""
        expanded_path = os.path.expanduser(path)
        
        # Handle common folder names
        common_folders = {
            "downloads": os.path.expanduser("~/Downloads"),
            "documents": os.path.expanduser("~/Documents"),
            "desktop": os.path.expanduser("~/Desktop"),
            "pictures": os.path.expanduser("~/Pictures"),
            "videos": os.path.expanduser("~/Videos"),
            "music": os.path.expanduser("~/Music"),
        }
        
        folder_lower = path.lower()
        if folder_lower in common_folders:
            expanded_path = common_folders[folder_lower]
        
        if os.path.exists(expanded_path):
            if self.system == "Windows":
                os.startfile(expanded_path)
            elif self.system == "Darwin":
                os.system(f"open '{expanded_path}'")
            elif self.system == "Linux":
                os.system(f"xdg-open '{expanded_path}'")
            return f"Opened folder: {expanded_path}"
        else:
            return f"Folder not found: {path}"

    def click(self, x=None, y=None):
        """Perform mouse click"""
        if x and y:
            pyautogui.click(x, y)
            return f"Clicked at ({x}, {y})"
        else:
            pyautogui.click()
            return "Performed click"

    def type_text(self, text):
        """Type text at current cursor position"""
        pyautogui.write(text, interval=0.05)
        return f"Typed: {text}"

    def press_key(self, key):
        """Press a specific key"""
        pyautogui.press(key)
        return f"Pressed key: {key}"

    def move_mouse(self, x, y):
        """Move mouse to position"""
        pyautogui.moveTo(x, y)
        return f"Moved mouse to ({x}, {y})"

    def download_file(self, url, filename):
        """Download file from URL"""
        try:
            response = requests.get(url)
            with open(filename, 'wb') as file:
                file.write(response.content)
            return f"Downloaded to {filename}"
        except Exception as e:
            return f"Download failed: {e}"

    def find_file(self, filename, start_dir=None):
        """Find file in directory"""
        if not start_dir:
            start_dir = os.path.expanduser("~")
        
        for root, dirs, files in os.walk(start_dir):
            if filename in files:
                return os.path.join(root, filename)
        return "File not found"

    def execute_command(self, command_info):
        """Execute command based on parsed command info"""
        command_type = command_info.get("type")
        action = command_info.get("action")
        params = command_info.get("params", {})
        
        try:
            if command_type == "open_app":
                app = params.get("app")
                if "url" in params:
                    webbrowser.open(params["url"])
                    return f"Opened {app}"
                else:
                    return self.open_app(app)
            
            elif command_type == "search":
                query = params.get("query")
                return self.web_search(query)
            
            elif command_type == "navigate":
                path = params.get("path")
                return self.open_folder(path)
            
            elif command_type == "type_text":
                text = params.get("text")
                return self.type_text(text)
            
            else:
                return "Unknown command type"
        
        except Exception as e:
            return f"Error executing command: {e}"