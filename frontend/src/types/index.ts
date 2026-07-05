export interface User {
    email: string;
  }
  
  export interface AuthResponse {
    token: string;
    email: string;
  }
  
  export interface Todo {
    id: number;
    title: string;
    done: boolean;
    created_at: string;
    updated_at: string;
  }