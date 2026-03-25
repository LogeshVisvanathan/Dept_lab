import tkinter as tk
from tkinter import messagebox
import requests
import socket
import os
import time
import threading

# Configuration
API_BASE = os.getenv('MCA_API_URL', 'http://127.0.0.1:5000/api')
LAB_ID = os.getenv('MCA_LAB_ID', 'cc1')
AGENT_VER = '4.0.0'

class ModernEntry(tk.Canvas):
    def __init__(self, master, label_text, is_password=False, **kwargs):
        super().__init__(master, bg="white", highlightthickness=0, height=75, **kwargs)
        self.is_password = is_password
        self.focused = False
        
        # Colors
        self.color_blur = "#f1f5f9"
        self.color_focus = "#4f46e5"
        self.color_text = "#1e293b"
        self.color_label = "#64748b"
        
        # Label
        self.create_text(5, 10, text=label_text, anchor="nw", font=("Segoe UI Semibold", 10), fill=self.color_label)
        
        # Background Rounded Rect
        self.rect_id = self.draw_rounded_rect(0, 30, 360, 70, 12, fill=self.color_blur)
        
        # Entry Widget
        self.entry = tk.Entry(
            self, 
            font=("Segoe UI", 11), 
            bg=self.color_blur, 
            fg=self.color_text, 
            bd=0, 
            insertbackground=self.color_focus,
            show="•" if is_password else ""
        )
        self.entry_window = self.create_window(15, 50, window=self.entry, anchor="w", width=330)
        
        # Bindings
        self.entry.bind("<FocusIn>", self.on_focus_in)
        self.entry.bind("<FocusOut>", self.on_focus_out)

    def draw_rounded_rect(self, x1, y1, x2, y2, r, **kwargs):
        points = [x1+r, y1, x1+r, y1, x2-r, y1, x2-r, y1, x2, y1, x2, y1+r, x2, y1+r, x2, y2-r, x2, y2-r, x2, y2, x2-r, y2, x2-r, y2, x1+r, y2, x1+r, y2, x1, y2, x1, y2-r, x1, y2-r, x1, y1+r, x1, y1+r, x1, y1]
        return self.create_polygon(points, smooth=True, **kwargs)

    def on_focus_in(self, e):
        self.focused = True
        self.itemconfig(self.rect_id, fill="#ffffff", outline=self.color_focus, width=2)
        self.entry.config(bg="#ffffff")

    def on_focus_out(self, e):
        self.focused = False
        self.itemconfig(self.rect_id, fill=self.color_blur, outline="", width=0)
        self.entry.config(bg=self.color_blur)

    def get(self):
        return self.entry.get()

class ModernButton(tk.Canvas):
    def __init__(self, master, text, command, **kwargs):
        super().__init__(master, bg="white", highlightthickness=0, height=55, cursor="hand2", **kwargs)
        self.command = command
        self.text = text
        
        self.color_normal = "#4f46e5"
        self.color_hover = "#4338ca"
        
        self.rect_id = self.draw_rounded_rect(0, 0, 360, 50, 15, fill=self.color_normal)
        self.text_id = self.create_text(180, 25, text=text, fill="white", font=("Segoe UI Bold", 12))
        
        self.bind("<Enter>", self.on_hover)
        self.bind("<Leave>", self.on_leave)
        self.bind("<Button-1>", lambda e: self.command())

    def draw_rounded_rect(self, x1, y1, x2, y2, r, **kwargs):
        points = [x1+r, y1, x1+r, y1, x2-r, y1, x2-r, y1, x2, y1, x2, y1+r, x2, y1+r, x2, y2-r, x2, y2-r, x2, y2, x2-r, y2, x2-r, y2, x1+r, y2, x1+r, y2, x1, y2, x1, y2-r, x1, y2-r, x1, y1+r, x1, y1+r, x1, y1]
        return self.create_polygon(points, smooth=True, **kwargs)

    def on_hover(self, e):
        self.itemconfig(self.rect_id, fill=self.color_hover)

    def on_leave(self, e):
        self.itemconfig(self.rect_id, fill=self.color_normal)

    def set_text(self, new_text):
        self.itemconfig(self.text_id, text=new_text)

