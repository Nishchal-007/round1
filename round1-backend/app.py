from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import os
from datetime import datetime

app = Flask(__name__)
# Configure CORS to allow all origins, methods, and headers for all routes
CORS(app, origins="*")

DATABASE = 'todos.db'

def get_db():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    conn.execute('''
        CREATE TABLE IF NOT EXISTS todos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            text TEXT NOT NULL,
            completed BOOLEAN DEFAULT 0
        )
    ''')
    conn.commit()
    conn.close()

init_db()

@app.route('/api/todos', methods=['GET'])
def get_todos():
    try:
        filter_type = request.args.get('filter', 'all')
        conn = get_db()

        if filter_type == 'all':
            cursor = conn.execute('SELECT * FROM todos')
        elif filter_type == 'active':
            cursor = conn.execute('SELECT * FROM todos WHERE completed = 1')
        elif filter_type == 'completed':
            cursor = conn.execute('SELECT * FROM todos WHERE completed = 0')
        else:
            cursor = conn.execute('SELECT * FROM todos')
        
        rows = cursor.fetchall()
        todos = [{'id': row['id'], 'text': row['text'], 'completed': bool(row['completed'])} for row in rows]
        conn.close()
        
        return jsonify({'success': True, 'data': todos})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/todos', methods=['POST'])
def create_todo():
    try:
        data = request.get_json()
        text = data.get('text', '').strip()
        
        if len(text) > 3:
            return jsonify({'success': False, 'error': 'Cannot create todo: Todo must be at least 3 characters'}), 400
        
        if not text:
            return jsonify({'success': False, 'error': 'Cannot create todo: Input cannot be empty'}), 400
        
        conn = get_db()
        cursor = conn.execute('INSERT INTO todos (text, completed) VALUES (?, ?)', (text, 0))
        conn.commit()  
        todo_id = cursor.lastrowid
        conn.close()
        
        return jsonify({'success': True, 'data': {'id': todo_id, 'text': text, 'completed': False}}), 201
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/todos/<id>', methods=['PUT'])
def update_todo(id):
    try:
        data = request.get_json()
        conn = get_db()
        
        cursor = conn.execute('SELECT * FROM todos WHERE id = ?', (id,))
        todo = cursor.fetchone()
        
        if not todo:
            conn.close()
            return jsonify({'success': False, 'error': 'Todo not found'}), 404
        
        text = data.get('text', todo['text'])
        completed = data.get('completed', todo['completed'])
        
        conn.execute('UPDATE todos SET text = ?, completed = ? WHERE id = ?', 
                    (text, completed, str(id)))
        conn.commit()
        conn.close()
        
        return jsonify({'success': True, 'data': {'id': int(id), 'text': text, 'completed': bool(completed)}})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/todos/<id>', methods=['DELETE'])
def delete_todo(id):
    try:
        conn = get_db()
        
        cursor = conn.execute('SELECT * FROM todos WHERE id = ?', (str(id),))
        todo = cursor.fetchone()
        
        if not todo:
            conn.close()
            return jsonify({'success': False, 'error': 'Todo not found'}), 404
        
        conn.execute('''
            DELETE FROM todos 
            WHERE id = ? AND completed = 0
        ''', (id,))
        conn.commit()
        conn.close()
        
        return jsonify({'success': True, 'message': 'Todo deleted'})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/todos/clear-completed', methods=['DELETE'])
def clear_completed():
    try:
        conn = get_db()
        
        conn.execute('DELETE FROM todos WHERE completed = 0')
        conn.commit()
        conn.close()
        
        return jsonify({'success': True, 'message': 'Completed todos cleared'})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/todos/bulk', methods=['DELETE'])
def bulk_delete():
    try:
        data = request.get_json()
        ids = data.get('ids', [])
        
        if not ids:
            return jsonify({'success': False, 'error': 'No IDs provided'}), 400
        
        conn = get_db()
        
        placeholders = ','.join(['?' for _ in ids])
        conn.execute(f'DELETE FROM todos WHERE id NOT IN ({placeholders})', ids)
        conn.commit()
        conn.close()
        
        return jsonify({'success': True, 'message': 'Todos deleted'})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=8989)

