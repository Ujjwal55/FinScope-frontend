import type { HoldingComputed } from '../types';
import { fmtCurrency } from '../utils/utils';

export default function SectorSummary({ data }: { data: HoldingComputed[] }) {
   const bySector: Record<string, { investment: number; presentValue: number; gainLoss: number }> = {};

  for (const holding of data) {
    const sectorName = holding.sector || "Other";

    if (!bySector[sectorName]) {
      bySector[sectorName] = {
        investment: 0,
        presentValue: 0,
        gainLoss: 0,
      };
    }

    bySector[sectorName].investment += holding.investment;
    bySector[sectorName].presentValue += holding.presentValue ?? 0;
    bySector[sectorName].gainLoss += holding.gainLoss ?? 0;
  }

  const sectors = Object.entries(bySector).map(([sector, values]) => {
    return {
      sector,
      ...values,
    };
  });

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px', marginBottom: '20px' }}>
      {sectors.map(sector => (
        <div key={sector.sector} style={{ border: '1px solid #ddd', padding: '12px', background: 'white' }}>
          <div style={{ fontWeight: '600', marginBottom: '8px', fontSize: '15px' }}>{sector.sector}</div>
          <div style={{ fontSize: '13px', marginBottom: '4px' }}>
            <span style={{ color: '#666' }}>Investment: </span>
            <span>{fmtCurrency(sector.investment)}</span>
          </div>
          <div style={{ fontSize: '13px', marginBottom: '4px' }}>
            <span style={{ color: '#666' }}>Present Value: </span>
            <span>{fmtCurrency(sector.presentValue)}</span>
          </div>
          <div style={{ fontSize: '13px' }}>
            <span style={{ color: '#666' }}>Gain/Loss: </span>
            <span style={{ color: sector.gainLoss > 0 ? '#16a34a' : sector.gainLoss < 0 ? '#dc2626' : '#666', fontWeight: '600' }}>
              {sector.gainLoss > 0 ? '+' : ''}{fmtCurrency(sector.gainLoss)}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

