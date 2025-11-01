import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Search } from "lucide-react";
import { buildApiUrl } from "@/lib/config";
import type { Symbol } from "@shared/schema";

export default function Markets() {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: symbols = [], isLoading, error } = useQuery<Symbol[]>({
    queryKey: ["/api/symbols"],
    queryFn: async () => {
      const url = buildApiUrl('/api/symbols?exchange=okx');
      console.log('Fetching symbols from:', url);
      
      const response = await fetch(url);
      console.log('Symbols response status:', response.status);
      
      if (!response.ok) {
        console.error('Failed to fetch symbols, status:', response.status);
        throw new Error("Failed to fetch symbols");
      }
      
      const data = await response.json();
      console.log('Symbols API response:', data);
      
      // API直接返回数组 ["BTC/USDT", "ETH/USDT", ...]
      const symbolsList = Array.isArray(data) ? data : (data.symbols || []);
      console.log('Extracted symbols count:', symbolsList.length);
      
      // 转换为Symbol对象数组
      return symbolsList.map((symbol: string) => ({
        symbol,
        baseAsset: symbol.split('/')[0],
        quoteAsset: symbol.split('/')[1],
      }));
    },
  });

  const filteredSymbols = symbols.filter((symbol) =>
    symbol.symbol.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold mb-2">市场列表</h1>
          <p className="text-sm text-muted-foreground">浏览所有可交易的加密货币对</p>
        </div>
        <Skeleton className="h-10 w-full max-w-md" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold mb-2">市场列表</h1>
          <p className="text-sm text-muted-foreground">浏览所有可交易的加密货币对</p>
        </div>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-muted-foreground">
                {error instanceof Error ? error.message : "加载交易对失败"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold mb-2">市场列表</h1>
        <p className="text-sm text-muted-foreground">浏览所有可交易的加密货币对</p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="搜索交易对..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
          data-testid="input-search-symbols"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredSymbols.map((symbol) => (
          <Card key={symbol.symbol} className="hover-elevate" data-testid={`card-symbol-${symbol.symbol}`}>
            <CardHeader>
              <CardTitle className="text-lg">{symbol.symbol}</CardTitle>
            </CardHeader>
            <CardContent>
              {symbol.baseAsset && symbol.quoteAsset && (
                <div className="text-sm text-muted-foreground">
                  {symbol.baseAsset} / {symbol.quoteAsset}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredSymbols.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Search className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">未找到交易对</h3>
            <p className="text-sm text-muted-foreground">请尝试其他搜索词</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
