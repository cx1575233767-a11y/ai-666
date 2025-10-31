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
import { Brain, TrendingUp, TrendingDown, Minus, Loader2 } from "lucide-react";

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

  const getSignalVariant = (signal: string): "default" | "destructive" | "secondary" => {
    switch (signal) {
      case "buy":
        return "default";
      case "sell":
        return "destructive";
      default:
        return "secondary";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold mb-2">AI智能分析</h1>
        <p className="text-sm text-muted-foreground">基于机器学习的市场趋势分析</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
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
                  className="w-full"
                  disabled={analysisMutation.isPending}
                  data-testid="button-analyze"
                >
                  {analysisMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  开始分析
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {analysisResult && (
          <Card>
            <CardHeader>
              <CardTitle>分析结果</CardTitle>
              <CardDescription>{analysisResult.symbol}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">交易信号</span>
                  <Badge
                    variant={getSignalVariant(analysisResult.signal)}
                    className="flex items-center gap-1"
                    data-testid="badge-signal"
                  >
                    {getSignalIcon(analysisResult.signal)}
                    {analysisResult.signal.toUpperCase()}
                  </Badge>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">置信度</span>
                  <span className="text-sm font-mono font-semibold" data-testid="text-confidence">
                    {analysisResult.confidence}%
                  </span>
                </div>
                <Progress value={analysisResult.confidence} className="h-2" />
              </div>

              {analysisResult.targetPrice && (
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">目标价格</span>
                  <span className="text-sm font-mono" data-testid="text-target-price">
                    ${analysisResult.targetPrice.toLocaleString()}
                  </span>
                </div>
              )}

              {analysisResult.stopLoss && (
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">止损价格</span>
                  <span className="text-sm font-mono" data-testid="text-stop-loss">
                    ${analysisResult.stopLoss.toLocaleString()}
                  </span>
                </div>
              )}

              <div>
                <span className="text-sm font-medium mb-2 block">分析理由</span>
                <p className="text-sm text-muted-foreground" data-testid="text-reasoning">
                  {analysisResult.reasoning}
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {!analysisResult && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Brain className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">等待分析</h3>
              <p className="text-sm text-muted-foreground text-center">
                填写左侧表单，开始AI分析
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
