import subprocess
import os

BASE_DIR = r"C:\Users\Jeeva\multilingual-explainer"

def run_in_new_powershell(title, command, cwd):
    subprocess.Popen([
        "powershell",
        "-NoExit",
        "-Command",
        f"$Host.UI.RawUI.WindowTitle = '{title}'; cd '{cwd}'; {command}"
    ])

# 1️⃣ Flask Backend (with venv)
flask_cmd = (
    r"& .\.venv\Scripts\Activate.ps1; "
    r"python services\app.py"
)

run_in_new_powershell(
    title="Flask Backend",
    command=flask_cmd,
    cwd=BASE_DIR
)

# 2️⃣ llama.cpp server
llama_cmd = (
    r".\llama-server.exe "
    r'--model "C:\Users\Jeeva\multilingual-explainer\models\Llama-3.2-3B-Instruct-Q4_K_M.gguf" '
    r"--port 8080 "
    r"--ctx-size 4096 "
    r"--gpu-layers 24"
)

run_in_new_powershell(
    title="LLaMA Server",
    command=llama_cmd,
    cwd=r"C:\Users\Jeeva\multilingual-explainer\llama_cpp_bin"
)

# 3️⃣ Frontend (Vite / Yarn)
yarn_cmd = "yarn dev"

run_in_new_powershell(
    title="Frontend (Vite)",
    command=yarn_cmd,
    cwd=r"C:\Users\Jeeva\multilingual-explainer\web"
)

print("✅ All services launched successfully.")
