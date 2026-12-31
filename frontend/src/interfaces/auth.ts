export type Role = "admin" | "user";

export interface User {
  _id: string;
  full_name: string;
  email: string;
  role: Role;
}
export interface Session {
  user: User;
  token: string;
}
