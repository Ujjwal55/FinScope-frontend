"use client";

import { useCallback, useEffect, useMemo, useState } from 'react';
import { getHoldings, getMarketDataBatch } from '../lib/api';
import type { Holding, HoldingComputed, MarketData } from '../types';
import { useInterval } from '../hooks/useInterval';
import { useAuth } from '../contexts/AuthContext';
import PortfolioTable from '../components/PortfolioTable';
import SectorSummary from '../components/SectorSummary';
import AddStockForm from '../components/AddStockForm';
import LoginForm from '../components/LoginForm';
import RegisterForm from '../components/RegisterForm';
import { aggregateTotals, computeHoldings, fmtCurrency } from '../utils/utils';
import { exportToCSV } from '../utils/csvUtil';

export default function Page() {
  const { user, logout, isLoading: authLoading } = useAuth();
  const [showRegister, setShowRegister] = useState(false);

  if (authLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div>Loading...</div>
      </div>
    );
  }

  if (!user) {
    return showRegister ? (
      <RegisterForm onSwitchToLogin={() => setShowRegister(false)} />
    ) : (
      <LoginForm onSwitchToRegister={() => setShowRegister(true)} />
    );
  }

  return <Dashboard user={user} onLogout={logout} />;
}

function Dashboard({ user, onLogout }: { user: { name: string; email: string }; onLogout: () => void }) {
  const [computed, setComputed] = useState<HoldingComputed[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const holdings: Holding[] = await getHoldings();
      // console.log("holdingddddddd", holdings);
      const uniquePairs = Array.from(new Set(holdings.map(holding => `${holding.symbol}:${holding.exchange}`)))
        .map(s => ({ symbol: s.split(':')[0], exchange: s.split(':')[1] }));
      // console.log("uniqueeee pairss", uniquePairs)
      const marketData: MarketData[] = await getMarketDataBatch(uniquePairs);
      // console.log("markettttt", marketData)
      const mdMap = new Map(marketData.map(data => [`${data.symbol}:${data.exchange}`, data]));
      setComputed(computeHoldings(holdings, mdMap));
    } catch (e: any) {
      setError(e?.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useInterval(() => {
    load();
  }, 15000);

  const totals = useMemo(() => aggregateTotals(computed), [computed]);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this stock?')) return;

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/holdings/${id}`, {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });

      if (!res.ok) throw new Error('Failed to delete');

      await load();
    } catch (err) {
      alert('Failed to delete');
    }
  };

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '20px' }}>
      <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '600', marginBottom: '4px' }}>Portfolio Dashboard</h1>
          <p style={{ fontSize: '13px', color: '#666' }}>Auto-refresh: 15s • Welcome, {user.name}!</p>
        </div>
        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '13px', color: '#666' }}>Total Investment</div>
            <div style={{ fontSize: '20px', fontWeight: '600' }}>{fmtCurrency(totals.investment)}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '13px', color: '#666' }}>Current Value</div>
            <div style={{ fontSize: '20px', fontWeight: '600' }}>{fmtCurrency(totals.presentValue)}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '13px', color: '#666' }}>Total Gain/Loss</div>
            <div style={{
              fontSize: '20px',
              fontWeight: '600',
              color: totals.gainLoss > 0 ? '#16a34a' : totals.gainLoss < 0 ? '#dc2626' : '#666'
            }}>
              {totals.gainLoss > 0 ? '+' : ''}{fmtCurrency(totals.gainLoss)}
              <span style={{ fontSize: '14px', marginLeft: '4px' }}>
                ({totals.investment ? ((totals.gainLoss / totals.investment) * 100).toFixed(2) : '0.00'}%)
              </span>
            </div>
          </div>
          <button
            onClick={() => exportToCSV(computed, totals)}
            style={{
              padding: '8px 16px',
              background: '#16a34a',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            Export CSV
          </button>
          <button
            onClick={onLogout}
            style={{
              padding: '8px 16px',
              background: '#dc2626',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            Logout
          </button>
        </div>
      </div>

      {error && (
        <div style={{ padding: '12px', background: '#fee', color: '#c00', marginBottom: '16px', border: '1px solid #fcc' }}>{error}</div>
      )}

      <div style={{ marginBottom: '20px' }}>
        <AddStockForm onSuccess={load} />
      </div>

      <SectorSummary data={computed} />

      <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <h2 style={{ fontSize: '16px', fontWeight: '600' }}>Holdings</h2>
        <span style={{ fontSize: '13px', color: '#666', fontStyle: 'italic' }}>
          💡 Click Details links for P/E ratios, earnings, and fundamentals
        </span>
      </div>

      {loading ? (
        <div>Loading...</div>
      ) : (
        <PortfolioTable data={computed} onDelete={handleDelete} />
      )}
    </div>
  );
}