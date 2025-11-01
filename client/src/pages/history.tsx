import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { 
  History as HistoryIcon, 
  TrendingUp, 
  TrendingDown, 
  Minus,
  Download,
  Eye,
  Copy,
  Filter
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { MembershipWall } from "@/components/MembershipWall";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { apiClient } from "@/lib/api-client";

interface AnalysisRecord {
  id: string;
  timestamp: number;
  exchange: string;
  symbol: string;
  timeframe: string;
  signal: "BUY" | "SELL" | "HOLD";
  confidence: number;
  reasoning: string;
  targetPrice?: number;
  stopLoss?: number;
  indicators?: Record<string, number>;
  parameters?: any;
}

export default function History() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { user } = useAuth();
  const [exchange, setExchange] = useState("all");
  const [symbol, setSymbol] = useState("");
  const [timeframe, setTimeframe] = useState("all");
  const [selectedRecord, setSelectedRecord] = useState<AnalysisRecord | null>(null);

  const { data: records = [], isLoading, error, refetch } = useQuery<AnalysisRecord[]>({
    queryKey: ["/api/v1/analysis/history", exchange, symbol, timeframe],
    queryFn: async () => {
      const params: any = {};
      if (exchange !== "all") params.exchange = exchange;
      if (symbol) params.symbol = symbol;
      if (timeframe !== "all") params.timeframe = timeframe;
      
      try {
        const searchParams = new URLSearchParams(params).toString();
        const data = await apiClient.tryEndpoints<any>([
          { endpoint: `/analysis/history${searchParams ? `?${searchParams}` : ""}`, method: "GET", requiresAuth: true },
          { endpoint: `/ai/history${searchParams ? `?${searchParams}` : ""}`, method: "GET", requiresAuth: true },
          { endpoint: `/api/v1/analysis/history${searchParams ? `?${searchParams}` : ""}`, method: "GET", requiresAuth: true },
        ]);
        return Array.isArray(data) ? data : data.records || data.data || [];
      } catch (error) {
        return [];
      }
    },
    enabled: !!user && user.membership !== "FREE",
  });

  if (!user || user.membership === "FREE") {
    return <MembershipWall />;
  }

  const getSignalColor = (signal: string) => {
    switch (signal) {
      case "BUY":
        return "bg-green-500 text-white";
      case "SELL":
        return "bg-red-500 text-white";
      default:
        return "bg-gray-500 text-white";
    }
  };

  const getSignalIcon = (signal: string) => {
    switch (signal) {
      case "BUY":
        return <TrendingUp className="w-4 h-4" />;
      case "SELL":
        return <TrendingDown className="w-4 h-4" />;
      default:
        return <Minus className="w-4 h-4" />;
    }
  };

  const handleCopyJSON = (record: AnalysisRecord) => {
    navigator.clipboard.writeText(JSON.stringify(record, null, 2));
    toast({
      title: t("common.copied"),
      description: t("history.jsonCopied"),
    });
  };

  const handleExportCSV = () => {
    const headers = ["Timestamp", "Exchange", "Symbol", "Timeframe", "Signal", "Confidence"];
    const rows = records.map(r => [
      format(new Date(r.timestamp), "yyyy-MM-dd HH:mm:ss"),
      r.exchange,
      r.symbol,
      r.timeframe,
      r.signal,
      `${(r.confidence * 100).toFixed(2)}%`,
    ]);
    
    const csv = [headers, ...rows].map(row => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `analysis_history_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: t("common.success"),
      description: t("history.csvExported"),
    });
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent flex items-center gap-2" data-testid="title-history">
            <HistoryIcon className="w-8 h-8 text-primary" />
            {t("history.title")}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">{t("history.subtitle")}</p>
        </div>
        
        <Button onClick={handleExportCSV} variant="outline" disabled={records.length === 0} data-testid="button-export-csv">
          <Download className="w-4 h-4 mr-2" />
          {t("history.exportCSV")}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            {t("history.filters")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t("history.exchange")}</label>
              <Select value={exchange} onValueChange={setExchange}>
                <SelectTrigger data-testid="select-exchange">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" data-testid="option-all">{t("history.all")}</SelectItem>
                  <SelectItem value="OKX" data-testid="option-okx">OKX</SelectItem>
                  <SelectItem value="Gate" data-testid="option-gate">Gate.io</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">{t("history.symbol")}</label>
              <Input
                placeholder={t("history.symbolPlaceholder")}
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
                data-testid="input-symbol"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">{t("history.timeframe")}</label>
              <Select value={timeframe} onValueChange={setTimeframe}>
                <SelectTrigger data-testid="select-timeframe">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" data-testid="option-all-tf">{t("history.all")}</SelectItem>
                  <SelectItem value="1m" data-testid="option-1m">1m</SelectItem>
                  <SelectItem value="5m" data-testid="option-5m">5m</SelectItem>
                  <SelectItem value="15m" data-testid="option-15m">15m</SelectItem>
                  <SelectItem value="1h" data-testid="option-1h">1h</SelectItem>
                  <SelectItem value="4h" data-testid="option-4h">4h</SelectItem>
                  <SelectItem value="1d" data-testid="option-1d">1d</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button onClick={() => refetch()} variant="outline" className="w-full" data-testid="button-apply-filters">
                {t("history.applyFilters")}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("history.records")}</CardTitle>
          <CardDescription>{t("history.recordsDescription")}</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : records.length === 0 ? (
            <div className="text-center py-12">
              <HistoryIcon className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">{t("history.noRecords")}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("history.time")}</TableHead>
                    <TableHead>{t("history.exchange")}</TableHead>
                    <TableHead>{t("history.symbol")}</TableHead>
                    <TableHead>{t("history.timeframe")}</TableHead>
                    <TableHead>{t("history.signal")}</TableHead>
                    <TableHead className="text-right">{t("history.confidence")}</TableHead>
                    <TableHead className="text-right">{t("history.actions")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {records.map((record) => (
                    <TableRow key={record.id} data-testid={`record-row-${record.id}`}>
                      <TableCell>{format(new Date(record.timestamp), "yyyy-MM-dd HH:mm")}</TableCell>
                      <TableCell>{record.exchange}</TableCell>
                      <TableCell className="font-medium">{record.symbol}</TableCell>
                      <TableCell>{record.timeframe}</TableCell>
                      <TableCell>
                        <Badge className={getSignalColor(record.signal)}>
                          {getSignalIcon(record.signal)}
                          <span className="ml-1">{record.signal}</span>
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">{(record.confidence * 100).toFixed(0)}%</TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => setSelectedRecord(record)}
                          data-testid={`button-view-${record.id}`}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleCopyJSON(record)}
                          data-testid={`button-copy-${record.id}`}
                        >
                          <Copy className="w-4 h-4" />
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

      <Sheet open={!!selectedRecord} onOpenChange={(open) => !open && setSelectedRecord(null)}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          {selectedRecord && (
            <>
              <SheetHeader>
                <SheetTitle>{t("history.details")}</SheetTitle>
                <SheetDescription>
                  {format(new Date(selectedRecord.timestamp), "yyyy-MM-dd HH:mm:ss")}
                </SheetDescription>
              </SheetHeader>
              
              <div className="mt-6 space-y-6">
                <div className="space-y-2">
                  <h3 className="font-semibold">{t("history.basicInfo")}</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="text-muted-foreground">{t("history.exchange")}:</div>
                    <div className="font-medium">{selectedRecord.exchange}</div>
                    
                    <div className="text-muted-foreground">{t("history.symbol")}:</div>
                    <div className="font-medium">{selectedRecord.symbol}</div>
                    
                    <div className="text-muted-foreground">{t("history.timeframe")}:</div>
                    <div className="font-medium">{selectedRecord.timeframe}</div>
                    
                    <div className="text-muted-foreground">{t("history.signal")}:</div>
                    <div>
                      <Badge className={getSignalColor(selectedRecord.signal)}>
                        {selectedRecord.signal}
                      </Badge>
                    </div>
                    
                    <div className="text-muted-foreground">{t("history.confidence")}:</div>
                    <div className="font-medium">{(selectedRecord.confidence * 100).toFixed(2)}%</div>
                  </div>
                </div>

                {(selectedRecord.targetPrice || selectedRecord.stopLoss) && (
                  <div className="space-y-2">
                    <h3 className="font-semibold">{t("history.priceTargets")}</h3>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      {selectedRecord.targetPrice && (
                        <>
                          <div className="text-muted-foreground">{t("history.targetPrice")}:</div>
                          <div className="font-medium text-green-600 dark:text-green-400">
                            ${selectedRecord.targetPrice.toLocaleString()}
                          </div>
                        </>
                      )}
                      
                      {selectedRecord.stopLoss && (
                        <>
                          <div className="text-muted-foreground">{t("history.stopLoss")}:</div>
                          <div className="font-medium text-red-600 dark:text-red-400">
                            ${selectedRecord.stopLoss.toLocaleString()}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <h3 className="font-semibold">{t("history.reasoning")}</h3>
                  <div className="p-3 bg-muted rounded-lg text-sm">
                    {selectedRecord.reasoning}
                  </div>
                </div>

                {selectedRecord.indicators && Object.keys(selectedRecord.indicators).length > 0 && (
                  <div className="space-y-2">
                    <h3 className="font-semibold">{t("history.indicators")}</h3>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      {Object.entries(selectedRecord.indicators).map(([key, value]) => (
                        <div key={key} className="contents">
                          <div className="text-muted-foreground">{key}:</div>
                          <div className="font-medium">{typeof value === 'number' ? value.toFixed(4) : value}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    className="flex-1" 
                    onClick={() => handleCopyJSON(selectedRecord)}
                    data-testid="button-copy-json-detail"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    {t("history.copyJSON")}
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
