import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { api, ApiException } from "@/lib/api";
import { clearSession, getAuthToken, getStoredUser, setAuthToken, setStoredUser } from "@/lib/auth-storage";
import { useToast } from "@/hooks/use-toast";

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
  const [user, setUser] = useState<User | null>(() => getStoredUser<User>());
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  
  const isOwner = isUserInOwnerWhitelist(user?.email);
  const hasProAccess = isOwner || user?.membership === "PRO" || user?.membership === "VIP";

  const fetchUser = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setUser(null);
      setStoredUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const userData = await api.get<User>("/api/user", {
        fallbackEndpoints: ["/api/v1/user"],
      });

      const normalizedUser: User = {
        ...userData,
        membership: userData.membership || "FREE",
      };

      setStoredUser(normalizedUser);
      setUser(normalizedUser);
    } catch (error) {
      if (error instanceof ApiException && error.status === 401) {
        clearSession();
      } else {
        console.error("Failed to fetch user:", error);
      }
      setUser(null);
      setStoredUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handler = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      setUser(null);
      setStoredUser(null);
      if (!isLoading) {
        toast({
          title: "登录已过期",
          description: detail || "请重新登录",
          variant: "destructive",
        });
      }
    };

    window.addEventListener("auth:unauthorized", handler as EventListener);
    return () => window.removeEventListener("auth:unauthorized", handler as EventListener);
  }, [toast, isLoading]);

  const login = async (username: string, password: string) => {
    try {
      const data = await api.post<{ token: string; user?: User }>(
        "/api/login",
        { username, password },
        {
          skipAuth: true,
          fallbackEndpoints: ["/api/v1/login"],
        }
      );

      if (!data.token) {
        throw new Error("登录失败：后端未返回 token");
      }

      setAuthToken(data.token);

      if (data.user) {
        const normalizedUser: User = {
          ...data.user,
          membership: data.user.membership || "FREE",
        };
        setStoredUser(normalizedUser);
        setUser(normalizedUser);
      } else {
        await fetchUser();
      }
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    clearSession();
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
