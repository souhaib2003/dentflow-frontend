export interface LoginData {
  email: string;
  password: string;
}
export interface User {
  id: number;
  name: string;
  email: string;
}
export interface AuthResponse {
  user: User;
  token: string;
}