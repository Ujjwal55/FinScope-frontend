"use client";

import { useState } from 'react';

type AddStockFormProps = {
  onSuccess: () => void;
};

export default function AddStockForm({ onSuccess }: AddStockFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [symbol, setSymbol] = useState('');
  const [exchange, setExchange] = useState('NSE');
  const [name, setName] = useState('');
  const [sector, setSector] = useState('');

  const fetchStockInfo = async () => {
    if (!symbol || !exchange) return;

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
      const res = await fetch(
        `${API_URL}/api/stock-info?symbol=${encodeURIComponent(symbol)}&exchange=${encodeURIComponent(exchange)}`
      );

      if (res.ok) {
        const data = await res.json();
        setName(data.name || '');
        setSector(data.sector || '');
      }
    } catch (err) {
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const form = e.currentTarget;
    const formData = new FormData(form);
    const data = {
      symbol: symbol.toUpperCase(),
      name,
      exchange,
      sector,
      purchasePrice: parseFloat(formData.get('purchasePrice') as string),
      quantity: parseFloat(formData.get('quantity') as string)
    };

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/holdings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(data)
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to add');
      }

      setSymbol('');
      setExchange('NSE');
      setName('');
      setSector('');
      form.reset();
      setIsOpen(false);
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Error');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        style={{ padding: '8px 16px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
      >
        Add Stock
      </button>
    );
  }

  return (
    <div style={{ border: '1px solid #ccc', padding: '16px', background: 'white', marginBottom: '16px' }}>
      <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between' }}>
        <strong>Add Stock</strong>
        <button onClick={() => { setIsOpen(false); setError(null); }} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '18px' }}>×</button>
      </div>

      {error && <div style={{ padding: '8px', background: '#fee', color: '#c00', marginBottom: '12px', fontSize: '14px' }}>{error}</div>}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px' }}>Symbol</label>
          <input
            type="text"
            value={symbol}
            onChange={(e) => setSymbol(e.target.value.toUpperCase())}
            onBlur={fetchStockInfo}
            required
            placeholder="SBIN"
            style={{ width: '100%', padding: '6px', border: '1px solid #ccc' }}
          />
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px' }}>Exchange</label>
          <select
            value={exchange}
            onChange={(e) => setExchange(e.target.value)}
            style={{ width: '100%', padding: '6px', border: '1px solid #ccc' }}
          >
            <option value="NSE">NSE</option>
            <option value="BSE">BSE</option>
          </select>
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px' }}>Company Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="Auto-filled or enter manually"
            style={{ width: '100%', padding: '6px', border: '1px solid #ccc' }}
          />
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px' }}>Sector</label>
          <input
            type="text"
            value={sector}
            onChange={(e) => setSector(e.target.value)}
            required
            placeholder="Auto-filled or enter manually"
            style={{ width: '100%', padding: '6px', border: '1px solid #ccc' }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px' }}>Purchase Price</label>
            <input
              type="number"
              name="purchasePrice"
              required
              step="0.01"
              placeholder="550.00"
              style={{ width: '100%', padding: '6px', border: '1px solid #ccc' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px' }}>Quantity</label>
            <input
              type="number"
              name="quantity"
              required
              step="1"
              placeholder="100"
              style={{ width: '100%', padding: '6px', border: '1px solid #ccc' }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="submit"
            disabled={loading}
            style={{ padding: '8px 16px', background: '#2563eb', color: 'white', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.6 : 1 }}
          >
            {loading ? 'Adding...' : 'Add'}
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            style={{ padding: '8px 16px', background: '#eee', border: '1px solid #ccc', cursor: 'pointer' }}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
