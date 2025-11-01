import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  Zap, 
  Plus, 
  Play, 
  Pause, 
  Settings,
  TrendingUp,
  TrendingDown,
  AlertCircle
} from "lucide-react";
import { queryClient } from "@/lib/queryClient";
import { useTranslation } from "react-i18next";
import { MembershipWall } from "@/components/MembershipWall";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { useLocation } from "wouter";
import { apiClient, ApiError } from "@/lib/api-client";

interface Strategy {
  id: string;
  name: string;
  exchange: string;
  symbol: string;
  timeframe: string;
  status: "RUNNING" | "STOPPED";
  stopLoss: number;
  takeProfit: number;
  trailingStop: number;
  maxPositionSize: number;
  maxConcurrentPositions: number;
  lastSignal?: "BUY" | "SELL" | "HOLD";
  lastSignalTime?: number;
  lastProfit?: number;
  updatedAt: number;
  createdAt: number;
}

export default function Strategies() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { user, hasProAccess, isOwner } = useAuth();
  const [, setLocation] = useLocation();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    exchange: "OKX",
    symbol: "BTC/USDT",
    timeframe: "1h",
    stopLoss: "2",
    takeProfit: "5",
    trailingStop: "1",
    maxPositionSize: "10",
    maxConcurrentPositions: "3",
  });

  const { data: strategies = [], isLoading, refetch } = useQuery<Strategy[]>({
    queryKey: ["/api/v1/strategies"],
    queryFn: async () => {
      try {
        const data = await apiClient.tryEndpoints<any>([
          { endpoint: "/strategies", method: "GET", requiresAuth: true },
          { endpoint: "/api/v1/strategies", method: "GET", requiresAuth: true },
          { endpoint: "/api/strategies", method: "GET", requiresAuth: true },
        ]);
        return Array.isArray(data) ? data : data.strategies || data.data || [];
      } catch (error) {
        return [];
      }
    },
    enabled: !!user && hasProAccess,
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const payload = {
        ...data,
        stopLoss: parseFloat(data.stopLoss),
        takeProfit: parseFloat(data.takeProfit),
        trailingStop: parseFloat(data.trailingStop),
        maxPositionSize: parseFloat(data.maxPositionSize),
        maxConcurrentPositions: parseInt(data.maxConcurrentPositions),
      };
      return await apiClient.tryEndpoints<any>([
        { endpoint: "/strategies", method: "POST", body: payload, requiresAuth: true },
        { endpoint: "/api/v1/strategies", method: "POST", body: payload, requiresAuth: true },
        { endpoint: "/api/strategies", method: "POST", body: payload, requiresAuth: true },
      ]);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/v1/strategies"] });
      setShowCreateDialog(false);
      setFormData({
        name: "",
        exchange: "OKX",
        symbol: "BTC/USDT",
        timeframe: "1h",
        stopLoss: "2",
        takeProfit: "5",
        trailingStop: "1",
        maxPositionSize: "10",
        maxConcurrentPositions: "3",
      });
      toast({
        title: t("strategies.created"),
        description: t("strategies.createdDesc"),
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: error instanceof ApiError ? error.message : error?.message ?? "策略创建失败",
      });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "RUNNING" | "STOPPED" }) => {
      return await apiClient.tryEndpoints<any>([
        { endpoint: `/strategies/${id}`, method: "PATCH", body: { status }, requiresAuth: true },
        { endpoint: `/api/v1/strategies/${id}`, method: "PATCH", body: { status }, requiresAuth: true },
        { endpoint: `/api/strategies/${id}`, method: "PATCH", body: { status }, requiresAuth: true },
      ]);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/v1/strategies"] });
      toast({
        title: t("common.success"),
        description: t("strategies.statusUpdated"),
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: error instanceof ApiError ? error.message : error?.message ?? "策略创建失败??",
      });
    },
  });

  if (!user || (!hasProAccess && !isOwner)) {
    return <MembershipWall />;
  }

  const handleCreate = () => {
    if (!formData.name.trim()) {
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: t("strategies.nameRequired"),
      });
      return;
    }
    createMutation.mutate(formData);
  };

  const handleToggle = (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "RUNNING" ? "STOPPED" : "RUNNING";
    toggleMutation.mutate({ id, status: newStatus });
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent flex items-center gap-2" data-testid="title-strategies">
            <Zap className="w-8 h-8 text-primary" />
            {t("strategies.title")}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">{t("strategies.subtitle")}</p>
        </div>
        
        <Button 
          onClick={() => setShowCreateDialog(true)} 
          className="bg-gradient-to-r from-primary to-primary/80"
          data-testid="button-create-strategy"
        >
          <Plus className="w-4 h-4 mr-2" />
          {t("strategies.createNew")}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("strategies.myStrategies")}</CardTitle>
          <CardDescription>{t("strategies.myStrategiesDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : strategies.length === 0 ? (
            <div className="text-center py-12">
              <Zap className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">{t("strategies.noStrategies")}</p>
              <Button onClick={() => setShowCreateDialog(true)} data-testid="button-create-first">
                <Plus className="w-4 h-4 mr-2" />
                {t("strategies.createFirst")}
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("strategies.name")}</TableHead>
                    <TableHead>{t("strategies.status")}</TableHead>
                    <TableHead>{t("strategies.exchange")}</TableHead>
                    <TableHead>{t("strategies.symbol")}</TableHead>
                    <TableHead>{t("strategies.lastSignal")}</TableHead>
                    <TableHead className="text-right">{t("strategies.lastProfit")}</TableHead>
                    <TableHead className="text-right">{t("strategies.updated")}</TableHead>
                    <TableHead className="text-right">{t("strategies.actions")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {strategies.map((strategy) => (
                    <TableRow key={strategy.id} data-testid={`strategy-row-${strategy.id}`}>
                      <TableCell className="font-medium">{strategy.name}</TableCell>
                      <TableCell>
                        <Badge variant={strategy.status === "RUNNING" ? "default" : "secondary"}>
                          {strategy.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{strategy.exchange}</TableCell>
                      <TableCell>{strategy.symbol}</TableCell>
                      <TableCell>
                        {strategy.lastSignal ? (
                          <Badge className={
                            strategy.lastSignal === "BUY" ? "bg-green-500" :
                            strategy.lastSignal === "SELL" ? "bg-red-500" : "bg-gray-500"
                          }>
                            {strategy.lastSignal === "BUY" && <TrendingUp className="w-3 h-3 mr-1" />}
                            {strategy.lastSignal === "SELL" && <TrendingDown className="w-3 h-3 mr-1" />}
                            {strategy.lastSignal}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {strategy.lastProfit !== undefined ? (
                          <span className={strategy.lastProfit >= 0 ? "text-green-500" : "text-red-500"}>
                            {strategy.lastProfit >= 0 ? "+" : ""}${strategy.lastProfit.toFixed(2)}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right text-sm text-muted-foreground">
                        {format(new Date(strategy.updatedAt), "MM/dd HH:mm")}
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleToggle(strategy.id, strategy.status)}
                          disabled={toggleMutation.isPending}
                          data-testid={`button-toggle-${strategy.id}`}
                        >
                          {strategy.status === "RUNNING" ? (
                            <Pause className="w-4 h-4" />
                          ) : (
                            <Play className="w-4 h-4" />
                          )}
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => setLocation(`/strategies/${strategy.id}`)}
                          data-testid={`button-settings-${strategy.id}`}
                        >
                          <Settings className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t("strategies.createNew")}</DialogTitle>
            <DialogDescription>{t("strategies.createNewDesc")}</DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">{t("strategies.strategyName")}</Label>
              <Input
                id="name"
                placeholder={t("strategies.strategyNamePlaceholder")}
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                data-testid="input-strategy-name"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t("strategies.exchange")}</Label>
                <Select value={formData.exchange} onValueChange={(v) => setFormData({ ...formData, exchange: v })}>
                  <SelectTrigger data-testid="select-strategy-exchange">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="OKX">OKX</SelectItem>
                    <SelectItem value="Gate">Gate.io</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>{t("strategies.symbol")}</Label>
                <Select value={formData.symbol} onValueChange={(v) => setFormData({ ...formData, symbol: v })}>
                  <SelectTrigger data-testid="select-strategy-symbol">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BTC/USDT">BTC/USDT</SelectItem>
                    <SelectItem value="ETH/USDT">ETH/USDT</SelectItem>
                    <SelectItem value="BNB/USDT">BNB/USDT</SelectItem>
                    <SelectItem value="SOL/USDT">SOL/USDT</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>{t("strategies.timeframe")}</Label>
                <Select value={formData.timeframe} onValueChange={(v) => setFormData({ ...formData, timeframe: v })}>
                  <SelectTrigger data-testid="select-strategy-timeframe">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5m">5m</SelectItem>
                    <SelectItem value="15m">15m</SelectItem>
                    <SelectItem value="1h">1h</SelectItem>
                    <SelectItem value="4h">4h</SelectItem>
                    <SelectItem value="1d">1d</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="border-t pt-4">
              <h3 className="font-semibold mb-3">{t("strategies.riskManagement")}</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="stopLoss">{t("strategies.stopLoss")} (%)</Label>
                  <Input
                    id="stopLoss"
                    type="number"
                    step="0.1"
                    value={formData.stopLoss}
                    onChange={(e) => setFormData({ ...formData, stopLoss: e.target.value })}
                    data-testid="input-stop-loss"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="takeProfit">{t("strategies.takeProfit")} (%)</Label>
                  <Input
                    id="takeProfit"
                    type="number"
                    step="0.1"
                    value={formData.takeProfit}
                    onChange={(e) => setFormData({ ...formData, takeProfit: e.target.value })}
                    data-testid="input-take-profit"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="trailingStop">{t("strategies.trailingStop")} (%)</Label>
                  <Input
                    id="trailingStop"
                    type="number"
                    step="0.1"
                    value={formData.trailingStop}
                    onChange={(e) => setFormData({ ...formData, trailingStop: e.target.value })}
                    data-testid="input-trailing-stop"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="maxPositionSize">{t("strategies.maxPositionSize")} (%)</Label>
                  <Input
                    id="maxPositionSize"
                    type="number"
                    step="1"
                    value={formData.maxPositionSize}
                    onChange={(e) => setFormData({ ...formData, maxPositionSize: e.target.value })}
                    data-testid="input-max-position-size"
                  />
                </div>

                <div className="space-y-2 col-span-2">
                  <Label htmlFor="maxConcurrentPositions">{t("strategies.maxConcurrentPositions")}</Label>
                  <Input
                    id="maxConcurrentPositions"
                    type="number"
                    step="1"
                    value={formData.maxConcurrentPositions}
                    onChange={(e) => setFormData({ ...formData, maxConcurrentPositions: e.target.value })}
                    data-testid="input-max-concurrent"
                  />
                </div>
              </div>
            </div>

            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg flex gap-2">
              <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-amber-600 dark:text-amber-400">
                {t("strategies.disclaimer")}
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setShowCreateDialog(false)}
              data-testid="button-cancel-create"
            >
              {t("common.cancel")}
            </Button>
            <Button 
              onClick={handleCreate}
              disabled={createMutation.isPending}
              data-testid="button-confirm-create"
            >
              {createMutation.isPending ? t("common.creating") : t("common.create")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
