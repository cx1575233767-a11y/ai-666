import { useEffect, useRef, useState } from "react";
import { createChart, CandlestickSeries, LineSeries, IChartApi, Time } from "lightweight-charts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Target } from "lucide-react";
import { useTranslation } from "react-i18next";
import { buildApiUrl } from "@/lib/config";

interface TradingViewChartProps {
  exchange?: string;
  symbol?: string;
  timeframe?: string;
  showControls?: boolean;
}

interface Indicator {
  id: string;
  name: string;
  enabled: boolean;
  color: string;
}

interface AISignal {
  time: number;
  type: "BUY" | "SELL";
  price: number;
  confidence: number;
}

export function TradingViewChart({ 
  exchange: initialExchange = "okx",
  symbol: initialSymbol = "BTC/USDT",
  timeframe: initialTimeframe = "1h",
  showControls = true
}: TradingViewChartProps) {
  const { t } = useTranslation();
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candlestickSeriesRef = useRef<any>(null);
  const indicatorSeriesRef = useRef<Map<string, any>>(new Map());
  
  const [exchange, setExchange] = useState(initialExchange);
  const [symbol, setSymbol] = useState(initialSymbol);
  const [timeframe, setTimeframe] = useState(initialTimeframe);
  const [isLoading, setIsLoading] = useState(true);
  
  const [indicators, setIndicators] = useState<Indicator[]>([
    { id: "ema20", name: "EMA 20", enabled: false, color: "#2962FF" },
    { id: "ema50", name: "EMA 50", enabled: false, color: "#FF6D00" },
    { id: "vwap", name: "VWAP", enabled: false, color: "#9C27B0" },
    { id: "rsi", name: "RSI", enabled: false, color: "#00BCD4" },
    { id: "macd", name: "MACD", enabled: false, color: "#4CAF50" },
  ]);

  const [aiSignals, setAiSignals] = useState<AISignal[]>([]);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    let chart: IChartApi | null = null;
    let resizeHandler: (() => void) | null = null;

    try {
      chart = createChart(chartContainerRef.current, {
        width: chartContainerRef.current.clientWidth,
        height: 500,
        layout: {
          background: { color: "transparent" },
          textColor: "#d1d4dc",
        },
        grid: {
          vertLines: { color: "rgba(42, 46, 57, 0.3)" },
          horzLines: { color: "rgba(42, 46, 57, 0.3)" },
        },
        crosshair: {
          mode: 1,
        },
        rightPriceScale: {
          borderColor: "rgba(197, 203, 206, 0.4)",
        },
        timeScale: {
          borderColor: "rgba(197, 203, 206, 0.4)",
          timeVisible: true,
          secondsVisible: false,
        },
      });

      // Add candlestick series using v5 API
      const candlestickSeries = chart.addSeries(CandlestickSeries, {
        upColor: "#26a69a",
        downColor: "#ef5350",
        borderVisible: false,
        wickUpColor: "#26a69a",
        wickDownColor: "#ef5350",
      });

      chartRef.current = chart;
      candlestickSeriesRef.current = candlestickSeries;

      resizeHandler = () => {
        if (chartContainerRef.current && chartRef.current) {
          chartRef.current.applyOptions({ 
            width: chartContainerRef.current.clientWidth 
          });
        }
      };

      window.addEventListener("resize", resizeHandler);

    } catch (error) {
      console.error("Error initializing chart:", error);
      setIsLoading(false);
    }

    return () => {
      if (resizeHandler) {
        window.removeEventListener("resize", resizeHandler);
      }
      if (chart) {
        try {
          chart.remove();
        } catch (e) {
          console.error("Error removing chart:", e);
        }
      }
    };
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const token = localStorage.getItem("token");
        const response = await fetch(
          buildApiUrl(`/api/candles?exchange=${exchange}&symbol=${symbol.replace("/", "")}&timeframe=${timeframe}&limit=200`),
          {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          }
        );

        if (!response.ok) throw new Error("Failed to fetch candle data");
        
        const data = await response.json();
        
        const candleData = Array.isArray(data) 
          ? data.map((candle: any) => ({
              time: (candle.timestamp / 1000) as Time,
              open: candle.open,
              high: candle.high,
              low: candle.low,
              close: candle.close,
            }))
          : [];

        if (candlestickSeriesRef.current && candleData.length > 0) {
          candlestickSeriesRef.current.setData(candleData);
        }

        await fetchIndicators(candleData);
        await fetchAISignals();
      } catch (error) {
        console.error("Error fetching chart data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [exchange, symbol, timeframe]);

  useEffect(() => {
    if (!isLoading && candlestickSeriesRef.current) {
      const fetchData = async () => {
        try {
          const token = localStorage.getItem("token");
          const response = await fetch(
            buildApiUrl(`/api/candles?exchange=${exchange}&symbol=${symbol.replace("/", "")}&timeframe=${timeframe}&limit=200`),
            {
              headers: token ? { Authorization: `Bearer ${token}` } : {},
            }
          );

          if (response.ok) {
            const data = await response.json();
            const candleData = Array.isArray(data) 
              ? data.map((candle: any) => ({
                  time: (candle.timestamp / 1000) as Time,
                  open: candle.open,
                  high: candle.high,
                  low: candle.low,
                  close: candle.close,
                }))
              : [];
            await fetchIndicators(candleData);
          }
        } catch (error) {
          console.error("Error refreshing indicators:", error);
        }
      };
      
      fetchData();
    }
  }, [indicators]);

  const fetchIndicators = async (candleData: any[]) => {
    indicators.filter(ind => ind.enabled).forEach(async (indicator) => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch(
          buildApiUrl(`/api/indicators/${indicator.id}?exchange=${exchange}&symbol=${symbol.replace("/", "")}&timeframe=${timeframe}`),
          {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          }
        );

        if (!response.ok) return;
        
        const data = await response.json();
        
        const lineData = Array.isArray(data)
          ? data.map((point: any) => ({
              time: (point.timestamp / 1000) as Time,
              value: point.value,
            }))
          : [];

        if (!chartRef.current) return;
        
        let lineSeries = indicatorSeriesRef.current.get(indicator.id);
        if (!lineSeries) {
          lineSeries = chartRef.current.addSeries(LineSeries, {
            color: indicator.color,
            lineWidth: 2,
            title: indicator.name,
          });
          indicatorSeriesRef.current.set(indicator.id, lineSeries);
        }
        
        if (lineData.length > 0 && lineSeries) {
          lineSeries.setData(lineData);
        }
      } catch (error) {
        console.error(`Error fetching ${indicator.id}:`, error);
      }
    });
  };

  const fetchAISignals = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        buildApiUrl(`/api/ai-signals?exchange=${exchange}&symbol=${symbol.replace("/", "")}&timeframe=${timeframe}`),
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );

      if (!response.ok) return;
      
      const data = await response.json();
      setAiSignals(Array.isArray(data) ? data : []);
      
      if (candlestickSeriesRef.current && typeof (candlestickSeriesRef.current as any).setMarkers === 'function') {
        if (Array.isArray(data) && data.length > 0) {
          const markers = data.map((signal: AISignal) => ({
            time: (signal.time / 1000) as Time,
            position: signal.type === "BUY" ? "belowBar" as const : "aboveBar" as const,
            color: signal.type === "BUY" ? "#26a69a" : "#ef5350",
            shape: signal.type === "BUY" ? "arrowUp" as const : "arrowDown" as const,
            text: `AI ${signal.type} (${(signal.confidence * 100).toFixed(0)}%)`,
          }));
          (candlestickSeriesRef.current as any).setMarkers(markers);
        } else {
          (candlestickSeriesRef.current as any).setMarkers([]);
        }
      }
    } catch (error) {
      console.error("Error fetching AI signals:", error);
    }
  };

  const toggleIndicator = (indicatorId: string) => {
    setIndicators(prev => 
      prev.map(ind => 
        ind.id === indicatorId ? { ...ind, enabled: !ind.enabled } : ind
      )
    );

    const indicator = indicators.find(ind => ind.id === indicatorId);
    if (indicator?.enabled) {
      const series = indicatorSeriesRef.current.get(indicatorId);
      if (series && chartRef.current && typeof chartRef.current.removeSeries === 'function') {
        (chartRef.current as any).removeSeries(series);
        indicatorSeriesRef.current.delete(indicatorId);
      }
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <CardTitle className="text-lg">{t("chart.title")}</CardTitle>
          
          {showControls && (
            <div className="flex flex-wrap items-center gap-2">
              <Select value={exchange} onValueChange={setExchange}>
                <SelectTrigger className="w-32" data-testid="select-exchange">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="okx">OKX</SelectItem>
                  <SelectItem value="binance">Binance</SelectItem>
                  <SelectItem value="bybit">Bybit</SelectItem>
                </SelectContent>
              </Select>

              <Select value={symbol} onValueChange={setSymbol}>
                <SelectTrigger className="w-40" data-testid="select-symbol">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BTC/USDT">BTC/USDT</SelectItem>
                  <SelectItem value="ETH/USDT">ETH/USDT</SelectItem>
                  <SelectItem value="BNB/USDT">BNB/USDT</SelectItem>
                  <SelectItem value="SOL/USDT">SOL/USDT</SelectItem>
                </SelectContent>
              </Select>

              <Select value={timeframe} onValueChange={setTimeframe}>
                <SelectTrigger className="w-24" data-testid="select-timeframe">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1m">1m</SelectItem>
                  <SelectItem value="5m">5m</SelectItem>
                  <SelectItem value="15m">15m</SelectItem>
                  <SelectItem value="1h">1h</SelectItem>
                  <SelectItem value="4h">4h</SelectItem>
                  <SelectItem value="1d">1d</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2 mt-4">
          {indicators.map((indicator) => (
            <Button
              key={indicator.id}
              variant={indicator.enabled ? "default" : "outline"}
              size="sm"
              onClick={() => toggleIndicator(indicator.id)}
              data-testid={`button-indicator-${indicator.id}`}
              className={indicator.enabled ? "" : ""}
            >
              <div 
                className="w-2 h-2 rounded-full mr-2" 
                style={{ backgroundColor: indicator.color }}
              />
              {indicator.name}
            </Button>
          ))}
        </div>

        {aiSignals.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {aiSignals.slice(0, 3).map((signal, idx) => (
              <Badge
                key={idx}
                variant="outline"
                className={`flex items-center gap-1 ${
                  signal.type === "BUY" 
                    ? "border-green-500 text-green-600 dark:text-green-400" 
                    : "border-red-500 text-red-600 dark:text-red-400"
                }`}
              >
                {signal.type === "BUY" ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                {signal.type} @ ${signal.price.toFixed(2)} 
                <span className="text-xs ml-1">({(signal.confidence * 100).toFixed(0)}%)</span>
              </Badge>
            ))}
          </div>
        )}
      </CardHeader>
      
      <CardContent>
        {isLoading && (
          <div className="h-[500px] flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
              <p className="text-sm text-muted-foreground">{t("chart.loading")}</p>
            </div>
          </div>
        )}
        <div ref={chartContainerRef} className={isLoading ? "hidden" : ""} />
      </CardContent>
    </Card>
  );
}
