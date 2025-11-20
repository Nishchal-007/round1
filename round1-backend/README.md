# Todo App Backend - Round 1 Interview Challenge

## Overview

This is the Flask backend for the todo application. The backend uses SQLite3 database and provides RESTful API endpoints for CRUD operations.

## 🚀 Setup Instructions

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

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Run the Flask server**:
   ```bash
   python app.py
   ```

5. **The server will start on** `http://localhost:8989`

## 📡 API Endpoints

### GET /api/todos
Get all todos, optionally filtered by status.

**Query Parameters:**
- `filter` (optional): `all`, `active`, or `completed`

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "text": "Sample todo",
      "completed": false
    }
  ]
}
```

### POST /api/todos
Create a new todo.

**Request Body:**
```json
{
  "text": "New todo text"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "text": "New todo text",
    "completed": false
  }
}
```

### PUT /api/todos/<id>
Update an existing todo.

**Request Body:**
```json
{
  "text": "Updated text",
  "completed": true
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "text": "Updated text",
    "completed": true
  }
}
```

### DELETE /api/todos/<id>
Delete a specific todo.

**Response:**
```json
{
  "success": true,
  "message": "Todo deleted"
}
```

### DELETE /api/todos/clear-completed
Delete all completed todos.

**Response:**
```json
{
  "success": true,
  "message": "Completed todos cleared"
}
```

### DELETE /api/todos/bulk
Delete multiple todos at once.

**Request Body:**
```json
{
  "ids": [1, 2, 3]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Todos deleted"
}
```

## 🗄️ Database

- **Database**: SQLite3
- **Database File**: `todos.db` (created automatically)
- **Table**: `todos`
  - `id` (INTEGER PRIMARY KEY AUTOINCREMENT)
  - `text` (TEXT NOT NULL)
  - `completed` (BOOLEAN DEFAULT 0)

## 🛠️ Tech Stack

- **Framework**: Flask 3.1.2
- **Database**: SQLite3
- **CORS**: flask-cors for cross-origin requests

## 📝 Notes

- The database is automatically initialized on first run
- All endpoints return JSON responses
- CORS is enabled for frontend communication
- The app runs in debug mode by default

## ❓ Troubleshooting

- **Port already in use**: Change the port in `app.py` (default: 8989)
- **Database errors**: Delete `todos.db` to reset the database
- **CORS issues**: Ensure `flask-cors` is installed

