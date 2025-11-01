import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginInput } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { BrandHero } from "@/components/BrandHero";
import { buildApiUrl } from "@/lib/config";
import { SiGoogle } from "react-icons/si";
import { useTranslation } from "react-i18next";

export default function Login() {
  const [, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const { toast } = useToast();
  const { t } = useTranslation();

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginInput) => {
    setIsLoading(true);
    try {
      const url = buildApiUrl('/api/login');
      console.log('Logging in to:', url);
      
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      console.log('Login response status:', response.status);

      if (!response.ok) {
        let errorMessage = "登录失败";
        try {
          const result = await response.json();
          errorMessage = result.message || errorMessage;
          console.error('Login failed:', result);
        } catch {
          errorMessage = `服务器错误 (${response.status})`;
        }
        throw new Error(errorMessage);
      }

      const result = await response.json();
      console.log('Login successful');

      localStorage.setItem("token", result.token);
      if (result.user) {
        localStorage.setItem("user", JSON.stringify(result.user));
      }

      toast({
        title: "登录成功",
        description: "欢迎回来！",
      });

      setLocation("/");
    } catch (error) {
      console.error('Login error:', error);
      
      let errorTitle = "登录失败";
      let errorDescription = "请检查用户名和密码";
      
      if (error instanceof Error) {
        if (error.message.includes('API URL not configured')) {
          errorTitle = "配置错误";
          errorDescription = "后端API地址未配置，请联系管理员";
        } else if (error.message.includes('Invalid credentials') || error.message.includes('用户名或密码错误')) {
          errorTitle = "认证失败";
          errorDescription = "用户名或密码错误，请重试";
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
            <h1 className="text-3xl font-bold text-white mb-2">登录</h1>
            <p className="text-white/60">登录到你的 Crypto AI 交易账户</p>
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
                        placeholder="请输入密码"
                        className="bg-white/5 border-white/10 text-white placeholder:text-white/40 focus:border-[#00FFA3] focus:ring-[#00FFA3] focus:ring-1"
                        {...field}
                        data-testid="input-password"
                      />
                    </FormControl>
                    <FormMessage className="text-red-400" />
                  </FormItem>
                )}
              />

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="remember"
                    checked={rememberMe}
                    onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                    className="border-white/20 data-[state=checked]:bg-[#00FFA3] data-[state=checked]:border-[#00FFA3]"
                    data-testid="checkbox-remember"
                  />
                  <label
                    htmlFor="remember"
                    className="text-sm text-white/60 cursor-pointer select-none"
                  >
                    记住我
                  </label>
                </div>
                <button
                  type="button"
                  className="text-sm text-white/60 hover:text-[#00FFA3] transition-colors"
                  data-testid="link-forgot-password"
                >
                  忘记密码？
                </button>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-[#00FFA3] to-[#00CC88] text-black font-medium hover:opacity-90 disabled:opacity-60 transition-opacity"
                data-testid="button-login"
              >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isLoading ? "登录中..." : "登录"}
              </Button>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/10"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-transparent px-2 text-white/40">或</span>
                </div>
              </div>

              <div className="grid gap-3">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full bg-white/5 border-white/10 text-white hover:bg-white/10"
                  onClick={() => window.location.href = buildApiUrl('/auth/google')}
                  data-testid="button-oauth-google"
                >
                  <SiGoogle className="mr-2 h-4 w-4" />
                  使用 Google 登录
                </Button>
              </div>

              <div className="text-center mt-4">
                <span className="text-sm text-white/60">没有账号？</span>
                <button
                  type="button"
                  onClick={() => setLocation("/register")}
                  className="ml-2 text-sm text-[#00FFA3] hover:text-[#00CC88] transition-colors font-medium"
                  data-testid="link-register"
                >
                  立即注册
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
