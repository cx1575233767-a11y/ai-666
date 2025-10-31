import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { analysisRequestSchema, type AnalysisRequest, type AIAnalysis } from "@shared/schema";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Brain, TrendingUp, TrendingDown, Minus, Loader2, Sparkles } from "lucide-react";

export default function Analysis() {
  const [analysisResult, setAnalysisResult] = useState<AIAnalysis | null>(null);
  const { toast } = useToast();

  const form = useForm<AnalysisRequest>({
    resolver: zodResolver(analysisRequestSchema),
    defaultValues: {
      exchange: "okx",
      symbol: "BTC/USDT",
      timeframe: "1h",
    },
  });

  const analysisMutation = useMutation({
    mutationFn: async (data: AnalysisRequest) => {
      const token = localStorage.getItem("auth_token");
      if (!token) throw new Error("请先登录");

      const apiUrl = import.meta.env.VITE_API_URL || '';
      const response = await fetch(`${apiUrl}/api/analysis`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "分析请求失败");
      }

      return response.json();
    },
    onSuccess: (data) => {
      setAnalysisResult(data);
      toast({
        title: "分析完成",
        description: "AI分析结果已生成",
      });
    },
    onError: (error) => {
      toast({
        title: "分析失败",
        description: error instanceof Error ? error.message : "请稍后重试",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: AnalysisRequest) => {
    analysisMutation.mutate(data);
  };

  const getSignalIcon = (signal: string) => {
    switch (signal) {
      case "buy":
        return <TrendingUp className="h-4 w-4" />;
      case "sell":
        return <TrendingDown className="h-4 w-4" />;
      default:
        return <Minus className="h-4 w-4" />;
    }
  };

  const getSignalColor = (signal: string) => {
    switch (signal) {
      case "buy":
        return "bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0";
      case "sell":
        return "bg-gradient-to-r from-red-500 to-rose-500 text-white border-0";
      default:
        return "bg-gradient-to-r from-gray-500 to-slate-500 text-white border-0";
    }
  };

  const getProgressColor = (confidence: number) => {
    if (confidence >= 80) return "bg-gradient-to-r from-green-500 to-emerald-500";
    if (confidence >= 60) return "bg-gradient-to-r from-blue-500 to-cyan-500";
    if (confidence >= 40) return "bg-gradient-to-r from-yellow-500 to-orange-500";
    return "bg-gradient-to-r from-red-500 to-rose-500";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold mb-2 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500">
            <Brain className="h-6 w-6 text-white" />
          </div>
          <span className="bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
            AI智能分析
          </span>
        </h1>
        <p className="text-sm text-muted-foreground flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5" />
          基于机器学习的市场趋势分析
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-primary" />
              分析参数
            </CardTitle>
            <CardDescription>选择要分析的交易对和时间周期</CardDescription>
          </CardHeader>
          <CardContent>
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
                          <SelectTrigger data-testid="select-exchange">
                            <SelectValue placeholder="选择交易所" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="okx">OKX</SelectItem>
                          <SelectItem value="binance">Binance</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="symbol"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>交易对</FormLabel>
                      <FormControl>
                        <Input placeholder="BTC/USDT" {...field} data-testid="input-symbol" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="timeframe"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>时间周期</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-timeframe">
                            <SelectValue placeholder="选择时间周期" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="1h">1小时</SelectItem>
                          <SelectItem value="4h">4小时</SelectItem>
                          <SelectItem value="1d">1天</SelectItem>
                          <SelectItem value="1w">1周</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90"
                  disabled={analysisMutation.isPending}
                  data-testid="button-analyze"
                >
                  {analysisMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {analysisMutation.isPending ? "分析中..." : "开始分析"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {analysisResult && (
          <Card className="border-primary/20 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                分析结果
              </CardTitle>
              <CardDescription className="font-mono font-semibold text-base">
                {analysisResult.symbol}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-4 rounded-lg bg-gradient-to-br from-primary/5 to-purple/5 border border-primary/10">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium">交易信号</span>
                  <Badge
                    className={`flex items-center gap-1.5 px-4 py-1.5 text-base font-bold shadow-lg ${getSignalColor(analysisResult.signal)}`}
                    data-testid="badge-signal"
                  >
                    {getSignalIcon(analysisResult.signal)}
                    {analysisResult.signal.toUpperCase()}
                  </Badge>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium">置信度评分</span>
                  <span className="text-lg font-mono font-bold" data-testid="text-confidence">
                    {analysisResult.confidence}%
                  </span>
                </div>
                <div className="relative h-3 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-1000 ease-out ${getProgressColor(analysisResult.confidence)}`}
                    style={{ width: `${analysisResult.confidence}%` }}
                  />
                </div>
              </div>

              {analysisResult.targetPrice && (
                <div className="flex items-center justify-between p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                  <span className="text-sm font-medium text-green-700 dark:text-green-400">目标价格</span>
                  <span className="text-lg font-mono font-bold text-green-700 dark:text-green-400" data-testid="text-target-price">
                    ${analysisResult.targetPrice.toLocaleString()}
                  </span>
                </div>
              )}

              {analysisResult.stopLoss && (
                <div className="flex items-center justify-between p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                  <span className="text-sm font-medium text-red-700 dark:text-red-400">止损价格</span>
                  <span className="text-lg font-mono font-bold text-red-700 dark:text-red-400" data-testid="text-stop-loss">
                    ${analysisResult.stopLoss.toLocaleString()}
                  </span>
                </div>
              )}

              <div className="pt-4 border-t border-border/50">
                <span className="text-sm font-medium mb-3 block">AI分析理由</span>
                <p className="text-sm text-muted-foreground leading-relaxed" data-testid="text-reasoning">
                  {analysisResult.reasoning}
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {!analysisResult && (
          <Card className="border-dashed border-2 border-primary/20">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <div className="p-4 rounded-full bg-gradient-to-br from-primary/10 to-purple/10 mb-4">
                <Brain className="h-12 w-12 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">等待分析</h3>
              <p className="text-sm text-muted-foreground text-center max-w-sm">
                填写左侧表单并点击"开始分析"，AI将为您生成专业的市场分析报告
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
