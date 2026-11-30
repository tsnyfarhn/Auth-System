import { createContext } from 'react';

interface AuthContextType {
  accessToken: string | null;
  setAccessToken: (token: string | null) => void;
  isLoading: boolean;
}

export const AuthContext = createContext<AuthContextType | null>(null);
