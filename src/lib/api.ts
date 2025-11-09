const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function getHoldings() {
  const res = await fetch(`${API_URL}/api/holdings`, {
    cache: 'no-store',
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to fetch holdings');
  return res.json();
}

export async function getMarketDataBatch(pairs: Array<{ symbol: string; exchange: string }>) {
  if (!pairs.length) return [];
  const symbols = pairs.map(p => `${p.symbol}:${p.exchange}`).join(',');
  const res = await fetch(`${API_URL}/api/market-data/batch?symbols=${encodeURIComponent(symbols)}`, { cache: 'no-store' });
  // console.log("response from market data api", res);
  if (!res.ok) throw new Error('Failed to fetch market data');
  return res.json();
}
