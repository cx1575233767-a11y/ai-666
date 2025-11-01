import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { buildApiUrl } from "@/lib/config";

export type Membership = "FREE" | "PRO" | "VIP";

export interface User {
  id: number;
  email: string;
  username: string;
  membership: Membership;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  isOwner: boolean;
  hasProAccess: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function isUserInOwnerWhitelist(email: string | undefined): boolean {
  if (!email) return false;
  
  const ownerEmails = import.meta.env.VITE_OWNER_EMAILS;
  if (!ownerEmails) return false;
  
  const whitelist = ownerEmails.split(',').map((e: string) => e.trim().toLowerCase());
  return whitelist.includes(email.toLowerCase());
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const isOwner = isUserInOwnerWhitelist(user?.email);
  const hasProAccess = isOwner || user?.membership === "PRO" || user?.membership === "VIP";

  const fetchUser = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch(buildApiUrl("/api/user"), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const userData = await response.json();
        setUser({
          ...userData,
          membership: userData.membership || "FREE",
        });
      } else {
        localStorage.removeItem("token");
        setUser(null);
      }
    } catch (error) {
      console.error("Failed to fetch user:", error);
      localStorage.removeItem("token");
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const login = async (username: string, password: string) => {
    const response = await fetch(buildApiUrl("/api/login"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "登录失败");
    }

    const data = await response.json();
    localStorage.setItem("token", data.token);
    await fetchUser();
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  const refreshUser = async () => {
    await fetchUser();
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, refreshUser, isOwner, hasProAccess }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export function useRequirePro() {
  const { hasProAccess } = useAuth();
  return hasProAccess;
}
