import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Percent, 
  TrendingDown as MaxDrawdown,
  Trophy
} from "lucide-react";
import { buildApiUrl } from "@/lib/config";
import { useTranslation } from "react-i18next";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface PortfolioStats {
  totalAssets: number;
  totalProfit: number;
  profitPercentage: number;
  winRate: number;
  maxDrawdown: number;
}

interface Position {
  symbol: string;
  amount: number;
  avgPrice: number;
  currentPrice: number;
  profit: number;
  profitPercentage: number;
}

export default function Dashboard() {
  const { t } = useTranslation();
  const [selectedCurrency, setSelectedCurrency] = useState("USDT");

  const { data: stats, isLoading: statsLoading } = useQuery<PortfolioStats>({
    queryKey: ["/api/portfolio/stats", selectedCurrency],
    queryFn: async () => {
      const token = localStorage.getItem("token");
      const response = await fetch(
        buildApiUrl(`/api/portfolio/stats?currency=${selectedCurrency}`),
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );
      if (!response.ok) throw new Error("Failed to fetch portfolio stats");
      return response.json();
    },
    refetchInterval: 30000,
  });

  const { data: positions = [], isLoading: positionsLoading } = useQuery<Position[]>({
    queryKey: ["/api/portfolio/positions", selectedCurrency],
    queryFn: async () => {
      const token = localStorage.getItem("token");
      const response = await fetch(
        buildApiUrl(`/api/portfolio/positions?currency=${selectedCurrency}`),
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );
      if (!response.ok) throw new Error("Failed to fetch positions");
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    },
    refetchInterval: 30000,
  });

  const isLoading = statsLoading || positionsLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold mb-2">{t("dashboard.title")}</h1>
          <p className="text-sm text-muted-foreground">{t("dashboard.subtitle")}</p>
        </div>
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
      </div>
    );
  }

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
      percentage: stats?.profitPercentage || 0,
      icon: TrendingUp,
      format: "currency",
      testId: "card-total-profit",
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
      value: stats?.maxDrawdown || 0,
      icon: MaxDrawdown,
      format: "percentage",
      testId: "card-max-drawdown",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold mb-2 bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
            {t("dashboard.title")}
          </h1>
          <p className="text-sm text-muted-foreground">{t("dashboard.subtitle")}</p>
        </div>
        <Select value={selectedCurrency} onValueChange={setSelectedCurrency}>
          <SelectTrigger className="w-32" data-testid="select-currency">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="USDT">USDT</SelectItem>
            <SelectItem value="BTC">BTC</SelectItem>
            <SelectItem value="ETH">ETH</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const isProfit = card.title === t("dashboard.totalProfit");
          const isPositive = isProfit ? (card.value >= 0) : true;
          const Icon = card.icon;

          return (
            <Card key={card.title} data-testid={card.testId}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
                <div className={`p-2 rounded-full ${
                  isProfit
                    ? isPositive
                      ? 'bg-green-500/10 dark:bg-green-500/20'
                      : 'bg-red-500/10 dark:bg-red-500/20'
                    : 'bg-primary/10'
                }`}>
                  <Icon className={`h-4 w-4 ${
                    isProfit
                      ? isPositive
                        ? 'text-green-600 dark:text-green-400'
                        : 'text-red-600 dark:text-red-400'
                      : 'text-primary'
                  }`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold mb-1 ${
                  isProfit && !isPositive ? 'text-red-600 dark:text-red-400' : ''
                }`}>
                  {card.format === "currency" && (
                    <>
                      {isProfit && card.value >= 0 && "+"}
                      {card.value.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}{" "}
                      {selectedCurrency}
                    </>
                  )}
                  {card.format === "percentage" && `${card.value.toFixed(2)}%`}
                </div>
                {card.percentage !== undefined && (
                  <p className={`text-xs ${
                    card.percentage >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                  }`}>
                    {card.percentage >= 0 ? "+" : ""}{card.percentage.toFixed(2)}%
                  </p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("dashboard.positions")}</CardTitle>
        </CardHeader>
        <CardContent>
          {positions.length === 0 ? (
            <div className="text-center py-12">
              <DollarSign className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">{t("dashboard.noPositions")}</h3>
              <p className="text-sm text-muted-foreground">{t("dashboard.noPositionsDesc")}</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("dashboard.symbol")}</TableHead>
                  <TableHead className="text-right">{t("dashboard.amount")}</TableHead>
                  <TableHead className="text-right">{t("dashboard.avgPrice")}</TableHead>
                  <TableHead className="text-right">{t("dashboard.currentPrice")}</TableHead>
                  <TableHead className="text-right">{t("dashboard.profit")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {positions.map((position) => {
                  const isPositive = position.profit >= 0;
                  return (
                    <TableRow key={position.symbol} data-testid={`row-position-${position.symbol}`}>
                      <TableCell className="font-medium">{position.symbol}</TableCell>
                      <TableCell className="text-right font-mono">
                        {position.amount.toFixed(4)}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {position.avgPrice.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {position.currentPrice.toFixed(2)}
                      </TableCell>
                      <TableCell className={`text-right font-mono font-semibold ${
                        isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                      }`}>
                        {isPositive ? "+" : ""}
                        {position.profit.toFixed(2)} ({isPositive ? "+" : ""}
                        {position.profitPercentage.toFixed(2)}%)
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
