import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useWebSocket } from "@/hooks/use-websocket";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Activity, Wifi, WifiOff } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { MarketTop, WSPriceUpdate } from "@shared/schema";

export default function Dashboard() {
  const [realtimePrices, setRealtimePrices] = useState<Map<string, WSPriceUpdate>>(new Map());

  const { data: markets, isLoading } = useQuery<MarketTop[]>({
    queryKey: ["/api/markets/top"],
    queryFn: async () => {
      const apiUrl = import.meta.env.VITE_API_URL || '';
      const response = await fetch(`${apiUrl}/api/markets/top?exchange=okx&timeframe=1h&limit=10`);
      if (!response.ok) throw new Error("Failed to fetch market data");
      return response.json();
    },
    refetchInterval: 30000,
  });

  const wsUrl = import.meta.env.VITE_WS_URL;
  const { isConnected, send } = useWebSocket(wsUrl, {
    onMessage: (data: WSPriceUpdate) => {
      if (data.type === 'price' && data.symbol) {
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold mb-2">市场概览</h1>
          <p className="text-sm text-muted-foreground">实时加密货币市场数据</p>
        </div>
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-muted">
              {isConnected ? (
                <>
                  <Wifi className="h-3 w-3 text-green-600 dark:text-green-400" />
                  <span className="text-xs text-muted-foreground">实时连接</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-3 w-3 text-muted-foreground" />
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
        {markets?.map((market) => {
          const realtimeData = realtimePrices.get(market.symbol);
          const displayPrice = realtimeData?.price ?? market.price;
          const displayChange = realtimeData?.change24h ?? market.change24h;
          const isPositive = displayChange >= 0;
          
          return (
            <Card key={market.symbol} className="hover-elevate" data-testid={`card-market-${market.symbol}`}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
                <CardTitle className="text-sm font-medium">{market.symbol}</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-mono font-semibold mb-2" data-testid={`text-price-${market.symbol}`}>
                  ${displayPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant={isPositive ? "default" : "destructive"}
                    className="flex items-center gap-1"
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
                  <div className="mt-2 text-xs text-muted-foreground">
                    成交量: ${(market.volume24h / 1000000).toFixed(2)}M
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
