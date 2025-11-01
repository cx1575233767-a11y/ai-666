import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, type RegisterInput } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { BrandHero } from "@/components/BrandHero";
import { config } from "@/lib/config";
import { apiClient, ApiError, persistToken } from "@/lib/api-client";
import { useAuth } from "@/contexts/AuthContext";

export default function Register() {
  const [, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { refreshUser } = useAuth();

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const onSubmit = async (data: RegisterInput) => {
    setIsLoading(true);
    try {
      const result = await apiClient.tryEndpoints<any>([
        { endpoint: "/auth/register", method: "POST", body: data },
        { endpoint: "/register", method: "POST", body: data },
        { endpoint: "/api/register", method: "POST", body: data },
      ]);

      if (result?.token) {
        persistToken(result.token);
      }

      const userStorageKey = config.auth.userKey;
      if (typeof window !== "undefined") {
        if (result?.user) {
          localStorage.setItem(userStorageKey, JSON.stringify(result.user));
        } else {
          localStorage.removeItem(userStorageKey);
        }
      }

      await refreshUser();

      toast({
        title: "注册成功",
        description: "欢迎加入！",
      });

      setTimeout(() => {
        window.location.href = "/";
      }, 500);
    } catch (error) {
      console.error('Registration error:', error);
      
      let errorTitle = "注册失败";
      let errorDescription = "请稍后重试";
      
      if (error instanceof ApiError) {
        if (error.code === 'NETWORK_ERROR') {
          errorTitle = "网络错误";
          errorDescription = "无法连接到服务器，请检查网络连接";
        } else if (error.code === 'NO_ENDPOINTS') {
          errorTitle = "配置错误";
          errorDescription = "接口地址未配置，请联系管理员";
        } else {
          errorDescription = error.message;
        }
      } else if (error instanceof Error) {
        if (error.message.includes('API URL not configured')) {
          errorTitle = "配置错误";
          errorDescription = "后端API地址未配置，请联系管理员";
        } else if (error.message.includes('already exists') || error.message.includes('已存在')) {
          errorTitle = "用户名已存在";
          errorDescription = "该用户名已被注册，请使用其他用户名";
        } else if (error.message.includes('Failed to fetch')) {
          errorTitle = "网络错误";
          errorDescription = "无法连接到服务器，请检查网络连接";
        } else {
          errorDescription = error.message;
        }
      }
      
      toast({
        title: errorTitle,
        description: errorDescription,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !isLoading) {
      form.handleSubmit(onSubmit)();
    }
  };

  return (
    <main className="min-h-screen grid lg:grid-cols-2 items-center gap-12 px-6 py-12 relative">
      <div className="hidden lg:block">
        <BrandHero />
      </div>

      <div className="w-full max-w-md mx-auto">
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl shadow-xl p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">注册</h1>
            <p className="text-white/60">创建你的 Crypto AI 交易账户</p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" onKeyPress={handleKeyPress}>
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white/80">用户名</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="请输入用户名"
                        className="bg-white/5 border-white/10 text-white placeholder:text-white/40 focus:border-[#00FFA3] focus:ring-[#00FFA3] focus:ring-1"
                        {...field}
                        data-testid="input-username"
                      />
                    </FormControl>
                    <FormMessage className="text-red-400" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white/80">密码</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="请输入密码（至少6位）"
                        className="bg-white/5 border-white/10 text-white placeholder:text-white/40 focus:border-[#00FFA3] focus:ring-[#00FFA3] focus:ring-1"
                        {...field}
                        data-testid="input-password"
                      />
                    </FormControl>
                    <FormMessage className="text-red-400" />
                  </FormItem>
                )}
              />

              <div className="pt-4 border-t border-white/10">
                <p className="text-xs text-white/40 mb-4">
                  注册即表示你同意我们的服务条款和隐私政策
                </p>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-[#00FFA3] to-[#00CC88] text-black font-medium hover:opacity-90 disabled:opacity-60 transition-opacity"
                data-testid="button-register"
              >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isLoading ? "注册中..." : "创建账户"}
              </Button>

              <div className="text-center">
                <span className="text-sm text-white/60">已有账号？</span>
                <button
                  type="button"
                  onClick={() => setLocation("/login")}
                  className="ml-2 text-sm text-[#00FFA3] hover:text-[#00CC88] transition-colors font-medium"
                  data-testid="link-login"
                >
                  立即登录
                </button>
              </div>
            </form>
          </Form>
        </div>
      </div>

      <div className="lg:hidden mt-8">
        <BrandHero />
      </div>
    </main>
  );
}
