import { useEffect } from "react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

export default function AuthCallback() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const token = urlParams.get("token");
        const error = urlParams.get("error");

        if (error) {
          window.history.replaceState(null, "", "/auth/callback");
          throw new Error(error);
        }

        if (!token) {
          window.history.replaceState(null, "", "/auth/callback");
          throw new Error("未收到认证令牌");
        }

        window.history.replaceState(null, "", "/auth/callback");

        localStorage.setItem("token", token);

        toast({
          title: "登录成功",
          description: "欢迎使用 Crypto AI 交易平台",
        });

        setLocation("/");
      } catch (error) {
        console.error("OAuth callback error:", error);
        
        toast({
          title: "登录失败",
          description: error instanceof Error ? error.message : "OAuth认证失败",
          variant: "destructive",
        });

        setTimeout(() => {
          setLocation("/login");
        }, 2000);
      }
    };

    handleCallback();
  }, [setLocation, toast]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0B0E11] to-[#0A0C10]">
      <div className="text-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#00FFA3] mx-auto mb-4" />
        <p className="text-white/60">正在完成登录...</p>
      </div>
    </div>
  );
}
