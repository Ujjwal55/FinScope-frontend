import { Holding, HoldingComputed, MarketData } from "../types";

export function computeHoldings(holdings: Holding[], mdMap: Map<string, MarketData>) {
  // console.log("holdingss", holdings);

  let totalInvestment = 0;
  for (const holding of holdings) {
    totalInvestment += holding.purchasePrice * holding.quantity;
  }

  const result = [];

  for (const holding of holdings) {
    const investment = holding.purchasePrice * holding.quantity;
    const md = mdMap.get(`${holding.symbol}:${holding.exchange}`);
    const cmp = md ? md.cmp : null;
    const presentValue = typeof cmp === 'number' ? cmp * holding.quantity : null;
    const gainLoss = presentValue !== null ? presentValue - investment : null;

    result.push({
      ...holding,
      investment: investment,
      portfolioPct: totalInvestment ? (investment / totalInvestment) * 100 : 0,
      cmp,
      presentValue: presentValue,
      gainLoss: gainLoss,
      peRatio: md ? md.peRatio : null,
      latestEarnings: md ? md.latestEarnings : null,
    });
  }

  return result;
}

export function aggregateTotals(rows: HoldingComputed[]) {
  let totals = { investment: 0, presentValue: 0, gainLoss: 0 };

  for (const oneRow of rows) {
    totals.investment += oneRow.investment;
    totals.presentValue += oneRow.presentValue || 0;
    totals.gainLoss += oneRow.gainLoss || 0;
  }

  return totals;
}


export function fmtCurrency(n: number | null | undefined) {
  if (n === null || n === undefined) return '—';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(n);
}

export function fmtNumber(n: number | null | undefined, digits = 2) {
  if (n === null || n === undefined) return '—';
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: digits }).format(n);
}
