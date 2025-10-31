import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertExchangeKeySchema, type InsertExchangeKey, type ExchangeKey } from "@shared/schema";
import { queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Key, Plus, Trash2, Loader2, ShieldAlert } from "lucide-react";

export default function Keys() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: keys, isLoading } = useQuery<ExchangeKey[]>({
    queryKey: ["/api/exchange-keys"],
    queryFn: async () => {
      const token = localStorage.getItem("auth_token");
      if (!token) throw new Error("请先登录");

      const apiUrl = import.meta.env.VITE_API_URL || '';
      const response = await fetch(`${apiUrl}/api/exchange-keys`, {
        headers: { "Authorization": `Bearer ${token}` },
      });
      if (!response.ok) throw new Error("Failed to fetch keys");
      return response.json();
    },
  });

  const form = useForm<InsertExchangeKey>({
    resolver: zodResolver(insertExchangeKeySchema),
    defaultValues: {
      exchange: "OKX",
      apiKey: "",
      apiSecret: "",
      passphrase: "",
    },
  });

  const addKeyMutation = useMutation({
    mutationFn: async (data: InsertExchangeKey) => {
      const token = localStorage.getItem("auth_token");
      if (!token) throw new Error("请先登录");

      const apiUrl = import.meta.env.VITE_API_URL || '';
      const response = await fetch(`${apiUrl}/api/exchange-keys`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "添加密钥失败");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/exchange-keys"] });
      setIsAddDialogOpen(false);
      form.reset();
      toast({
        title: "密钥添加成功",
        description: "您的API密钥已安全保存",
      });
    },
    onError: (error) => {
      toast({
        title: "添加密钥失败",
        description: error instanceof Error ? error.message : "请稍后重试",
        variant: "destructive",
      });
    },
  });

  const deleteKeyMutation = useMutation({
    mutationFn: async (id: string) => {
      const token = localStorage.getItem("auth_token");
      if (!token) throw new Error("请先登录");

      const apiUrl = import.meta.env.VITE_API_URL || '';
      const response = await fetch(`${apiUrl}/api/exchange-keys/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` },
      });

      if (!response.ok) throw new Error("Failed to delete key");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/exchange-keys"] });
      toast({
        title: "密钥已删除",
        description: "API密钥已从系统中移除",
      });
    },
    onError: (error) => {
      toast({
        title: "删除失败",
        description: error instanceof Error ? error.message : "请稍后重试",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertExchangeKey) => {
    addKeyMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold mb-2">API密钥管理</h1>
            <p className="text-sm text-muted-foreground">管理您的交易所API密钥</p>
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-semibold mb-2">API密钥管理</h1>
          <p className="text-sm text-muted-foreground">管理您的交易所API密钥</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-key">
              <Plus className="h-4 w-4 mr-2" />
              添加密钥
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>添加API密钥</DialogTitle>
              <DialogDescription>添加您的交易所API密钥以启用自动交易</DialogDescription>
            </DialogHeader>
            <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/50 mb-2">
              <ShieldAlert className="h-4 w-4 text-muted-foreground mt-0.5" />
              <p className="text-xs text-muted-foreground">
                您的API密钥将被安全加密存储。请确保密钥具有交易权限。
              </p>
            </div>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="exchange"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>交易所</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-key-exchange">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="OKX">OKX</SelectItem>
                          <SelectItem value="Binance">Binance</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="apiKey"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>API Key</FormLabel>
                      <FormControl>
                        <Input placeholder="输入API Key" {...field} data-testid="input-api-key" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="apiSecret"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>API Secret</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="输入API Secret"
                          {...field}
                          data-testid="input-api-secret"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="passphrase"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Passphrase（可选）</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="如需要，输入Passphrase"
                          {...field}
                          data-testid="input-passphrase"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full"
                  disabled={addKeyMutation.isPending}
                  data-testid="button-submit-key"
                >
                  {addKeyMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  添加密钥
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-4">
        {keys?.map((key) => (
          <Card key={key.id} data-testid={`card-key-${key.id}`}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
              <CardTitle className="text-base font-medium">{key.exchange}</CardTitle>
              <div className="flex items-center gap-2">
                {key.status && (
                  <Badge variant={key.status === "active" ? "default" : "secondary"}>
                    {key.status}
                  </Badge>
                )}
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="icon" data-testid={`button-delete-key-${key.id}`}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>确认删除</AlertDialogTitle>
                      <AlertDialogDescription>
                        确定要删除这个API密钥吗？此操作无法撤销。
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel data-testid="button-cancel-delete">取消</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => deleteKeyMutation.mutate(key.id)}
                        data-testid="button-confirm-delete"
                      >
                        删除
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">API Key</span>
                  <div className="font-mono text-xs mt-1">
                    {key.apiKey.slice(0, 8)}...{key.apiKey.slice(-4)}
                  </div>
                </div>
                {key.createdAt && (
                  <div>
                    <span className="text-muted-foreground">创建时间</span>
                    <div className="font-mono text-xs mt-1">
                      {new Date(key.createdAt).toLocaleString()}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {!keys || keys.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Key className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">暂无API密钥</h3>
            <p className="text-sm text-muted-foreground mb-4 text-center">
              添加您的交易所API密钥以启用自动交易功能
            </p>
            <Button onClick={() => setIsAddDialogOpen(true)} data-testid="button-add-first-key">
              <Plus className="h-4 w-4 mr-2" />
              添加密钥
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
