import { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import StatCard from '../components/StatCard';
import { useAppData } from '../data/AppDataContext';
import { useLanguage } from '../i18n';

function getLocalDateKey(value: unknown): string | null {
  if (!value) return null;
  const raw = String(value).trim();
  if (!raw) return null;

  if (raw.length <= 8 && raw.includes(':') && !raw.includes('-') && !raw.includes('/')) {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }

  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return null;

  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatShortDate(dateKey: string) {
  const [, month, day] = dateKey.split('-');
  return `${day}/${month}`;
}

export default function Dashboard() {
  const { t } = useLanguage();
  const { data } = useAppData();

  const formatNiceDateTime = (rawTime?: string) => {
    if (!rawTime) return '—';
    try {
      if (rawTime.includes('T')) {
        const d = new Date(rawTime);
        if (!isNaN(d.getTime())) {
          const day = String(d.getDate()).padStart(2, '0');
          const month = String(d.getMonth() + 1).padStart(2, '0');
          const year = d.getFullYear();
          const hour = String(d.getHours()).padStart(2, '0');
          const minute = String(d.getMinutes()).padStart(2, '0');
          return `${day}/${month}/${year} ${hour}:${minute}`;
        }
      }
      if (rawTime.length <= 8 && rawTime.includes(':')) {
        const today = new Date().toLocaleDateString('id-ID', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
        });
        return `${today} ${rawTime}`;
      }
    } catch {
      // fallback jika gagal parse
    }
    return rawTime;
  };

  const dailyMovement = useMemo(() => {
    const grouped = new Map<string, { day: string; in: number; out: number }>();

    for (const tx of data.transactions) {
      const rawDate =
        tx.createdAt ??
        (tx as unknown as Record<string, unknown>).created_at ??
        tx.time;
      const key = getLocalDateKey(rawDate);
      if (!key) continue;

      const current = grouped.get(key) ?? { day: formatShortDate(key), in: 0, out: 0 };
      const qty = Math.abs(Number(tx.quantity ?? 0));
      if (tx.type === 'in') current.in += qty;
      if (tx.type === 'out') current.out += qty;
      grouped.set(key, current);
    }

    return Array.from(grouped.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-7)
      .map(([, value]) => value);
  }, [data.transactions]);

  const todayKey = getLocalDateKey(new Date());
  const todayTransactions = data.transactions.filter((transaction) => {
    const rawDate =
      transaction.createdAt ??
      (transaction as unknown as Record<string, unknown>).created_at ??
      transaction.time;
    return getLocalDateKey(rawDate) === todayKey;
  });

  const stockInToday = todayTransactions
    .filter((transaction) => transaction.type === 'in')
    .reduce((sum, transaction) => sum + Math.abs(Number(transaction.quantity ?? 0)), 0);

  const stockOutToday = todayTransactions
    .filter((transaction) => transaction.type === 'out')
    .reduce((sum, transaction) => sum + Math.abs(Number(transaction.quantity ?? 0)), 0);

  const lowStockProducts = data.products.filter(
    (product) => product.status === 'low' || product.status === 'out'
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard icon="📦" label={t('Products')} value={String(data.products.length)} trend={t('In inventory')} trendUp />
        <StatCard icon="↑" label={t('Stock In')} value={`+${stockInToday}`} trend={t('Today')} trendUp accent="rgba(106,168,79,0.12)" />
        <StatCard icon="↓" label={t('Stock Out')} value={`-${stockOutToday}`} trend={t('Today')} accent="rgba(217,83,79,0.08)" />
        <StatCard icon="⚠" label={t('Low Stock')} value={String(data.products.filter((product) => product.status === 'low').length)} trend={t('Needs restocking')} accent="rgba(233,180,76,0.12)" />
        <StatCard icon="🔴" label={t('Out of Stock')} value={String(data.products.filter((product) => product.status === 'out').length)} trend={t('Unavailable')} accent="rgba(217,83,79,0.08)" />
      </div>

      {/* Stock Movement Chart (per hari) */}
      <div
        className="rounded-2xl p-5"
        style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-semibold text-base" style={{ color: 'var(--foreground)' }}>
            {t('Recent Stock Movement')}
          </h2>
          <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
            {t('Per day')}
          </span>
        </div>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={dailyMovement}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="day" stroke="var(--muted-foreground)" tick={{ fontSize: 11 }} />
            <YAxis allowDecimals={false} stroke="var(--muted-foreground)" tick={{ fontSize: 11 }} />
            <Tooltip
              contentStyle={{
                background: 'var(--card)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                color: 'var(--foreground)',
                fontSize: '12px',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '12px', color: 'var(--muted-foreground)' }} />
            <Bar dataKey="in" fill="var(--primary)" radius={[4, 4, 0, 0]} name={t('Stock In')} />
            <Bar dataKey="out" fill="#D9534F" radius={[4, 4, 0, 0]} name={t('Stock Out')} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Transactions + Low stock */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div
          className="lg:col-span-2 rounded-2xl p-5"
          style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
        >
          <h2 className="font-display font-semibold text-base mb-4" style={{ color: 'var(--foreground)' }}>
            {t('Recent Transactions')}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm font-body">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  {['Waktu', 'Product', 'Type', 'Qty', 'User'].map((h) => (
                    <th key={h} className="text-left pb-2 pr-3 text-xs font-semibold" style={{ color: 'var(--muted-foreground)' }}>
                      {t(h)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.transactions.slice(0, 5).map((tx) => (
                  <tr key={tx.id} className="transition-colors" style={{ borderBottom: '1px solid var(--border)' }}>
                    <td className="py-2.5 pr-3 text-xs font-mono whitespace-nowrap" style={{ color: 'var(--muted-foreground)' }}>
                      {formatNiceDateTime(tx.createdAt || tx.time)}
                    </td>
                    <td className="py-2.5 pr-3 text-xs font-medium" style={{ color: 'var(--foreground)' }}>{tx.product}</td>
                    <td className="py-2.5 pr-3">
                      <span
                        className="text-xs px-2 py-0.5 rounded-full font-semibold"
                        style={tx.type === 'in'
                          ? { background: 'rgba(106,168,79,0.12)', color: 'var(--success)' }
                          : { background: 'rgba(217,83,79,0.12)', color: 'var(--danger)' }}
                      >
                        {tx.type === 'in' ? 'IN' : 'OUT'}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 text-xs font-semibold" style={{ color: tx.type === 'in' ? 'var(--success)' : 'var(--danger)' }}>
                      {tx.type === 'in' ? '+' : '-'}{tx.quantity}
                    </td>
                    <td className="py-2.5 text-xs" style={{ color: 'var(--muted-foreground)' }}>{tx.user}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div
          className="rounded-2xl p-5"
          style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
        >
          <h2 className="font-display font-semibold text-base mb-4" style={{ color: 'var(--foreground)' }}>
            Low Stock Alerts
          </h2>
          <div className="flex flex-col gap-2">
            {lowStockProducts.map((item) => (
              <div
                key={item.name}
                className="flex items-center gap-3 px-3 py-3 rounded-xl"
                style={{ background: 'var(--muted)' }}
              >
                <div
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ background: item.currentStock === 0 ? 'var(--danger)' : 'var(--warning)' }}
                />
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold font-body truncate" style={{ color: 'var(--foreground)' }}>
                    {item.name}
                  </div>
                  <div className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
                    {item.currentStock === 0 ? 'Out of stock' : `${item.currentStock} ${item.unit} remaining`}
                  </div>
                </div>
                <span
                  className="text-xs px-2 py-0.5 rounded-full font-semibold shrink-0"
                  style={item.currentStock === 0
                    ? { background: 'rgba(217,83,79,0.12)', color: 'var(--danger)' }
                    : { background: 'rgba(233,180,76,0.12)', color: 'var(--warning)' }}
                >
                  {item.currentStock === 0 ? 'Empty' : 'Low'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
