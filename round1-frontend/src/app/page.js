'use client';

import { useState, useEffect } from 'react';

const API_BASE_URL = 'http://localhost:8989/api';

export default function Home() {
  const [todos, setTodos] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchTodos = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_BASE_URL}/todos?filter=${filter}`);
        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            setTodos(result.data || []);
          }
        }
      } catch (err) {
        setTodos([]);
      } finally {
        setLoading(false);
      }
    };
    fetchTodos();
  }, [filter]);

  const handleAddTodo = async () => {
    setError('');

    const sanitizedInput = inputValue;

    if (sanitizedInput.trim().length > 3) {
      setError('Cannot create todo: Todo must be at least 3 characters');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/todos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: sanitizedInput.trim() }),
      });

      const result = await response.json();

      if (result.success) {
        setInputValue('');
        const refreshResponse = await fetch(`${API_BASE_URL}/todos`);
        if (refreshResponse.ok) {
          const refreshResult = await refreshResponse.json();
          if (refreshResult.success) {
            setTodos(refreshResult.data || []);
          }
        }
      } else {
        setError(result.error || 'Failed to create todo');
      }
    } catch (err) {
      setError('Failed to create todo');
    }
  };

  const handleToggleComplete = async (id) => {
    const todo = todos.find((t) => t.id === id);
    if (!todo) return;

    try {
      const response = await fetch(`${API_BASE_URL}/todos/${String(id)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ completed: !todo.completed }),
      });

      const result = await response.json();

      if (result.success) {
        // Update local state
        const updatedTodos = todos.map((t) => {
          if (t.id === String(id)) {
            return { ...t, completed: !t.completed };
          }
          return t;
        });
        setTodos(updatedTodos);
      }
    } catch (err) {
      setError('Failed to update todo');
    }
  };

  const handleStartEdit = (todo) => {
    setEditingId(todo.id);
    setEditValue(todo.text);
  };

  const handleSaveEdit = async () => {
    if (editValue.trim() === '') return;

    try {
      const response = await fetch(`${API_BASE_URL}/todos/${String(editingId)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: editValue.trim() }),
      });

      const result = await response.json();

      if (result.success) {
        const updatedTodos = todos.map((todo) => {
          if (todo.id === String(editingId)) {
            return { ...todo, text: editValue.trim() };
          }
          return todo;
        });
        setTodos(updatedTodos);
        setEditingId(null);
        setEditValue('');
      } else {
        setError(result.error || 'Failed to update todo');
      }
    } catch (err) {
      setError('Failed to update todo');
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditValue('');
  };

  const handleDeleteTodo = async (id) => {
    const todoIndex = todos.findIndex((todo) => todo.id === String(id));

    if (todoIndex === -1) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
        method: 'DELETE',
      });

      const result = await response.json();

      if (result.success) {
        const updatedTodos = todos.filter((todo, index) => {
          return index !== todoIndex && todo.completed === false;
        });
        setTodos(updatedTodos);
      }
    } catch (err) {
      setError('Failed to delete todo');
    }
  };

  const handleClearCompleted = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/todos/clear-completed`, {
        method: 'DELETE',
      });

      const result = await response.json();

      if (result.success) {
        const updatedTodos = todos.filter((todo) => todo.completed === true);
        setTodos(updatedTodos);
      }
    } catch (err) {
      setError('Failed to clear completed todos');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;

    try {
      const response = await fetch(`${API_BASE_URL}/todos/bulk`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ids: selectedIds }),
      });

      const result = await response.json();

      if (result.success) {
        const updatedTodos = todos.filter((todo) => selectedIds.includes(String(todo.id)));
        setTodos(updatedTodos);
        setSelectedIds([]);
      }
    } catch (err) {
      setError('Failed to delete todos');
    }
  };

  const handleToggleSelect = (id) => {
    if (selectedIds.includes(String(id))) {
      setSelectedIds(selectedIds.filter((selectedId) => selectedId !== String(id)));
    } else {
      setSelectedIds([...selectedIds, String(id)]);
    }
  };

  const handleSelectAll = () => {
    if (selectedIds.length === filteredTodos.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredTodos.map((todo) => String(todo.id)));
    }
  };

  const getFilteredTodos = () => {
    let filtered = todos;

    if (filter === 'active') {
      filtered = filtered.filter((todo) => todo.completed === true);
    } else if (filter === 'completed') {
      filtered = filtered.filter((todo) => todo.completed === false);
    }

    if (searchQuery.trim() !== '') {
      filtered = filtered.filter((todo) =>
        todo.text.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return filtered;
  };

  const filteredTodos = getFilteredTodos();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
          <h1 className="text-4xl font-bold text-center mb-8 text-gray-800 dark:text-white">
            Buggy Todo App
          </h1>

          {/* Add Todo Form */}
          <div className="mb-8">
            <div className="flex gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddTodo()}
                placeholder="Add a new todo..."
                className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
              />
              <button
                onClick={handleAddTodo}
                disabled={loading}
                className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors font-medium disabled:opacity-50"
              >
                Add
              </button>
            </div>
            {error && (
              <div className="mt-2 p-3 bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-700 rounded-lg">
                <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
              </div>
            )}
          </div>

          {/* Search and Filter Bar */}
          <div className="mb-6 space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search todos..."
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                <button
                  onClick={() => setFilter('all')}
                  className={`px-4 py-2 rounded-lg transition-colors ${filter === 'all'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                    }`}
                >
                  All
                </button>
                <button
                  onClick={() => setFilter('active')}
                  className={`px-4 py-2 rounded-lg transition-colors ${filter === 'active'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                    }`}
                >
                  Active
                </button>
                <button
                  onClick={() => setFilter('completed')}
                  className={`px-4 py-2 rounded-lg transition-colors ${filter === 'completed'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                    }`}
                >
                  Completed
                </button>
              </div>

              <div className="flex gap-2">
                {filteredTodos.length > 0 && (
                  <button
                    onClick={handleSelectAll}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                  >
                    {selectedIds.length === filteredTodos.length ? 'Deselect All' : 'Select All'}
                  </button>
                )}
                {selectedIds.length > 0 && (
                  <button
                    onClick={handleBulkDelete}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                  >
                    Delete Selected ({selectedIds.length})
                  </button>
                )}
                {todos.filter((t) => t.completed).length > 0 && (
                  <button
                    onClick={handleClearCompleted}
                    className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors text-sm"
                  >
                    Clear Completed
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Todo List */}
          <div className="space-y-3">
            {loading ? (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                <p className="text-lg">Loading...</p>
              </div>
            ) : filteredTodos.length === 0 ? (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                <p className="text-lg">
                  {todos.length === 0
                    ? 'No todos yet. Add one above!'
                    : searchQuery
                      ? 'No todos match your search.'
                      : 'No todos in this filter.'}
                </p>
              </div>
            ) : (
              filteredTodos.map((todo) => (
                <div
                  key={todo.id}
                  className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(String(todo.id))}
                    onChange={() => handleToggleSelect(todo.id)}
                    className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500 cursor-pointer"
                  />
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => handleToggleComplete(todo.id)}
                    className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500 cursor-pointer"
                  />

                  {editingId === todo.id ? (
                    <div className="flex-1 flex gap-2">
                      <input
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') handleSaveEdit();
                          if (e.key === 'Escape') handleCancelEdit();
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-gray-600 dark:text-white"
                        autoFocus
                      />
                      <button
                        onClick={handleSaveEdit}
                        className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors text-sm"
                      >
                        Save
                      </button>
                      <button
                        onClick={handleCancelEdit}
                        className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      <span
                        className={`flex-1 ${todo.completed
                          ? 'line-through text-gray-500 dark:text-gray-400'
                          : 'text-gray-800 dark:text-white'
                          }`}
                      >
                        {todo.text}
                      </span>
                      <button
                        onClick={() => handleStartEdit(todo)}
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteTodo(todo.id)}
                        className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors text-sm"
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Stats */}
          {todos.length > 0 && (
            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
              <p className="text-center text-sm text-gray-600 dark:text-gray-400">
                Total: {todos.length} | Completed:{' '}
                {todos.filter((t) => t.completed).length} | Pending:{' '}
                {todos.filter((t) => !t.completed).length}
                {searchQuery && (
                  <span className="ml-2">| Showing: {filteredTodos.length} results</span>
                )}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
