import React, { useState } from 'react';
import { Receipt, Search, X } from 'lucide-react';
import { OrderType, PaymentMethod, Transaction } from '../types/pos';
import { formatDateTime, formatRupiah } from '../utils/format';

interface TransactionHistoryProps {
  transactions: Transaction[];
  onViewReceipt: (trx: Transaction) => void;
  onGoToPos: () => void;
}

export const TransactionHistory: React.FC<TransactionHistoryProps> = ({
  transactions,
  onViewReceipt,
  onGoToPos,
}) => {
  const [search, setSearch] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<PaymentMethod | 'Semua'>(
    'Semua'
  );
  const [orderFilter, setOrderFilter] = useState<OrderType | 'Semua'>('Semua');

  const filtered = transactions.filter((trx) => {
    const matchesPayment =
      paymentFilter === 'Semua' || trx.paymentMethod === paymentFilter;
    const matchesOrder =
      orderFilter === 'Semua' || trx.orderType === orderFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      q.length === 0 ||
      trx.id.toLowerCase().includes(q) ||
      (trx.tableNumber && trx.tableNumber.toLowerCase().includes(q)) ||
      trx.items.some((item) => item.menuItem.name.toLowerCase().includes(q));
    return matchesPayment && matchesOrder && matchesSearch;
  });

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#24160F] text-balance">
            Riwayat Transaksi
          </h1>
          <p className="text-sm text-[#6B564B] mt-1 tabular-nums">
            Menampilkan {filtered.length} dari {transactions.length} transaksi
            tersimpan.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="w-4 h-4 text-[#6B564B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari no. struk atau menu..."
            aria-label="Cari transaksi"
            className="w-full pl-10 pr-9 py-2.5 text-sm bg-white border border-[#2C1A12]/15 rounded-xl text-[#24160F] placeholder:text-[#8E7A6E] focus:outline-none focus:border-[#B86B2B] focus:ring-2 focus:ring-[#B86B2B]/20"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Hapus pencarian transaksi"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#6B564B] hover:text-[#24160F]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {(['Semua', 'Tunai', 'QRIS', 'E-Wallet'] as const).map((method) => {
            const active = paymentFilter === method;
            return (
              <button
                key={method}
                type="button"
                onClick={() => setPaymentFilter(method)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#2C1A12] text-[#FAF6F0]'
                    : 'bg-[#F2EAE0] text-[#574337] hover:bg-[#E7DDD0]'
                }`}
              >
                {method === 'Semua' ? 'Semua Metode' : method}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {(['Semua', 'Dine-in', 'Takeaway', 'Pickup'] as const).map((type) => {
            const active = orderFilter === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => setOrderFilter(type)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#B86B2B] text-white'
                    : 'bg-white border border-[#2C1A12]/15 text-[#574337] hover:border-[#B86B2B]'
                }`}
              >
                {type === 'Semua' ? 'Semua Tipe' : type}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#2C1A12]/10 rounded-xl p-10 text-center flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-[#F2EAE0] flex items-center justify-center text-[#8C5221]">
            <Receipt className="w-5 h-5" />
          </div>
          <div>
            <p className="text-base font-semibold text-[#24160F]">
              Belum ada transaksi yang cocok
            </p>
            <p className="text-sm text-[#6B564B] mt-1">
              Ubah filter pencarian atau buat pesanan baru di halaman Kasir.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToPos}
            className="mt-1 px-4 py-2 text-sm font-semibold rounded-lg bg-[#2C1A12] text-[#FAF6F0] hover:bg-[#3E271C] transition-colors whitespace-nowrap"
          >
            Buka Kasir &amp; Menu
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block bg-white border border-[#2C1A12]/10 rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#2C1A12]/10 bg-[#FAF6F0]/70 text-xs font-semibold text-[#574337]">
                  <th className="py-3.5 px-4">No. Transaksi</th>
                  <th className="py-3.5 px-4">Waktu</th>
                  <th className="py-3.5 px-4">Tipe</th>
                  <th className="py-3.5 px-4">Rincian Menu</th>
                  <th className="py-3.5 px-4">Pembayaran</th>
                  <th className="py-3.5 px-4 text-right">Total</th>
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2C1A12]/10 text-sm">
                {filtered.map((trx) => {
                  const totalQty = trx.items.reduce(
                    (s, i) => s + i.quantity,
                    0
                  );
                  const summaryText = trx.items
                    .map((i) => `${i.quantity}x ${i.menuItem.name}`)
                    .join(', ');

                  return (
                    <tr
                      key={trx.id}
                      className="hover:bg-[#FAF6F0]/60 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#24160F] whitespace-nowrap">
                        {trx.id}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#6B564B] whitespace-nowrap tabular-nums">
                        {formatDateTime(trx.createdAt)}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#24160F] whitespace-nowrap">
                        {trx.orderType}
                        {trx.orderType === 'Dine-in' && trx.tableNumber
                          ? ` · Meja ${trx.tableNumber}`
                          : ''}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#574337] max-w-xs">
                        <span className="font-medium text-[#24160F] tabular-nums">
                          {totalQty} item
                        </span>{' '}
                        · <span className="line-clamp-1 inline">{summaryText}</span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#24160F] whitespace-nowrap">
                        {trx.paymentMethod}
                        {trx.eWalletProvider
                          ? ` · ${trx.eWalletProvider}`
                          : ''}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-sm font-semibold tabular-nums text-[#24160F] whitespace-nowrap">
                        {formatRupiah(trx.totalAmount)}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onViewReceipt(trx)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#2C1A12]/15 bg-[#FAF6F0] text-[#24160F] hover:bg-[#2C1A12] hover:text-[#FAF6F0] transition-colors whitespace-nowrap"
                        >
                          <Receipt className="w-3.5 h-3.5" />
                          <span>Lihat Struk</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden flex flex-col gap-3">
            {filtered.map((trx) => {
              const totalQty = trx.items.reduce((s, i) => s + i.quantity, 0);
              return (
                <div
                  key={trx.id}
                  className="bg-white border border-[#2C1A12]/10 rounded-xl p-4 flex flex-col gap-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs font-semibold text-[#24160F]">
                        {trx.id}
                      </p>
                      <p className="text-xs text-[#6B564B] mt-0.5 tabular-nums">
                        {formatDateTime(trx.createdAt)} · {trx.orderType}
                        {trx.orderType === 'Dine-in' && trx.tableNumber
                          ? ` Meja ${trx.tableNumber}`
                          : ''}
                      </p>
                    </div>
                    <span className="font-mono text-sm font-bold tabular-nums text-[#24160F]">
                      {formatRupiah(trx.totalAmount)}
                    </span>
                  </div>

                  <p className="text-xs text-[#574337]">
                    {totalQty} item:{' '}
                    {trx.items
                      .map((i) => `${i.quantity}x ${i.menuItem.name}`)
                      .join(', ')}
                  </p>

                  <div className="pt-2 border-t border-[#2C1A12]/10 flex items-center justify-between gap-2">
                    <span className="text-xs text-[#6B564B]">
                      {trx.paymentMethod}
                      {trx.eWalletProvider ? ` (${trx.eWalletProvider})` : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => onViewReceipt(trx)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#FAF6F0] border border-[#2C1A12]/15 text-[#24160F]"
                    >
                      <Receipt className="w-3.5 h-3.5" />
                      <span>Lihat Struk</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
};
