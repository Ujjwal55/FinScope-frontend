"use client";

import { useMemo } from 'react';
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable
} from '@tanstack/react-table';
import type { HoldingComputed } from '../types';
import { fmtCurrency, fmtNumber } from '../utils/utils';

type PortfolioTableProps = {
  data: HoldingComputed[];
  onDelete?: (id: string) => void;
};

export default function PortfolioTable({ data, onDelete }: PortfolioTableProps) {
  //  console.log("potfolio dataaaa", data);
  const columns = useMemo<ColumnDef<HoldingComputed>[]>(
    () => [
      {
        header: 'Stock',
        accessorKey: 'name',
        cell: ({ row }) => (
          <div>
            <div style={{ fontWeight: '500' }}>{row.original.name}</div>
            <div style={{ fontSize: '12px', color: '#666' }}>{row.original.symbol}</div>
          </div>
        )
      },
      {
        header: 'Exchange',
        accessorKey: 'exchange',
      },
      {
        header: 'Purchase Price',
        accessorKey: 'purchasePrice',
        cell: ({ getValue }) => fmtCurrency(getValue<number>())
      },
      {
        header: 'Qty',
        accessorKey: 'quantity',
        cell: ({ getValue }) => fmtNumber(getValue<number>())
      },
      {
        header: 'Investment',
        accessorKey: 'investment',
        cell: ({ getValue }) => fmtCurrency(getValue<number>())
      },
      {
        header: 'Portfolio %',
        accessorKey: 'portfolioPct',
        cell: ({ getValue }) => `${fmtNumber(getValue<number>(), 2)}%`
      },
      {
        header: 'CMP',
        accessorKey: 'cmp',
        cell: ({ getValue }) => fmtCurrency(getValue<number | null>() ?? null)
      },
      {
        header: 'Present Value',
        accessorKey: 'presentValue',
        cell: ({ getValue }) => fmtCurrency(getValue<number | null>() ?? null)
      },
      {
        header: 'Gain/Loss',
        accessorKey: 'gainLoss',
        cell: ({ getValue }) => {
          const v = getValue<number | null>();
          const color = v && v !== 0 ? (v > 0 ? '#16a34a' : '#dc2626') : '#666';
          return <span style={{ color, fontWeight: '500' }}>{fmtCurrency(v ?? null)}</span>;
        }
      },
      {
        header: 'Gain/Loss %',
        id: 'gainLossPct',
        cell: ({ row }) => {
          const gainLoss = row.original.gainLoss;
          const investment = row.original.investment;
          if (!gainLoss || !investment) return <span style={{ color: '#666' }}>—</span>;
          const percentGainLoss = (gainLoss / investment) * 100;
          const color = percentGainLoss > 0 ? '#16a34a' : percentGainLoss < 0 ? '#dc2626' : '#666';
          return (
            <span style={{ color, fontWeight: '500' }}>
              {percentGainLoss > 0 ? '+' : ''}{fmtNumber(percentGainLoss, 2)}%
            </span>
          );
        }
      },
      {
        header: 'Details',
        id: 'details',
        cell: ({ row }) => {
          const symbol = row.original.symbol;
          const exchange = row.original.exchange;

          const googleFinanceUrl = `https://www.google.com/finance/quote/${symbol}:${exchange}`;

          const screenerUrl = (exchange === 'NSE' || exchange === 'BSE')
            ? `https://www.screener.in/company/${symbol}/consolidated/`
            : null;

          return (
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <a
                href={googleFinanceUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  padding: '4px 8px',
                  background: '#4285f4',
                  color: 'white',
                  borderRadius: '3px',
                  fontSize: '11px',
                  textDecoration: 'none',
                  whiteSpace: 'nowrap'
                }}
              >
                Google
              </a>
              {screenerUrl && (
                <a
                  href={screenerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    padding: '4px 8px',
                    background: '#059669',
                    color: 'white',
                    borderRadius: '3px',
                    fontSize: '11px',
                    textDecoration: 'none',
                    whiteSpace: 'nowrap'
                  }}
                >
                  Screener
                </a>
              )}
            </div>
          );
        }
      },
      ...(onDelete ? [{
        header: '',
        id: 'actions',
        cell: ({ row }: any) => (
          <button
            onClick={() => row.original.id && onDelete(row.original.id)}
            style={{ color: 'red', border: 'none', background: 'none', cursor: 'pointer', textDecoration: 'underline', fontSize: '12px' }}
          >
            Delete
          </button>
        )
      }] : [])
    ],
    [onDelete]
  );

  const table = useReactTable({ data, columns, getCoreRowModel: getCoreRowModel() });

    // console.log("react tabe dataaaa", table);

  return (
    <div style={{ overflowX: 'auto', border: '1px solid #ddd', background: 'white' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead style={{ background: '#f5f5f5' }}>
          {table.getHeaderGroups().map(headerGroup => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map(header => (
                <th key={header.id} style={{ padding: '12px 8px', textAlign: 'left', borderBottom: '2px solid #ddd', fontSize: '13px', fontWeight: '600' }}>
                  {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map(row => (
            <tr key={row.id} style={{ borderBottom: '1px solid #eee' }}>
              {row.getVisibleCells().map(cell => (
                <td key={cell.id} style={{ padding: '12px 8px', fontSize: '14px' }}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
