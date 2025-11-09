export type ExchangeCode = 'NSE' | 'BSE' | 'NYSE' | 'NASDAQ' | 'OTHER';

export type Holding = {
  id?: string;
  symbol: string;
  name: string;
  exchange: ExchangeCode;
  sector: string;
  purchasePrice: number;
  quantity: number;
};

export type MarketData = {
  symbol: string;
  exchange: string;
  cmp: number | null;
  peRatio: number | null;
  latestEarnings: string | null;
};

export type HoldingComputed = Holding & {
  investment: number;
  portfolioPct?: number;
  cmp?: number | null;
  presentValue?: number | null;
  gainLoss?: number | null;
  peRatio?: number | null;
  latestEarnings?: string | null;
};
