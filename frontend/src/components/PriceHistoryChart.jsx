import { useMemo, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { formatDate, formatINR } from '../utils/formatters';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const PALETTE = [
  '#2563eb',
  '#7c3aed',
  '#059669',
  '#d97706',
  '#e11d48',
  '#0891b2',
];

export default function PriceHistoryChart({ priceHistory = [] }) {
  const [selectedSellerId, setSelectedSellerId] = useState('all');

  const sellersInHistory = useMemo(() => {
    const map = new Map();
    for (const entry of priceHistory) {
      const id = entry.sellerId?._id || String(entry.sellerOfferId);
      const label =
        entry.sellerId?.storeName || entry.sellerId?.name || 'Verified Seller';
      if (!map.has(id)) {
        map.set(id, label);
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [priceHistory]);

  const chartData = useMemo(() => {
    if (!priceHistory.length) return null;

    const filtered =
      selectedSellerId === 'all'
        ? priceHistory
        : priceHistory.filter(
            (e) => (e.sellerId?._id || String(e.sellerOfferId)) === selectedSellerId
          );

    // Collect sorted unique date labels
    const dateKeys = Array.from(
      new Set(filtered.map((e) => new Date(e.recordedAt).toISOString().slice(0, 10)))
    ).sort();

    const labels = dateKeys.map((k) => formatDate(k));

    // Group entries by seller
    const bySeller = new Map();
    for (const entry of filtered) {
      const sId = entry.sellerId?._id || String(entry.sellerOfferId);
      const sName =
        entry.sellerId?.storeName || entry.sellerId?.name || 'Verified Seller';
      if (!bySeller.has(sId)) {
        bySeller.set(sId, { name: sName, byDate: new Map() });
      }
      const dKey = new Date(entry.recordedAt).toISOString().slice(0, 10);
      // Keep the latest recorded price for that seller on that date
      bySeller.get(sId).byDate.set(dKey, entry.price);
    }

    const datasets = Array.from(bySeller.values()).map((sellerGroup, idx) => {
      const color = PALETTE[idx % PALETTE.length];
      let lastKnown = null;
      const points = dateKeys.map((dk) => {
        if (sellerGroup.byDate.has(dk)) {
          lastKnown = sellerGroup.byDate.get(dk);
        }
        return lastKnown;
      });

      return {
        label: sellerGroup.name,
        data: points,
        borderColor: color,
        backgroundColor: `${color}18`,
        tension: 0.32,
        fill: bySeller.size === 1,
        pointRadius: 5,
        pointHoverRadius: 7,
        borderWidth: 2.5,
      };
    });

    return { labels, datasets };
  }, [priceHistory, selectedSellerId]);

  if (!priceHistory.length) {
    return (
      <div className="alert alert-info" style={{ marginBottom: 0 }}>
        No price history recorded yet. Changes appear here whenever sellers update their price.
      </div>
    );
  }

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 16,
        }}
      >
        <div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Price History Over Time</h3>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
            Tracks every seller price update automatically
          </p>
        </div>

        <select
          className="form-control"
          style={{ width: 'auto', minWidth: 200 }}
          value={selectedSellerId}
          onChange={(e) => setSelectedSellerId(e.target.value)}
        >
          <option value="all">All Sellers ({sellersInHistory.length})</option>
          {sellersInHistory.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      <div style={{ height: 320 }}>
        <Line
          data={chartData}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
              legend: { position: 'top' },
              tooltip: {
                callbacks: {
                  label: (ctx) => `${ctx.dataset.label}: ${formatINR(ctx.parsed.y)}`,
                },
              },
            },
            scales: {
              y: {
                ticks: {
                  callback: (val) => formatINR(val),
                },
                grid: { color: '#f1f5f9' },
              },
              x: {
                grid: { display: false },
              },
            },
          }}
        />
      </div>
    </div>
  );
}
