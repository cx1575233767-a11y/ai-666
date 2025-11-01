import { useQuery } from "@tanstack/react-query";
import { TrendingUp, TrendingDown } from "lucide-react";
import { buildApiUrl } from "@/lib/config";
import type { MarketTop } from "@shared/schema";

const MOCK_DATA: MarketTop[] = [
  { symbol: "BTC/USDT", price: 68234.50, change24h: 2.45, volume24h: 1234567890 },
  { symbol: "ETH/USDT", price: 3456.78, change24h: -1.23, volume24h: 987654321 },
  { symbol: "BNB/USDT", price: 612.34, change24h: 0.87, volume24h: 456789012 },
];

export function Ticker() {
  const { data } = useQuery<MarketTop[]>({
    queryKey: ["/api/v1/markets/top"],
    queryFn: async () => {
      try {
        const response = await fetch(buildApiUrl('/api/v1/markets/top?limit=3'));
        if (!response.ok) return MOCK_DATA;
        
        const result = await response.json();
        if (result && result.markets && Array.isArray(result.markets)) {
          return result.markets.slice(0, 3);
        }
        return MOCK_DATA;
      } catch (error) {
        console.warn('Failed to fetch ticker data:', error);
        return MOCK_DATA;
      }
    },
    refetchInterval: 30000,
    retry: false,
    enabled: true,
  });

  const markets = Array.isArray(data) && data.length > 0 ? data.slice(0, 3) : MOCK_DATA;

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
