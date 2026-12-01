# AI Interviewer 🎯

An AI-powered interview preparation platform that conducts mock interviews, analyzes resumes, and generates personalized interview questions using Google Gemini AI.

## 🚀 Features
- AI-powered mock interviews
- Resume upload and PDF parsing
- Personalized interview questions
- Interactive interview experience
- AI-generated responses and feedback

## 🛠️ Technologies Used
- **Frontend:** React.js, Vite, Tailwind CSS
- **Backend:** Python, FastAPI
- **AI Model:** Google Gemini 2.5 Flash
- **Other Tools:** PDF Parsing, REST API

## 📁 Project Structure
```text
AI-Interviewer/
├── backend/
│   ├── main.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   └── package.json
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the repository
```bash
git clone https://github.com/ManiChandra27/AI-Interviewer.git
cd AI-Interviewer
```

### 2. Backend Setup
```bash
cd backend
pip install -r requirements.txt
```

Create a `.env` file inside the backend folder and add your Gemini API key:
```env
GEMINI_API_KEY=your_api_key_here
```

Start the backend:
```bash
uvicorn main:app --reload
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## 🔮 Future Improvements
- Advanced interview performance analytics
- More interview categories
- Improved AI feedback and evaluation

## 👨‍💻 Developer
**Mani Chandra**

[GitHub Profile](https://github.com/ManiChandra27)

---
⭐ If you find this project useful, consider giving it a star!
