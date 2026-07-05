import request from "./client";
import type { Todo } from "../types";

export function createTodo(title: string, token: string) {
  return request<Todo>(
    "/todos",
    { method: "POST", body: JSON.stringify({ title }) },
    token
  );
}

export function listTodos(token: string) {
  return request<Todo[]>("/todos", { method: "GET" }, token);
}

export function updateTodo(
  id: number,
  updates: { title?: string; done?: boolean },
  token: string
) {
  return request<Todo>(
    `/todos/${id}`,
    { method: "PATCH", body: JSON.stringify(updates) },
    token
  );
}

export function deleteTodo(id: number, token: string) {
  return request<void>(`/todos/${id}`, { method: "DELETE" }, token);
}