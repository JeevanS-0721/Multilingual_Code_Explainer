📘 Multilingual Code Explainer

A full-stack web application that explains programming code in multiple natural languages with an interactive editor, history management, and modern UI.



🚀 Overview

Multilingual Code Explainer allows users to:

Paste programming code

Automatically detect the programming language

Generate clear, line-by-line explanations

Translate explanations into multiple natural languages

Save and revisit previous explanations

The project combines a modern React frontend with a Python (Flask) backend to deliver intelligent explanations.





🏗️ Architecture
Frontend (React + Vite)
        ↓
REST API (Flask Backend)
        ↓
Language Model / Explanation Engine
        ↓
MongoDB (Snippet Storage)





✨ Features

🧠 Code Understanding

Supports Python, JavaScript, Java, C++, and more

Automatic language detection

Structured explanation format



🌍 Multilingual Support

English

हिन्दी

తెలుగు

ಕನ್ನಡ

தமிழ்



🖥️ Interactive UI

Monaco Editor integration

Side-by-side code & explanation view

Hover line highlighting

Responsive layout



📜 History Drawer

Save explanations

Search saved snippets

Delete snippets

Slide-in sidebar UI



🎨 Modern Design

Dark / Light mode toggle

Clean workspace layout

Homepage with interactive mini demo

SVG-based logo & gradient hero



🛠️ Tech Stack
Frontend

React 19

Vite

Monaco Editor

Axios

React Router

Backend

Python

Flask

REST API

MongoDB (for snippet storage)





📂 Project Structure


multilingual-explainer/
│
├── web/                 # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── lib/
│   │   └── index.css
│   └── package.json
│
├── backend/             # Flask API (if separated)
│
└── README.md




⚙️ Installation & Setup

1️⃣ Clone Repository
git clone https://github.com/YOUR-USERNAME/multilingual-code-explainer.git

cd multilingual-code-explainer

2️⃣ Frontend Setup

cd web
yarn install
yarn dev


Frontend runs at:

http://localhost:5173

3️⃣ Backend Setup (Flask)
cd backend
pip install -r requirements.txt
python app.py


Backend runs at:

http://127.0.0.1:5000

🔌 API Endpoints
Endpoint	           Method	     Description
/explain	           POST	        Generate explanation
/snippets	           GET	        Fetch saved snippets
/snippets	           POST	         Save snippet
/snippets/<id>	      DELETE	      Delete snippet



🧪 Testing

Manual UI testing performed for:

Editor interaction

History drawer

Mini demo

Theme switching

API tested using:

Axios calls

Backend validation


📊 Key Highlights

Modular component design

Clean responsive layout

Separated logical architecture

Secure API communication

Extensible multilingual system





📌 Future Enhancements

AI-powered deeper semantic analysis

Code complexity analysis

Export explanation as PDF

User authentication system

Cloud deployment (Render / AWS)


👨‍💻 Author

Jeevan Reddy
Multilingual Code Explainer Project
2025




📄 License

This project is developed for academic and educational purposes.