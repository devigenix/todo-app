import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import * as todosApi from "../api/todos";
import type { Todo } from "../types";
import { ApiError } from "../api/client";

export default function Dashboard() {
  const { token, email, logout } = useAuth();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTitle, setNewTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    todosApi
      .listTodos(token)
      .then(setTodos)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load todos"))
      .finally(() => setLoading(false));
  }, [token]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !newTitle.trim()) return;
    try {
      const todo = await todosApi.createTodo(newTitle.trim(), token);
      setTodos((prev) => [todo, ...prev]);
      setNewTitle("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to create todo");
    }
  }

  async function handleToggle(todo: Todo) {
    if (!token) return;
    try {
      const updated = await todosApi.updateTodo(todo.id, { done: !todo.done }, token);
      setTodos((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to update todo");
    }
  }

  async function handleDelete(id: number) {
    if (!token) return;
    try {
      await todosApi.deleteTodo(id, token);
      setTodos((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to delete todo");
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-gray-900">My Todos</h1>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600">{email}</span>
            <button
              onClick={logout}
              className="text-sm text-gray-600 hover:text-gray-900 underline"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        <form onSubmit={handleCreate} className="flex gap-2 mb-6">
          <input
            type="text"
            placeholder="What needs to be done?"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="flex-1 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded font-medium hover:bg-blue-700"
          >
            Add
          </button>
        </form>

        {error && (
          <div className="text-sm text-red-600 bg-red-50 rounded p-2 mb-4">{error}</div>
        )}

        {loading ? (
          <p className="text-gray-500 text-sm">Loading...</p>
        ) : todos.length === 0 ? (
          <p className="text-gray-500 text-sm">No todos yet. Add one above.</p>
        ) : (
          <ul className="space-y-2">
            {todos.map((todo) => (
              <li
                key={todo.id}
                className="flex items-center gap-3 bg-white border border-gray-200 rounded px-4 py-3"
              >
                <input
                  type="checkbox"
                  checked={todo.done}
                  onChange={() => handleToggle(todo)}
                  className="h-4 w-4"
                />
                <span
                  className={`flex-1 ${
                    todo.done ? "line-through text-gray-400" : "text-gray-900"
                  }`}
                >
                  {todo.title}
                </span>
                <button
                  onClick={() => handleDelete(todo.id)}
                  className="text-sm text-red-500 hover:text-red-700"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}