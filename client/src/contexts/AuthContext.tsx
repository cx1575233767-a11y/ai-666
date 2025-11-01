import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { config } from "@/lib/config";
import { apiClient, ApiError, getStoredToken, persistToken } from "@/lib/api-client";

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

  const userStorageKey = config.auth.userKey;

  const saveUserToStorage = (userData: User | null) => {
    if (typeof window === "undefined") return;
    if (userData) {
      localStorage.setItem(userStorageKey, JSON.stringify(userData));
    } else {
      localStorage.removeItem(userStorageKey);
    }
  };

  const normalizeUser = (data: any): User | null => {
    if (!data) return null;
    const rawUser = data.user || data.profile || data;
    if (!rawUser) return null;

    return {
      id: typeof rawUser.id === "number" ? rawUser.id : Number(rawUser.id) || 0,
      email: rawUser.email || rawUser.username || "",
      username: rawUser.username || rawUser.email || "",
      membership: (rawUser.membership || rawUser.plan || "FREE").toUpperCase() as Membership,
    };
  };

  const fetchUser = async () => {
    const token = getStoredToken();
    if (!token) {
      setIsLoading(false);
      return;
    }

    try {
      const data = await apiClient.tryEndpoints<User | { user?: User }>(
        [
          { endpoint: "/auth/profile", method: "GET", requiresAuth: true },
          { endpoint: "/profile", method: "GET", requiresAuth: true },
          { endpoint: "/api/user", method: "GET", requiresAuth: true },
        ],
      );

      const normalized = normalizeUser(data);
      if (normalized) {
        setUser(normalized);
        saveUserToStorage(normalized);
      } else {
        persistToken(null);
        saveUserToStorage(null);
        setUser(null);
      }
    } catch (error) {
      console.error("Failed to fetch user:", error);
      persistToken(null);
      saveUserToStorage(null);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const login = async (username: string, password: string) => {
    try {
      const data = await apiClient.tryEndpoints<any>(
        [
          { endpoint: "/auth/login", method: "POST", body: { username, password } },
          { endpoint: "/login", method: "POST", body: { username, password } },
          { endpoint: "/api/login", method: "POST", body: { username, password } },
        ]
      );

      if (!data?.token) {
        throw new ApiError("INVALID_RESPONSE", "登录响应缺少 token");
      }

      persistToken(data.token);

      const normalizedUser = normalizeUser(data);
      if (normalizedUser) {
        setUser(normalizedUser);
        saveUserToStorage(normalizedUser);
      } else {
        await fetchUser();
      }
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError("LOGIN_FAILED", error instanceof Error ? error.message : "登录失败");
    }
  };

  const logout = () => {
    persistToken(null);
    saveUserToStorage(null);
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
