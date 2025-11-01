import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Settings as SettingsIcon, Moon, Sun } from "lucide-react";
import { useState, useEffect } from "react";
import { config } from "@/lib/config";
import { api } from "@/lib/api";

export default function Settings() {
  const [isDark, setIsDark] = useState(false);
  const [apiStatus, setApiStatus] = useState<"unknown" | "online" | "offline">("unknown");

  useEffect(() => {
    const dark = document.documentElement.classList.contains("dark");
    setIsDark(dark);
  }, []);

  const toggleTheme = () => {
    const newIsDark = !isDark;
    setIsDark(newIsDark);
    if (newIsDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
      document.documentElement.classList.add("dark");
      setIsDark(true);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const fetchStatus = async () => {
      try {
        const result = await api.get<any>("/api/status", {
          fallbackEndpoints: ["/api/v1/status"],
        });

        if (!isMounted) return;

        const statusValue = (result?.status || result)?.toString().toLowerCase();
        if (["ok", "online", "healthy", "success"].includes(statusValue)) {
          setApiStatus("online");
        } else {
          setApiStatus("offline");
        }
      } catch (error) {
        if (!isMounted) return;
        setApiStatus("offline");
      }
    };

    fetchStatus();
    const timer = window.setInterval(fetchStatus, 60000);

    return () => {
      isMounted = false;
      window.clearInterval(timer);
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold mb-2">设置</h1>
        <p className="text-sm text-muted-foreground">管理您的应用偏好设置</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SettingsIcon className="h-5 w-5" />
            外观设置
          </CardTitle>
          <CardDescription>自定义应用的外观和主题</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {isDark ? (
                <Moon className="h-5 w-5 text-muted-foreground" />
              ) : (
                <Sun className="h-5 w-5 text-muted-foreground" />
              )}
              <div>
                <Label htmlFor="dark-mode" className="text-sm font-medium">
                  深色模式
                </Label>
                <p className="text-xs text-muted-foreground">
                  启用深色主题以减少眼睛疲劳
                </p>
              </div>
            </div>
            <Switch
              id="dark-mode"
              checked={isDark}
              onCheckedChange={toggleTheme}
              data-testid="switch-dark-mode"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>关于</CardTitle>
          <CardDescription>应用版本和信息</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">版本</span>
            <span className="font-mono">1.0.0</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">后端API</span>
            <span className="font-mono text-xs">
              {config.api.baseUrl || '已连接'}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">服务状态</span>
            <span
              className={`font-medium ${
                apiStatus === "online"
                  ? "text-green-500"
                  : apiStatus === "offline"
                    ? "text-red-500"
                    : "text-muted-foreground"
              }`}
            >
              {apiStatus === "online" ? "在线" : apiStatus === "offline" ? "离线" : "检测中..."}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
