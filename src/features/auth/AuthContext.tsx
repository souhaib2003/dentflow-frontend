import { createContext } from "react";
import type { User } from "./types";

type AuthContextType = {
  user: User | null;
  token: string | null;
  login: () => Promise<void>;
  logout: () => void;
};

export const AuthContext = createContext<AuthContextType | null>(null);