class LoginApp:
    def __init__(self, root):
        self.root = root
        self.root.title("MCA Lab System")
        self.root.geometry("450x650")
        self.root.configure(bg="white")
        self.root.overrideredirect(False) # Keep standard title bar for now
        
        # Center the window
        screen_width = root.winfo_screenwidth()
        screen_height = root.winfo_screenheight()
        x = (screen_width/2) - (450/2)
        y = (screen_height/2) - (650/2)
        root.geometry('%dx%d+%d+%d' % (450, 650, x, y))
        
        # Fade-in animation state
        self.opacity = 0.0
        self.root.attributes("-alpha", self.opacity)
        
        self.setup_ui()
        self.fade_in()

    def fade_in(self):
        if self.opacity < 1.0:
            self.opacity += 0.1
            self.root.attributes("-alpha", self.opacity)
            self.root.after(20, self.fade_in)

    def setup_ui(self):
        # Main Content Frame
        self.main_frame = tk.Frame(self.root, bg="white", padx=45, pady=40)
        self.main_frame.pack(fill="both", expand=True)

        # Brand / Logo Section
        brand_frame = tk.Frame(self.main_frame, bg="white")
        brand_frame.pack(fill="x", pady=(0, 20))
        
        tk.Label(brand_frame, text="MCA", font=("Segoe UI Black", 32), fg="#4f46e5", bg="white").pack()
        tk.Label(brand_frame, text="Lab Access Portal", font=("Segoe UI Bold", 18), fg="#1e293b", bg="white").pack()
        tk.Label(brand_frame, text="Real-time environment tracking", font=("Segoe UI", 10), fg="#94a3b8", bg="white").pack(pady=(5, 0))

        # Inputs
        self.username_input = ModernEntry(self.main_frame, "Username", width=360)
        self.username_input.pack(pady=5)
        
        self.email_input = ModernEntry(self.main_frame, "College Email", width=360)
        self.email_input.pack(pady=5)
        
        self.password_input = ModernEntry(self.main_frame, "Password", is_password=True, width=360)
        self.password_input.pack(pady=5)

        # Role Selection
        role_label = tk.Label(self.main_frame, text="I am a", font=("Segoe UI Semibold", 10), fg="#64748b", bg="white")
        role_label.pack(anchor="w", pady=(15, 5))
        
        self.role_var = tk.StringVar(value="Student")
        role_container = tk.Frame(self.main_frame, bg="white")
        role_container.pack(fill="x", pady=(0, 20))
        
        # Custom looking radio buttons
        tk.Radiobutton(role_container, text="Student", variable=self.role_var, value="Student", bg="white", font=("Segoe UI", 10), activebackground="white", fg="#1e293b").pack(side="left", padx=(0, 25))
        tk.Radiobutton(role_container, text="Faculty", variable=self.role_var, value="Faculty", bg="white", font=("Segoe UI", 10), activebackground="white", fg="#1e293b").pack(side="left")

        # Action Button
        self.login_btn = ModernButton(self.main_frame, "let's Build it", self.handle_login, width=360)
        self.login_btn.pack(pady=(20, 10))

        # Footer Info
        hostname = socket.gethostname()
        footer_text = f"Machine: {hostname}  •  Lab: {LAB_ID.upper()}  •  v{AGENT_VER}"
        tk.Label(self.main_frame, text=footer_text, font=("Segoe UI Semibold", 8), fg="#cbd5e1", bg="white").pack(side="bottom", pady=(20, 0))

    def handle_login(self):
        username = self.username_input.get()
        email = self.email_input.get()
        password = self.password_input.get()
        role = self.role_var.get()

        if not all([username, email, password]):
            messagebox.showwarning("Incomplete", "Please complete all fields to continue.")
            return

        # Simple button animation/state
        self.login_btn.set_text("Establishing Connection...")
        self.root.update()

        def submit():
            try:
                hostname = socket.gethostname()
                ip = socket.gethostbyname(hostname)
                label = f"{LAB_ID.upper()}-M{hostname[-2:].zfill(2)}"
                
                data = {
                    'lab_id': LAB_ID,
                    'machine_label': label,
                    'username': username,
                    'email': email,
                    'role': role,
                    'ip_address': ip,
                    'agent_version': AGENT_VER
                }
                
                # Explicitly bypass proxies for local connections
                session = requests.Session()
                session.trust_env = False
                response = session.post(f"{API_BASE}/sessions/start", json=data, timeout=20)
                
                if response.status_code == 200:
                    self.root.after(0, lambda: messagebox.showinfo("Connected", f"Welcome back, {username}!\nYour session is now active."))
                    self.root.after(0, self.root.destroy)
                else:
                    try:
                        err = response.json().get('error', f'Server returned {response.status_code}')
                    except:
                        err = f'Server Error: {response.status_code}'
                    self.root.after(0, lambda e=err: messagebox.showerror("Error", e))
                    self.root.after(0, lambda: self.login_btn.set_text("let's Build it"))
            except requests.exceptions.Timeout:
                self.root.after(0, lambda: messagebox.showerror("Connection Timeout", "The server is taking too long to respond. Please check if the backend is busy."))
                self.root.after(0, lambda: self.login_btn.set_text("let's Build it"))
            except Exception as e:
                self.root.after(0, lambda err=e: messagebox.showerror("Connection Error", f"Could not reach the server.\n\nDetails: {str(err)}"))
                self.root.after(0, lambda: self.login_btn.set_text("let's Build it"))

        threading.Thread(target=submit, daemon=True).start()

if __name__ == "__main__":
    root = tk.Tk()
    app = LoginApp(root)
    root.mainloop()
