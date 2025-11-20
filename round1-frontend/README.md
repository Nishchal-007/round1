# Todo App - Round 1 Interview Challenge

## Overview

Welcome to the Round 1 interview challenge! This is a todo application that you need to fix within **30 minutes** using AI tools. The app has bugs in both the frontend (React/Next.js) and backend (Flask) that you must identify and fix.

## 🎯 Your Task

Your goal is to make this todo app fully functional by fixing all the bugs. The app should:
- Allow users to create new todos
- Display all todos from the Flask API backend
- Allow users to mark todos as complete/incomplete
- Allow users to edit existing todos
- Allow users to delete todos (single and bulk)
- Filter todos by status (All, Active, Completed)
- Search todos by text
- Clear all completed todos at once
- Select multiple todos for bulk operations
- Persist all changes to the SQLite database via Flask API

## 🚀 Setup Instructions

### Backend Setup (Required First!)

1. **Navigate to the backend directory**:
   ```bash
   cd round1-backend
   ```

2. **Activate virtual environment** (if using one):
   ```bash
   source env/bin/activate  # On macOS/Linux
   # or
   env\Scripts\activate  # On Windows
   ```

3. **Install backend dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Start the Flask server**:
   ```bash
   python app.py
   ```

5. **The backend will run on** `http://localhost:8989`

### Frontend Setup

1. **Navigate to the frontend directory** (in a new terminal):
   ```bash
   cd round1-frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

4. **Open your browser** and navigate to `http://localhost:3000`

## 🐛 What's Broken?

The app has bugs that need to be fixed.

## 🎨 Expected Behavior

Once fixed, the app should:

- ✅ Add new todos that persist after page refresh
- ✅ Load existing todos from Flask API on page load
- ✅ Toggle todo completion status (checkbox)
- ✅ Edit todo text inline
- ✅ Delete todos permanently (single and bulk)
- ✅ Filter todos correctly (All, Active, Completed)
- ✅ Search todos by text
- ✅ Clear all completed todos at once
- ✅ Select/deselect todos for bulk operations
- ✅ Show accurate statistics (Total, Completed, Pending)
- ✅ Handle empty state gracefully
- ✅ All data persists in SQLite database

## 🛠️ Tech Stack

### Frontend:
- **Framework**: Next.js 16
- **React**: 19.2.0
- **Styling**: Tailwind CSS
- **API Client**: Fetch API

### Backend:
- **Framework**: Flask 3.1.2
- **Database**: SQLite3
- **CORS**: flask-cors

## 📝 Notes

- The frontend uses client-side rendering (`'use client'`)
- Todos are stored in SQLite database via Flask API
- Each todo has: `id` (number), `text` (string), `completed` (boolean)
- API Base URL: `http://localhost:8989/api`
- The UI is already styled - focus on fixing functionality
- All bugs are fixable within the 30-minute timeframe

## ❓ Questions?

If you encounter any issues with setup or have questions about the task, feel free to ask your interviewer.

Good luck! 🍀
