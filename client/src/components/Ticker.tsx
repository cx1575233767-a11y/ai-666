import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp, TrendingDown } from "lucide-react";
import type { MarketTop } from "@shared/schema";
import { api, ApiException } from "@/lib/api";
import { config } from "@/lib/config";
import { useWebSocket } from "@/hooks/use-websocket";

const MOCK_DATA: MarketTop[] = [
  { symbol: "BTC/USDT", price: 68234.50, change24h: 2.45, volume24h: 1234567890 },
  { symbol: "ETH/USDT", price: 3456.78, change24h: -1.23, volume24h: 987654321 },
  { symbol: "BNB/USDT", price: 612.34, change24h: 0.87, volume24h: 456789012 },
];

export function Ticker() {
  const [markets, setMarkets] = useState<MarketTop[]>(MOCK_DATA);

  useQuery<MarketTop[]>({
    queryKey: ["/api/markets/okx", "ticker"],
    queryFn: async () => {
      try {
        const result = await api.get<any>("/api/markets/okx", {
          params: { limit: 10 },
          fallbackEndpoints: ["/api/v1/markets/top"],
        });

        const list: MarketTop[] = Array.isArray(result)
          ? result
          : result.markets || result.data || [];

        return list.slice(0, 3);
      } catch (error) {
        if (error instanceof ApiException) {
          console.warn("Ticker API error:", error.message);
        } else {
          console.warn("Ticker fetch failed:", error);
        }
        return MOCK_DATA;
      }
    },
    refetchInterval: 30000,
    retry: false,
    enabled: true,
    onSuccess: (data) => {
      if (Array.isArray(data) && data.length > 0) {
        setMarkets(data);
      }
    },
  });

  const websocketUrl = useMemo(() => config.websocket.url || null, []);

  useWebSocket(websocketUrl, {
    onOpen: () => {
      console.info("Ticker WebSocket connected");
    },
    onMessage: (payload) => {
      if (!payload) return;

      const normalize = (items: any[]): MarketTop[] => {
        return items
          .filter(Boolean)
          .map((item: any) => ({
            symbol: item.symbol || item.pair || "",
            price: Number(item.price ?? item.lastPrice ?? 0),
            change24h: Number(item.change24h ?? item.change ?? 0),
            volume24h: Number(item.volume24h ?? item.volume ?? 0),
          }))
          .filter((item) => item.symbol);
      };

      if (Array.isArray(payload)) {
        const normalized = normalize(payload);
        if (normalized.length > 0) {
          setMarkets(normalized.slice(0, 3));
        }
        return;
      }

      if (Array.isArray(payload.markets)) {
        const normalized = normalize(payload.markets);
        if (normalized.length > 0) {
          setMarkets(normalized.slice(0, 3));
        }
        return;
      }

      if (payload.type === "ticker" && Array.isArray(payload.data)) {
        const normalized = normalize(payload.data);
        if (normalized.length > 0) {
          setMarkets(normalized.slice(0, 3));
        }
        return;
      }

      if (payload.symbol) {
        setMarkets((prev) => {
          const updated = [...prev];
          const index = updated.findIndex((item) => item.symbol === payload.symbol);
          const nextItem: MarketTop = {
            symbol: payload.symbol,
            price: Number(payload.price ?? payload.lastPrice ?? 0),
            change24h: Number(payload.change24h ?? payload.change ?? 0),
            volume24h: Number(payload.volume24h ?? payload.volume ?? 0),
          };

          if (index >= 0) {
            updated[index] = nextItem;
          } else {
            updated.unshift(nextItem);
            if (updated.length > 3) {
              updated.pop();
            }
          }

          return updated;
        });
      }
    },
    onError: (error) => {
      console.warn("Ticker WebSocket error", error);
    },
  });

  return (
    <div className="overflow-hidden">
      <div className="flex gap-4 animate-pulse">
        {markets.map((market) => {
          const change = market.change24h || 0;
          const isPositive = change >= 0;
          
          return (
            <div
              key={market.symbol}
              className="flex-shrink-0 bg-white/4 border border-white/10 rounded-lg px-4 py-2 flex items-center gap-3"
            >
              <span className="text-sm font-medium text-white/80" data-testid={`ticker-symbol-${market.symbol}`}>{market.symbol}</span>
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
