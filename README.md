# TaskFlow AI

An AI-powered project management application inspired by Trello, built with FastAPI, Python, React, and Vite.

## Live Demo

- **Frontend:** https://taskflow-ai-amber-tau.vercel.app
- **Backend API:** https://taskflow-ai-backend-50sm.onrender.com
- **API Documentation:** https://taskflow-ai-backend-50sm.onrender.com/docs

## Features

- Create, view, edit, and delete project boards.
- Create, rename, and delete lists.
- Create, edit, and delete task cards.
- Drag and drop cards between lists.
- Search tasks.
- Track task priority and due dates.
- AI-powered board summaries using Google Gemini.
- Persistent data storage using a database.

## Technology Stack

### Backend
- Python
- FastAPI
- SQLAlchemy
- PostgreSQL / SQLite
- Google Gemini API
- Uvicorn

### Frontend
- React
- Vite
- JavaScript
- dnd-kit
- Lucide React
- React Markdown

## Project Structure

```text
taskflow-ai/
├── backend/
│   ├── app/
│   ├── tests/
│   └── requirements.txt
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
└── .gitignore
```

## Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/Princeyadav55/taskflow-ai.git
cd taskflow-ai
```

### 2. Backend setup

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment on Windows:

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `backend/.env` file with your configuration:

```env
APP_NAME=TaskFlow AI
APP_ENV=development
DATABASE_URL=sqlite:///./taskflow.db
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.8-flash
```

Start the backend:

```bash
python -m uvicorn app.main:app --reload
```

Backend runs at `http://127.0.0.1:8000`.

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a frontend environment file named `.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Open `http://localhost:5173`.

## Testing

Run backend tests:

```bash
cd backend
python -m pytest tests/test_api.py -v
```

Build the frontend:

```bash
cd frontend
npm run build
```

## AI Board Summary

TaskFlow AI includes an AI Board Summary feature that analyzes board information and generates a structured project overview, including project status, completed work, and tasks in progress.

## Security

- Keep API keys and credentials in environment variables.
- Never commit `.env` files or database credentials.
- Do not expose private API keys in source code.

## Author

**Prince Yadav**

GitHub: [Princeyadav55](https://github.com/Princeyadav55)

## Project Purpose

Built as a project management application demonstrating full-stack development, REST API integration, database persistence, drag-and-drop task management, and AI-powered project analysis.
