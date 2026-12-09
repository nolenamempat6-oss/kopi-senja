import React, { useState } from 'react';
import { RotateCcw, TrendingUp } from 'lucide-react';
import { OrderType, PaymentMethod, Transaction } from '../types/pos';
import { formatRupiah, isSameDay } from '../utils/format';

interface DailySummaryProps {
  transactions: Transaction[];
  onResetTransactions: () => void;
  onGoToPos: () => void;
}

export const DailySummary: React.FC<DailySummaryProps> = ({
  transactions,
  onResetTransactions,
  onGoToPos,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const todayTransactions = transactions.filter((trx) =>
    isSameDay(trx.createdAt)
  );

  const totalRevenue = todayTransactions.reduce(
    (sum, trx) => sum + trx.totalAmount,
    0
  );
  const totalOrders = todayTransactions.length;

  let totalCups = 0;
  let totalItems = 0;
  const menuAgg = new Map<
    string,
    { name: string; category: string; qty: number; revenue: number }
  >();

  for (const trx of todayTransactions) {
    for (const item of trx.items) {
      totalItems += item.quantity;
      if (item.menuItem.kind !== 'pastry') {
        totalCups += item.quantity;
      }
      const prev = menuAgg.get(item.menuItem.id);
      const lineRev = item.unitPrice * item.quantity;
      if (prev) {
        prev.qty += item.quantity;
        prev.revenue += lineRev;
      } else {
        menuAgg.set(item.menuItem.id, {
          name: item.menuItem.name,
          category: item.menuItem.category,
          qty: item.quantity,
          revenue: lineRev,
        });
      }
    }
  }

  const avgOrder = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  const topMenus = Array.from(menuAgg.values())
    .sort((a, b) => b.qty - a.qty || b.revenue - a.revenue)
    .slice(0, 6);

  const maxQty = topMenus.length > 0 ? topMenus[0].qty : 1;

  const paymentBreakdown: { method: PaymentMethod; count: number; total: number }[] =
    (['Tunai', 'QRIS', 'E-Wallet'] as PaymentMethod[]).map((method) => {
      const matched = todayTransactions.filter(
        (t) => t.paymentMethod === method
      );
      return {
        method,
        count: matched.length,
        total: matched.reduce((s, t) => s + t.totalAmount, 0),
      };
    });

  const orderTypeBreakdown: { type: OrderType; count: number }[] = (
    ['Dine-in', 'Takeaway', 'Pickup'] as OrderType[]
  ).map((type) => ({
    type,
    count: todayTransactions.filter((t) => t.orderType === type).length,
  }));

  const todayFormatted = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#24160F] text-balance">
            Ringkasan Penjualan Harian
          </h1>
          <p className="text-sm text-[#6B564B] mt-1">{todayFormatted}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {confirmReset ? (
            <>
              <button
                type="button"
                onClick={() => {
                  onResetTransactions();
                  setConfirmReset(false);
                }}
                className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#B91C1C] text-white hover:bg-[#991B1B] transition-colors whitespace-nowrap"
              >
                Konfirmasi Kosongkan
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-white border border-[#2C1A12]/15 text-[#24160F] hover:bg-[#FAF6F0] transition-colors whitespace-nowrap"
              >
                Batal
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-white border border-[#2C1A12]/15 text-[#574337] hover:text-[#24160F] hover:border-[#2C1A12]/30 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Shift Hari Ini</span>
            </button>
          )}
        </div>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#2C1A12]/10 rounded-xl p-5 flex flex-col gap-1">
          <span className="text-xs font-medium text-[#6B564B]">
            Total Omzet Hari Ini
          </span>
          <span className="text-2xl font-bold font-mono tabular-nums text-[#24160F] mt-1">
            {formatRupiah(totalRevenue)}
          </span>
          <span className="text-xs text-[#7D6658] mt-1">
            Termasuk PB1 10%
          </span>
        </div>

        <div className="bg-white border border-[#2C1A12]/10 rounded-xl p-5 flex flex-col gap-1">
          <span className="text-xs font-medium text-[#6B564B]">
            Gelas Kopi &amp; Minuman Terjual
          </span>
          <span className="text-2xl font-bold font-mono tabular-nums text-[#24160F] mt-1">
            {totalCups} Gelas
          </span>
          <span className="text-xs text-[#7D6658] mt-1 tabular-nums">
            Total seluruh item: {totalItems} porsi
          </span>
        </div>

        <div className="bg-white border border-[#2C1A12]/10 rounded-xl p-5 flex flex-col gap-1">
          <span className="text-xs font-medium text-[#6B564B]">
            Transaksi Selesai
          </span>
          <span className="text-2xl font-bold font-mono tabular-nums text-[#24160F] mt-1">
            {totalOrders} Order
          </span>
          <span className="text-xs text-[#7D6658] mt-1">
            Status lunas hari ini
          </span>
        </div>

        <div className="bg-white border border-[#2C1A12]/10 rounded-xl p-5 flex flex-col gap-1">
          <span className="text-xs font-medium text-[#6B564B]">
            Rata-rata Nilai Order
          </span>
          <span className="text-2xl font-bold font-mono tabular-nums text-[#24160F] mt-1">
            {formatRupiah(avgOrder)}
          </span>
          <span className="text-xs text-[#7D6658] mt-1">
            Per transaksi kasir
          </span>
        </div>
      </div>

      {/* Detailed Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Best Selling Menu */}
        <div className="lg:col-span-2 bg-white border border-[#2C1A12]/10 rounded-xl p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-[#24160F]">
                Menu Terlaris Hari Ini
              </h2>
              <p className="text-xs text-[#6B564B]">
                Peringkat berdasarkan jumlah porsi atau gelas terjual
              </p>
            </div>
            <TrendingUp className="w-5 h-5 text-[#B86B2B]" aria-hidden="true" />
          </div>

          {topMenus.length === 0 ? (
            <div className="py-10 text-center flex flex-col items-center gap-3">
              <p className="text-sm text-[#6B564B]">
                Belum ada penjualan tercatat untuk hari ini.
              </p>
              <button
                type="button"
                onClick={onGoToPos}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#2C1A12] text-[#FAF6F0] hover:bg-[#3E271C] transition-colors"
              >
                Mulai Transaksi Pertama
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#2C1A12]/10">
              {topMenus.map((item, idx) => {
                const pct = Math.round((item.qty / maxQty) * 100);
                return (
                  <li key={item.name} className="py-3.5 first:pt-1 last:pb-1">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#24160F] truncate">
                          0{idx + 1}. {item.name}
                        </p>
                        <p className="text-xs text-[#7D6658]">{item.category}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-mono font-bold tabular-nums text-[#24160F]">
                          {item.qty} terjual
                        </p>
                        <p className="text-xs font-mono tabular-nums text-[#6B564B]">
                          {formatRupiah(item.revenue)}
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 h-2 w-full rounded-full bg-[#FAF6F0] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#B86B2B] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Payment & Order Type Breakdown */}
        <div className="bg-white border border-[#2C1A12]/10 rounded-xl p-5 flex flex-col gap-6">
          <div>
            <h2 className="font-display text-lg font-bold text-[#24160F]">
              Metode Pembayaran
            </h2>
            <p className="text-xs text-[#6B564B] mb-3">
              Rekap pemasukan berdasarkan kanal bayar
            </p>
            <div className="space-y-3">
              {paymentBreakdown.map((row) => {
                const share =
                  totalRevenue > 0
                    ? Math.round((row.total / totalRevenue) * 100)
                    : 0;
                return (
                  <div
                    key={row.method}
                    className="pb-3 border-b border-[#2C1A12]/10 last:border-b-0 last:pb-0"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#24160F]">
                        {row.method}
                      </span>
                      <span className="font-mono tabular-nums font-semibold text-[#24160F]">
                        {formatRupiah(row.total)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[#7D6658] mt-1 tabular-nums">
                      <span>{row.count} transaksi</span>
                      <span>{share}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-[#2C1A12]/10">
            <h3 className="text-sm font-semibold text-[#24160F] mb-3">
              Tipe Layanan
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {orderTypeBreakdown.map((row) => (
                <div
                  key={row.type}
                  className="p-3 rounded-xl bg-[#FAF6F0] border border-[#2C1A12]/8 text-center"
                >
                  <p className="text-lg font-mono font-bold tabular-nums text-[#24160F]">
                    {row.count}
                  </p>
                  <p className="text-[11px] text-[#6B564B] mt-0.5">
                    {row.type}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
