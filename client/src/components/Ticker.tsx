import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp, TrendingDown } from "lucide-react";
import { config } from "@/lib/config";
import type { MarketTop } from "@shared/schema";
import { apiClient } from "@/lib/api-client";
import { useWebSocket } from "@/hooks/use-websocket";
import { useToast } from "@/hooks/use-toast";

const MOCK_DATA: MarketTop[] = [
  { symbol: "BTC/USDT", price: 68234.50, change24h: 2.45, volume24h: 1234567890 },
  { symbol: "ETH/USDT", price: 3456.78, change24h: -1.23, volume24h: 987654321 },
  { symbol: "BNB/USDT", price: 612.34, change24h: 0.87, volume24h: 456789012 },
];

export function Ticker() {
  const { toast } = useToast();
  const [marketsState, setMarketsState] = useState<MarketTop[]>(MOCK_DATA);
  const [connectionLostNotified, setConnectionLostNotified] = useState(false);

  const { data } = useQuery<MarketTop[]>({
    queryKey: ["/api/v1/markets/top"],
    queryFn: async () => {
      try {
        const result = await apiClient.tryEndpoints<any>([
          `/markets?limit=3&exchange=okx`,
          `/markets/top?limit=3`,
          `/api/v1/markets/top?limit=3`,
          `/api/markets/top?limit=3`,
        ]);

        const markets = Array.isArray(result)
          ? result
          : Array.isArray(result?.markets)
            ? result.markets
            : Array.isArray(result?.data)
              ? result.data
              : [];

        if (!markets.length) {
          return MOCK_DATA;
        }

        return markets.slice(0, 3).map((market: any) => ({
          symbol: market.symbol || market.pair || market.instrument || "",
          price: Number(market.price ?? market.lastPrice ?? 0),
          change24h: Number(market.change24h ?? market.change ?? 0),
          volume24h: Number(market.volume24h ?? market.volume ?? 0),
        }));
      } catch (error) {
        console.warn('Failed to fetch ticker data:', error);
        return MOCK_DATA;
      }
    },
    refetchInterval: 30000,
    retry: false,
    enabled: true,
  });

  useEffect(() => {
    if (Array.isArray(data) && data.length > 0) {
      setMarketsState(data.slice(0, 3));
    }
  }, [data]);

  const symbolsToSubscribe = useMemo(() => marketsState.map((market) => market.symbol).filter(Boolean), [marketsState]);

  const { isConnected, send } = useWebSocket(config.websocket.url, {
    reconnectInterval: config.websocket.reconnectInterval,
    maxReconnectAttempts: config.websocket.maxReconnectAttempts,
    onOpen: () => {
      setConnectionLostNotified(false);
      symbolsToSubscribe.forEach((symbol) => {
        send({
          type: "subscribe",
          exchange: "OKX",
          symbol,
        });
      });
    },
    onClose: () => {
      if (!connectionLostNotified) {
        toast({
          title: "实时行情连接已断开",
          description: "正在尝试重新连接...",
          variant: "destructive",
        });
        setConnectionLostNotified(true);
      }
    },
    onMessage: (payload) => {
      if (!payload) return;
      if (payload.type === "price" && payload.symbol) {
        setMarketsState((prev) => {
          const next = prev.map((market) => {
            if (market.symbol === payload.symbol) {
              return {
                ...market,
                price: Number(payload.price ?? market.price),
                change24h: payload.change24h !== undefined ? Number(payload.change24h) : market.change24h,
              };
            }
            return market;
          });
          return next;
        });
      }
    },
    onError: (event) => {
      console.error("WebSocket error:", event);
      if (event instanceof Event) {
        toast({
          title: "WebSocket 错误",
          description: "实时行情可能暂时不可用",
          variant: "destructive",
        });
      }
    },
  });

  useEffect(() => {
    if (!isConnected) return;
    symbolsToSubscribe.forEach((symbol) => {
      send({ type: "subscribe", exchange: "OKX", symbol });
    });
  }, [isConnected, symbolsToSubscribe, send]);

  return (
    <div className="overflow-hidden">
      <div className="flex gap-4 animate-pulse">
        {marketsState.map((market) => {
          const change = market.change24h || 0;
          const isPositive = change >= 0;
          
          return (
            <div
              key={market.symbol}
              className="flex-shrink-0 bg-white/4 border border-white/10 rounded-lg px-4 py-2 flex items-center gap-3"
            >
              <span className="text-sm font-medium text-white/80 flex items-center gap-2" data-testid={`ticker-symbol-${market.symbol}`}>
                {market.symbol}
                <span
                  className={`inline-flex h-2 w-2 rounded-full ${isConnected ? "bg-[#00FFA3]" : "bg-amber-500"}`}
                  title={isConnected ? "实时行情已连接" : "实时行情暂时断开，使用缓存数据"}
                />
              </span>
              <span className="text-sm font-mono font-semibold text-white" data-testid={`ticker-price-${market.symbol}`}>
                ${market.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <div className={`flex items-center gap-1 text-xs font-medium ${
                isPositive ? 'text-[#00FFA3]' : 'text-red-400'
              }`} data-testid={`ticker-change-${market.symbol}`}>
                {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                {isPositive ? '+' : ''}{change.toFixed(2)}%
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
