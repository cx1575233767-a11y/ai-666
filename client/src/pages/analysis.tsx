import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Sparkles, 
  ChevronDown, 
  ChevronUp, 
  AlertCircle,
  Target,
  Shield
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { MembershipWall } from "@/components/MembershipWall";
import { useAuth } from "@/contexts/AuthContext";
import { TradingViewChart } from "@/components/TradingViewChart";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useToast } from "@/hooks/use-toast";
import { apiClient, ApiError } from "@/lib/api-client";

interface AnalysisResult {
  signal: "BUY" | "SELL" | "HOLD";
  confidence: number;
  reasoning: string;
  targetPrice?: number;
  stopLoss?: number;
  indicators?: Record<string, number>;
  timestamp: number;
}

export default function Analysis() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { user, hasProAccess, isOwner } = useAuth();
  const [exchange, setExchange] = useState("OKX");
  const [symbol, setSymbol] = useState("BTC/USDT");
  const [timeframe, setTimeframe] = useState("1h");
  const [lookback, setLookback] = useState(200);
  const [showReasoning, setShowReasoning] = useState(false);
  const [showProWall, setShowProWall] = useState(false);

  const analysisMutation = useMutation({
    mutationFn: async (params: { exchange: string; symbol: string; timeframe: string; lookback: number }) => {
      const response = await apiClient.tryEndpoints<any>([
        { endpoint: "/analyze", method: "POST", body: params, requiresAuth: true },
        { endpoint: "/ai/predict", method: "POST", body: params, requiresAuth: true },
        { endpoint: "/api/v1/analysis", method: "POST", body: params, requiresAuth: true },
        { endpoint: "/api/analysis", method: "POST", body: params, requiresAuth: true },
      ], { requiresAuth: true });

      if (response?.result) {
        return response.result as AnalysisResult;
      }
      if (response?.data) {
        return response.data as AnalysisResult;
      }
      return response as AnalysisResult;
    },
    onSuccess: (data) => {
      toast({
        title: t("analysis.analysisComplete"),
        description: t("analysis.analysisCompleteDesc"),
      });
    },
    onError: (error: unknown) => {
      if (error instanceof ApiError && error.code === "PRO_REQUIRED") {
        if (!isOwner) {
          setShowProWall(true);
        }
      } else {
        const errorMessage =
          error instanceof ApiError
            ? error.message
            : error instanceof Error
              ? error.message
              : "分析请求失败，请稍后重试";

        toast({
          variant: "destructive",
          title: t("common.error"),
          description: errorMessage,
        });
      }
    },
  });

  const handleAnalyze = () => {
    if (!user) {
      toast({
        variant: "destructive",
        title: t("analysis.loginRequired"),
        description: t("analysis.loginRequiredDesc"),
      });
      return;
    }

    if (!hasProAccess) {
      if (!isOwner) {
        setShowProWall(true);
      }
      return;
    }

    analysisMutation.mutate({ exchange, symbol, timeframe, lookback });
  };

  if (showProWall && !isOwner) {
    return <MembershipWall />;
  }

  const result = analysisMutation.data;

  const getSignalColor = (signal: string) => {
    switch (signal) {
      case "BUY":
        return "bg-gradient-to-r from-green-500 to-emerald-500 text-white";
      case "SELL":
        return "bg-gradient-to-r from-red-500 to-rose-500 text-white";
      default:
        return "bg-gradient-to-r from-gray-500 to-slate-500 text-white";
    }
  };

  const getSignalIcon = (signal: string) => {
    switch (signal) {
      case "BUY":
        return <TrendingUp className="w-5 h-5" />;
      case "SELL":
        return <TrendingDown className="w-5 h-5" />;
      default:
        return <Minus className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent flex items-center gap-2" data-testid="title-analysis">
          <Sparkles className="w-8 h-8 text-primary" />
          {t("analysis.title")}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">{t("analysis.subtitle")}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-3 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("analysis.parameters")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">{t("analysis.exchange")}</label>
                <Select value={exchange} onValueChange={setExchange}>
                  <SelectTrigger data-testid="select-exchange">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="OKX" data-testid="option-okx">OKX</SelectItem>
                    <SelectItem value="Gate" data-testid="option-gate">Gate.io</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">{t("analysis.symbol")}</label>
                <Select value={symbol} onValueChange={setSymbol}>
                  <SelectTrigger data-testid="select-symbol">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BTC/USDT" data-testid="option-btc">BTC/USDT</SelectItem>
                    <SelectItem value="ETH/USDT" data-testid="option-eth">ETH/USDT</SelectItem>
                    <SelectItem value="BNB/USDT" data-testid="option-bnb">BNB/USDT</SelectItem>
                    <SelectItem value="SOL/USDT" data-testid="option-sol">SOL/USDT</SelectItem>
                    <SelectItem value="XRP/USDT" data-testid="option-xrp">XRP/USDT</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">{t("analysis.timeframe")}</label>
                <Select value={timeframe} onValueChange={setTimeframe}>
                  <SelectTrigger data-testid="select-timeframe">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1m" data-testid="option-1m">1m</SelectItem>
                    <SelectItem value="5m" data-testid="option-5m">5m</SelectItem>
                    <SelectItem value="15m" data-testid="option-15m">15m</SelectItem>
                    <SelectItem value="30m" data-testid="option-30m">30m</SelectItem>
                    <SelectItem value="1h" data-testid="option-1h">1h</SelectItem>
                    <SelectItem value="4h" data-testid="option-4h">4h</SelectItem>
                    <SelectItem value="1d" data-testid="option-1d">1d</SelectItem>
                    <SelectItem value="1w" data-testid="option-1w">1w</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button 
                className="w-full bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70" 
                onClick={handleAnalyze}
                disabled={analysisMutation.isPending}
                data-testid="button-start-analysis"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                {analysisMutation.isPending ? t("analysis.analyzing") : t("analysis.startAnalysis")}
              </Button>
            </CardContent>
          </Card>

          {result && (
            <Card>
              <CardHeader>
                <CardTitle>{t("analysis.result")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-center">
                  <Badge className={`${getSignalColor(result.signal)} px-6 py-3 text-lg font-bold`} data-testid="badge-signal">
                    {getSignalIcon(result.signal)}
                    <span className="ml-2">{result.signal}</span>
                  </Badge>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{t("analysis.confidence")}</span>
                    <span className="font-semibold" data-testid="text-confidence">{(result.confidence * 100).toFixed(0)}%</span>
                  </div>
                  <Progress value={result.confidence * 100} className="h-2" />
                </div>

                {result.targetPrice && (
                  <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                    <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                      <Target className="w-4 h-4" />
                      <span className="text-sm font-medium">{t("analysis.targetPrice")}</span>
                    </div>
                    <div className="text-2xl font-bold text-green-600 dark:text-green-400 mt-1" data-testid="text-target-price">
                      ${result.targetPrice.toLocaleString()}
                    </div>
                  </div>
                )}

                {result.stopLoss && (
                  <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                    <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                      <Shield className="w-4 h-4" />
                      <span className="text-sm font-medium">{t("analysis.stopLoss")}</span>
                    </div>
                    <div className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1" data-testid="text-stop-loss">
                      ${result.stopLoss.toLocaleString()}
                    </div>
                  </div>
                )}

                <Collapsible open={showReasoning} onOpenChange={setShowReasoning}>
                  <CollapsibleTrigger asChild>
                    <Button variant="outline" className="w-full" data-testid="button-toggle-reasoning">
                      {t("analysis.reasoning")}
                      {showReasoning ? <ChevronUp className="w-4 h-4 ml-2" /> : <ChevronDown className="w-4 h-4 ml-2" />}
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="mt-2">
                    <div className="p-3 rounded-lg bg-muted text-sm" data-testid="text-reasoning">
                      {result.reasoning}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="lg:col-span-9">
          <Card className="h-full">
            <CardHeader>
              <CardTitle>{t("analysis.chart")}</CardTitle>
              <CardDescription>{t("analysis.chartDescription")}</CardDescription>
            </CardHeader>
            <CardContent>
              {analysisMutation.isPending ? (
                <div className="h-[600px] flex items-center justify-center">
                  <div className="text-center space-y-4">
                    <Skeleton className="h-[400px] w-full" />
                    <p className="text-muted-foreground">{t("analysis.analyzing")}</p>
                  </div>
                </div>
              ) : analysisMutation.error ? (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    {analysisMutation.error instanceof ApiError
                      ? analysisMutation.error.message
                      : analysisMutation.error instanceof Error
                        ? analysisMutation.error.message
                        : "分析请求失败，请稍后重试??"}
                  </AlertDescription>
                </Alert>
              ) : (
                <TradingViewChart
                  exchange={exchange}
                  symbol={symbol}
                  timeframe={timeframe}
                  showControls={false}
                />
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
