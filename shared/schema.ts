import { z } from "zod";

// ============ User Schema ============
export const userSchema = z.object({
  id: z.string(),
  username: z.string(),
});

export const loginSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type User = z.infer<typeof userSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;

// ============ Market Data Schema ============
export const ohlcvSchema = z.object({
  timestamp: z.number(),
  open: z.number(),
  high: z.number(),
  low: z.number(),
  close: z.number(),
  volume: z.number(),
});

export const symbolSchema = z.object({
  symbol: z.string(),
  baseAsset: z.string().optional(),
  quoteAsset: z.string().optional(),
});

export const marketTopSchema = z.object({
  symbol: z.string(),
  price: z.number(),
  change24h: z.number(),
  volume24h: z.number(),
  high24h: z.number().optional(),
  low24h: z.number().optional(),
});

export type OHLCV = z.infer<typeof ohlcvSchema>;
export type Symbol = z.infer<typeof symbolSchema>;
export type MarketTop = z.infer<typeof marketTopSchema>;

// ============ AI Analysis Schema ============
export const aiAnalysisSchema = z.object({
  symbol: z.string(),
  signal: z.enum(["buy", "sell", "hold"]),
  confidence: z.number().min(0).max(100),
  reasoning: z.string(),
  timestamp: z.number().optional(),
  targetPrice: z.number().optional(),
  stopLoss: z.number().optional(),
});

export const analysisRequestSchema = z.object({
  exchange: z.string().default("okx"),
  symbol: z.string(),
  timeframe: z.string().default("1h"),
});

export const multiAnalysisRequestSchema = z.object({
  exchange: z.string().default("okx"),
  symbols: z.array(z.string()),
  timeframe: z.string().default("1h"),
});

export type AIAnalysis = z.infer<typeof aiAnalysisSchema>;
export type AnalysisRequest = z.infer<typeof analysisRequestSchema>;
export type MultiAnalysisRequest = z.infer<typeof multiAnalysisRequestSchema>;

// ============ Exchange Keys Schema ============
export const exchangeKeySchema = z.object({
  id: z.string(),
  exchange: z.string(),
  apiKey: z.string(),
  createdAt: z.string().optional(),
  status: z.enum(["active", "inactive"]).optional(),
});

export const insertExchangeKeySchema = z.object({
  exchange: z.string().min(1, "Exchange is required"),
  apiKey: z.string().min(1, "API Key is required"),
  apiSecret: z.string().min(1, "API Secret is required"),
  passphrase: z.string().optional(),
});

export type ExchangeKey = z.infer<typeof exchangeKeySchema>;
export type InsertExchangeKey = z.infer<typeof insertExchangeKeySchema>;

// ============ Orders Schema ============
export const orderSchema = z.object({
  id: z.string(),
  exchange: z.string(),
  symbol: z.string(),
  side: z.enum(["buy", "sell"]),
  amount: z.number(),
  price: z.number().optional(),
  takeProfit: z.number().optional(),
  stopLoss: z.number().optional(),
  status: z.enum(["open", "filled", "cancelled", "failed"]),
  createdAt: z.string(),
  updatedAt: z.string().optional(),
});

export const createOrderSchema = z.object({
  exchange: z.string().min(1, "Exchange is required"),
  symbol: z.string().min(1, "Symbol is required"),
  side: z.enum(["buy", "sell"]),
  amount: z.number().positive("Amount must be positive"),
  takeProfit: z.number().positive().optional(),
  stopLoss: z.number().positive().optional(),
  exchangeKeyId: z.string().min(1, "Exchange key is required"),
});

export const orderStatsSchema = z.object({
  total: z.number(),
  open: z.number(),
  filled: z.number(),
  cancelled: z.number(),
  failed: z.number(),
});

export type Order = z.infer<typeof orderSchema>;
export type CreateOrder = z.infer<typeof createOrderSchema>;
export type OrderStats = z.infer<typeof orderStatsSchema>;

// ============ WebSocket Message Schema ============
export const wsSubscribeSchema = z.object({
  type: z.literal("subscribe"),
  exchange: z.string(),
  symbol: z.string(),
});

export const wsPriceUpdateSchema = z.object({
  type: z.literal("price"),
  exchange: z.string(),
  symbol: z.string(),
  price: z.number(),
  timestamp: z.number(),
  change24h: z.number().optional(),
});

export type WSSubscribe = z.infer<typeof wsSubscribeSchema>;
export type WSPriceUpdate = z.infer<typeof wsPriceUpdateSchema>;
