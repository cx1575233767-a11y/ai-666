import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Percent, 
  Trophy,
  AlertCircle
} from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { apiClient } from "@/lib/api-client";

interface PortfolioStats {
  totalAssets: number;
  totalProfit: number;
  profit24h: number;
  profitPercentage: number;
  profit24hPercentage: number;
  winRate: number;
  maxDrawdown: number;
  maxDrawdownPercentage: number;
}

interface Position {
  exchange: string;
  symbol: string;
  side: "LONG" | "SHORT";
  amount: number;
  avgPrice: number;
  currentPrice: number;
  unrealizedPnl: number;
  unrealizedPnlPercentage: number;
}

interface MarketData {
  symbol: string;
  price: number;
  change24h: number;
  change24hPercentage: number;
  volume24h: number;
}

export default function Dashboard() {
  const { t } = useTranslation();
  const [timeRange, setTimeRange] = useState("24h");
  const [selectedCoins, setSelectedCoins] = useState(["BTC", "ETH", "BNB"]);

  const { data: stats, isLoading: statsLoading, error: statsError, refetch: refetchStats } = useQuery<PortfolioStats>({
    queryKey: ["/api/v1/portfolio/stats", timeRange],
    queryFn: async () => {
      try {
        const response = await apiClient.tryEndpoints<any>([
          { endpoint: `/status?timeRange=${timeRange}`, method: "GET" },
          { endpoint: `/portfolio/stats?timeRange=${timeRange}`, method: "GET", requiresAuth: true },
          { endpoint: `/api/v1/portfolio/stats?timeRange=${timeRange}`, method: "GET", requiresAuth: true },
        ]);

        const payload = response?.data || response?.stats || response;
        return {
          totalAssets: Number(payload?.totalAssets ?? payload?.total_assets ?? 0),
          totalProfit: Number(payload?.totalProfit ?? payload?.total_profit ?? 0),
          profit24h: Number(payload?.profit24h ?? payload?.profit_24h ?? 0),
          profitPercentage: Number(payload?.profitPercentage ?? payload?.profit_percentage ?? 0),
          profit24hPercentage: Number(payload?.profit24hPercentage ?? payload?.profit_24h_percentage ?? 0),
          winRate: Number(payload?.winRate ?? payload?.win_rate ?? 0),
          maxDrawdown: Number(payload?.maxDrawdown ?? payload?.max_drawdown ?? 0),
          maxDrawdownPercentage: Number(payload?.maxDrawdownPercentage ?? payload?.max_drawdown_percentage ?? 0),
        };
      } catch (error) {
        return {
          totalAssets: 0,
          totalProfit: 0,
          profit24h: 0,
          profitPercentage: 0,
          profit24hPercentage: 0,
          winRate: 0,
          maxDrawdown: 0,
          maxDrawdownPercentage: 0,
        };
      }
    },
  });

  const { data: positions = [], isLoading: positionsLoading, error: positionsError, refetch: refetchPositions } = useQuery<Position[]>({
    queryKey: ["/api/v1/positions"],
    queryFn: async () => {
      try {
        const data = await apiClient.tryEndpoints<any>([
          { endpoint: "/positions", method: "GET", requiresAuth: true },
          { endpoint: "/portfolio/positions", method: "GET", requiresAuth: true },
          { endpoint: "/api/v1/positions", method: "GET", requiresAuth: true },
        ]);
        return Array.isArray(data) ? data : data.positions || data.data || [];
      } catch (error) {
        return [];
      }
    },
  });

  const { data: markets = [], isLoading: marketsLoading } = useQuery<MarketData[]>({
    queryKey: ["/api/v1/markets/top"],
    queryFn: async () => {
      try {
        const data = await apiClient.tryEndpoints<any>([
          "/markets?limit=10&exchange=okx",
          "/markets/top?limit=10",
          "/api/v1/markets/top?limit=10",
          "/api/markets/top?limit=10",
        ]);

        const list = Array.isArray(data) ? data : data.markets || data.data || [];

        return list.map((market: any) => ({
          symbol: market.symbol || market.pair || "",
          price: Number(market.price ?? market.lastPrice ?? 0),
          change24h: Number(market.change24h ?? market.change ?? 0),
          change24hPercentage: Number(market.change24hPercentage ?? market.changePercentage ?? 0),
          volume24h: Number(market.volume24h ?? market.volume ?? 0),
        }));
      } catch (error) {
        return [
          { symbol: "BTC/USDT", price: 0, change24h: 0, change24hPercentage: 0, volume24h: 0 },
          { symbol: "ETH/USDT", price: 0, change24h: 0, change24hPercentage: 0, volume24h: 0 },
          { symbol: "BNB/USDT", price: 0, change24h: 0, change24hPercentage: 0, volume24h: 0 },
          { symbol: "SOL/USDT", price: 0, change24h: 0, change24hPercentage: 0, volume24h: 0 },
          { symbol: "XRP/USDT", price: 0, change24h: 0, change24hPercentage: 0, volume24h: 0 },
          { symbol: "DOGE/USDT", price: 0, change24h: 0, change24hPercentage: 0, volume24h: 0 },
          { symbol: "ADA/USDT", price: 0, change24h: 0, change24hPercentage: 0, volume24h: 0 },
          { symbol: "TRX/USDT", price: 0, change24h: 0, change24hPercentage: 0, volume24h: 0 },
          { symbol: "TON/USDT", price: 0, change24h: 0, change24hPercentage: 0, volume24h: 0 },
          { symbol: "AVAX/USDT", price: 0, change24h: 0, change24hPercentage: 0, volume24h: 0 },
        ];
      }
    },
    refetchInterval: 10000,
  });

  const statCards = [
    {
      title: t("dashboard.totalAssets"),
      value: stats?.totalAssets || 0,
      icon: DollarSign,
      format: "currency",
      testId: "card-total-assets",
    },
    {
      title: t("dashboard.totalProfit"),
      value: stats?.totalProfit || 0,
      change: stats?.profitPercentage || 0,
      icon: stats && stats.totalProfit >= 0 ? TrendingUp : TrendingDown,
      format: "currency",
      testId: "card-total-profit",
      changeColor: stats && stats.totalProfit >= 0 ? "text-green-500" : "text-red-500",
    },
    {
      title: t("dashboard.winRate"),
      value: stats?.winRate || 0,
      icon: Trophy,
      format: "percentage",
      testId: "card-win-rate",
    },
    {
      title: t("dashboard.maxDrawdown"),
      value: stats?.maxDrawdownPercentage || 0,
      icon: Percent,
      format: "percentage",
      testId: "card-max-drawdown",
      valueColor: "text-red-500",
    },
  ];

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent" data-testid="title-dashboard">
            {t("dashboard.title")}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">{t("dashboard.subtitle")}</p>
        </div>
        
        <div className="flex items-center gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32" data-testid="select-time-range">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="24h" data-testid="option-24h">24h</SelectItem>
              <SelectItem value="7d" data-testid="option-7d">7d</SelectItem>
              <SelectItem value="30d" data-testid="option-30d">30d</SelectItem>
              <SelectItem value="all" data-testid="option-all">All</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {statsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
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
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card, index) => (
            <Card key={index} data-testid={card.testId} className="hover-elevate">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
                <card.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${card.valueColor || ""}`} data-testid={`value-${card.testId}`}>
                  {card.format === "currency" && "$"}
                  {card.value.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                  {card.format === "percentage" && "%"}
                </div>
                {card.change !== undefined && (
                  <p className={`text-xs ${card.changeColor || "text-muted-foreground"}`}>
                    {card.change >= 0 ? "+" : ""}
                    {card.change.toFixed(2)}%
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>{t("dashboard.positions")}</span>
            {positionsError && (
              <Button variant="outline" size="sm" onClick={() => refetchPositions()} data-testid="button-retry-positions">
                {t("common.retry")}
              </Button>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {positionsLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : positionsError ? (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{t("dashboard.positionsError")}</AlertDescription>
            </Alert>
          ) : positions.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">{t("dashboard.noPositions")}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("dashboard.exchange")}</TableHead>
                    <TableHead>{t("dashboard.symbol")}</TableHead>
                    <TableHead>{t("dashboard.side")}</TableHead>
                    <TableHead className="text-right">{t("dashboard.amount")}</TableHead>
                    <TableHead className="text-right">{t("dashboard.avgPrice")}</TableHead>
                    <TableHead className="text-right">{t("dashboard.currentPrice")}</TableHead>
                    <TableHead className="text-right">{t("dashboard.unrealizedPnl")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {positions.map((position, index) => (
                    <TableRow key={index} data-testid={`position-row-${index}`}>
                      <TableCell className="font-medium">{position.exchange}</TableCell>
                      <TableCell>{position.symbol}</TableCell>
                      <TableCell>
                        <Badge variant={position.side === "LONG" ? "default" : "secondary"}>
                          {position.side}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">{position.amount.toFixed(4)}</TableCell>
                      <TableCell className="text-right">${position.avgPrice.toLocaleString()}</TableCell>
                      <TableCell className="text-right">${position.currentPrice.toLocaleString()}</TableCell>
                      <TableCell className="text-right">
                        <span className={position.unrealizedPnl >= 0 ? "text-green-500" : "text-red-500"}>
                          ${position.unrealizedPnl.toFixed(2)} ({position.unrealizedPnlPercentage >= 0 ? "+" : ""}
                          {position.unrealizedPnlPercentage.toFixed(2)}%)
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <div>
        <h2 className="text-xl font-semibold mb-4">{t("dashboard.marketOverview")}</h2>
        {marketsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <Skeleton className="h-6 w-20 mb-2" />
                  <Skeleton className="h-8 w-24 mb-1" />
                  <Skeleton className="h-4 w-16" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {markets.map((market, index) => (
              <Card key={index} className="hover-elevate" data-testid={`market-card-${index}`}>
                <CardContent className="p-4">
                  <div className="font-semibold text-sm mb-2">{market.symbol}</div>
                  <div className="text-2xl font-bold mb-1" data-testid={`price-${index}`}>
                    ${market.price > 0 ? market.price.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    }) : "---"}
                  </div>
                  <div className={`text-sm ${(market.change24h || 0) >= 0 ? "text-green-500" : "text-red-500"}`}>
                    {(market.change24h || 0) >= 0 ? "+" : ""}
                    {((market.change24h || 0) * 100).toFixed(2)}%
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {t("dashboard.volume")}: ${((market.volume24h || 0) / 1000000).toFixed(1)}M
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
