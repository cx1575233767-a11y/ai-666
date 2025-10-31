import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useWebSocket } from "@/hooks/use-websocket";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Activity, Wifi, WifiOff } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { config, buildApiUrl } from "@/lib/config";
import type { MarketTop, WSPriceUpdate } from "@shared/schema";

export default function Dashboard() {
  const [realtimePrices, setRealtimePrices] = useState<Map<string, WSPriceUpdate>>(new Map());
  const [flashingSymbols, setFlashingSymbols] = useState<Set<string>>(new Set());
  const prevPricesRef = useRef<Map<string, number>>(new Map());

  const { data: markets = [], isLoading, error } = useQuery<MarketTop[]>({
    queryKey: ["/api/markets/top"],
    queryFn: async () => {
      const response = await fetch(buildApiUrl('/api/markets/top?exchange=okx&timeframe=1h&limit=10'));
      if (!response.ok) throw new Error("Failed to fetch market data");
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    },
    refetchInterval: 30000,
  });

  const { isConnected, send } = useWebSocket(config.websocket.url || null, {
    onMessage: (data: WSPriceUpdate) => {
      if (data.type === 'price' && data.symbol) {
        const prevPrice = prevPricesRef.current.get(data.symbol);
        if (prevPrice !== undefined && prevPrice !== data.price) {
          setFlashingSymbols(prev => new Set(prev).add(data.symbol));
          setTimeout(() => {
            setFlashingSymbols(prev => {
              const next = new Set(prev);
              next.delete(data.symbol);
              return next;
            });
          }, 500);
        }
        prevPricesRef.current.set(data.symbol, data.price);
        setRealtimePrices(prev => new Map(prev).set(data.symbol, data));
      }
    },
  });

  useEffect(() => {
    if (isConnected && markets && markets.length > 0) {
      markets.forEach(market => {
        send({
          type: 'subscribe',
          exchange: 'OKX',
          symbol: market.symbol,
        });
      });
    }
  }, [isConnected, markets, send]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold mb-2">市场概览</h1>
          <p className="text-sm text-muted-foreground">实时加密货币市场数据</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-8 w-8 rounded-full" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-24 mb-2" />
                <Skeleton className="h-4 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold mb-2">市场概览</h1>
          <p className="text-sm text-muted-foreground">实时加密货币市场数据</p>
        </div>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-muted-foreground">
                {error instanceof Error ? error.message : "加载市场数据失败"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold mb-2 bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
            市场概览
          </h1>
          <p className="text-sm text-muted-foreground">实时加密货币市场数据</p>
        </div>
        <Tooltip>
          <TooltipTrigger asChild>
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-all ${
              isConnected 
                ? 'bg-green-500/10 dark:bg-green-500/20 border border-green-500/30' 
                : 'bg-muted'
            }`}>
              {isConnected ? (
                <>
                  <Wifi className="h-3.5 w-3.5 text-green-600 dark:text-green-400 animate-pulse" />
                  <span className="text-xs font-medium text-green-700 dark:text-green-400">实时连接</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">离线</span>
                </>
              )}
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p>{isConnected ? "WebSocket已连接 - 实时数据" : "WebSocket未连接 - 使用定时刷新"}</p>
          </TooltipContent>
        </Tooltip>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {markets.map((market) => {
          const realtimeData = realtimePrices.get(market.symbol);
          const displayPrice = realtimeData?.price ?? market.price;
          const displayChange = realtimeData?.change24h ?? market.change24h;
          const isPositive = displayChange >= 0;
          const isFlashing = flashingSymbols.has(market.symbol);
          
          return (
            <Card 
              key={market.symbol} 
              className={`hover-elevate transition-all border ${
                isPositive 
                  ? 'border-green-500/20 dark:border-green-500/30' 
                  : 'border-red-500/20 dark:border-red-500/30'
              }`}
              data-testid={`card-market-${market.symbol}`}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
                <CardTitle className="text-sm font-medium">{market.symbol}</CardTitle>
                <div className={`p-1.5 rounded-full ${
                  isPositive 
                    ? 'bg-green-500/10 dark:bg-green-500/20' 
                    : 'bg-red-500/10 dark:bg-red-500/20'
                }`}>
                  <Activity className={`h-3.5 w-3.5 ${
                    isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                  }`} />
                </div>
              </CardHeader>
              <CardContent>
                <div 
                  className={`text-2xl font-mono font-bold mb-2 transition-all ${
                    isFlashing ? 'price-flash' : ''
                  } ${
                    isPositive 
                      ? 'text-green-600 dark:text-green-400' 
                      : 'text-red-600 dark:text-red-400'
                  }`}
                  data-testid={`text-price-${market.symbol}`}
                >
                  ${displayPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    className={`flex items-center gap-1 font-semibold ${
                      isPositive
                        ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0'
                        : 'bg-gradient-to-r from-red-500 to-rose-500 text-white border-0'
                    }`}
                    data-testid={`badge-change-${market.symbol}`}
                  >
                    {isPositive ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    {isPositive ? "+" : ""}{displayChange.toFixed(2)}%
                  </Badge>
                  <span className="text-xs text-muted-foreground">24h</span>
                </div>
                {market.volume24h && (
                  <div className="mt-3 pt-3 border-t border-border/50">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">成交量</span>
                      <span className="font-mono font-medium">
                        ${(market.volume24h / 1000000).toFixed(2)}M
                      </span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {!markets || markets.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Activity className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">暂无市场数据</h3>
            <p className="text-sm text-muted-foreground">请稍后重试</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
