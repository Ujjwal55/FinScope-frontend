import { HoldingComputed } from "../types";

export const exportToCSV = (computed: HoldingComputed[], totals: any) => {
  alert("Your export will be downloaded! Please check in some time")
    if (computed.length === 0) {
      alert('No data to export');
      return;
    }

    const headers = [
      'Stock Name',
      'Symbol',
      'Exchange',
      'Sector',
      'Purchase Price',
      'Quantity',
      'Investment',
      'Portfolio %',
      'CMP',
      'Present Value',
      'Gain/Loss',
      'Gain/Loss %',
      'Google Finance',
      'Screener.in'
    ];

    const rows = computed.map(h => {
      const gainLossPct = h.gainLoss && h.investment ? ((h.gainLoss / h.investment) * 100).toFixed(2) : '';
      const googleUrl = `https://www.google.com/finance/quote/${h.symbol}:${h.exchange}`;
      const screenerUrl = (h.exchange === 'NSE' || h.exchange === 'BSE')
        ? `https://www.screener.in/company/${h.symbol}/consolidated/`
        : '';

      return [
        h.name,
        h.symbol,
        h.exchange,
        h.sector,
        h.purchasePrice.toFixed(2),
        h.quantity.toString(),
        h.investment.toFixed(2),
        h.portfolioPct?.toFixed(2) || '',
        h.cmp?.toFixed(2) || '',
        h.presentValue?.toFixed(2) || '',
        h.gainLoss?.toFixed(2) || '',
        gainLossPct,
        googleUrl,
        screenerUrl
      ].map(field => `"${field}"`).join(',');
    });

    const totalGainLossPct = totals.investment ? ((totals.gainLoss / totals.investment) * 100).toFixed(2) : '';
    const totalsRow = [
      'TOTAL',
      '',
      '',
      '',
      '',
      '',
      totals.investment.toFixed(2),
      '100.00',
      '',
      totals.presentValue.toFixed(2),
      totals.gainLoss.toFixed(2),
      totalGainLossPct,
      '',
      ''
    ].map(field => `"${field}"`).join(',');

    const csvContent = [headers.join(','), ...rows, totalsRow].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `portfolio_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };