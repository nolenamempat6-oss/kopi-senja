import React, { useState } from 'react';
import {
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { CartItem, OrderType, PromoCode } from '../types/pos';
import { formatRupiah } from '../utils/format';

interface CartPanelProps {
  items: CartItem[];
  orderType: OrderType;
  onOrderTypeChange: (type: OrderType) => void;
  tableNumber: string;
  onTableNumberChange: (val: string) => void;
  orderNote: string;
  onOrderNoteChange: (val: string) => void;
  appliedPromo: PromoCode | null;
  promoError: string;
  onApplyPromo: (code: string) => void;
  onRemovePromo: () => void;
  onUpdateQuantity: (cartId: string, delta: number) => void;
  onRemoveItem: (cartId: string) => void;
  onClearCart: () => void;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  onProceedToPayment: () => void;
  onCloseMobile?: () => void;
}

const QUICK_TABLES = ['01', '02', '03', '04', '05', '06'];

export const CartPanel: React.FC<CartPanelProps> = ({
  items,
  orderType,
  onOrderTypeChange,
  tableNumber,
  onTableNumberChange,
  orderNote,
  onOrderNoteChange,
  appliedPromo,
  promoError,
  onApplyPromo,
  onRemovePromo,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  subtotal,
  discountAmount,
  taxAmount,
  totalAmount,
  onProceedToPayment,
  onCloseMobile,
}) => {
  const [promoInput, setPromoInput] = useState('');
  const [tableWarning, setTableWarning] = useState(false);

  const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    onApplyPromo(promoInput.trim().toUpperCase());
  };

  const handleCheckoutClick = () => {
    if (orderType === 'Dine-in' && !tableNumber.trim()) {
      setTableWarning(true);
      return;
    }
    setTableWarning(false);
    onProceedToPayment();
  };

  return (
    <div className="flex flex-col h-full bg-white border-l border-[#2C1A12]/10">
      {/* Cart Header */}
      <div className="px-5 py-4 border-b border-[#2C1A12]/10 flex items-center justify-between gap-3 shrink-0">
        <div>
          <h2 className="font-display text-lg font-bold text-[#24160F]">
            Pesanan Aktif
          </h2>
          <p className="text-xs text-[#6B564B] tabular-nums">
            {totalQty > 0 ? `${totalQty} item di keranjang` : 'Belum ada item dipilih'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {items.length > 0 && (
            <button
              type="button"
              onClick={onClearCart}
              className="text-xs font-medium text-[#7D6658] hover:text-[#B91C1C] px-2.5 py-1.5 rounded-lg hover:bg-[#FEF2F2] transition-colors whitespace-nowrap"
            >
              Kosongkan
            </button>
          )}
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Tutup keranjang"
              className="p-2 rounded-lg text-[#6B564B] hover:text-[#24160F] hover:bg-[#FAF6F0] lg:hidden"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Order Type Selector */}
      <div className="px-5 py-3.5 bg-[#FAF6F0]/70 border-b border-[#2C1A12]/10 shrink-0 flex flex-col gap-3">
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#EFE6DA] rounded-xl">
          {(['Dine-in', 'Takeaway', 'Pickup'] as OrderType[]).map((type) => {
            const active = orderType === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => {
                  onOrderTypeChange(type);
                  if (type !== 'Dine-in') setTableWarning(false);
                }}
                className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#2C1A12] text-[#FAF6F0] shadow-xs'
                    : 'text-[#574337] hover:text-[#24160F]'
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>

        {orderType === 'Dine-in' && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <label
                htmlFor="table-number-input"
                className="text-xs font-semibold text-[#24160F] whitespace-nowrap"
              >
                No. Meja
              </label>
              <input
                id="table-number-input"
                type="text"
                value={tableNumber}
                onChange={(e) => {
                  onTableNumberChange(e.target.value);
                  if (e.target.value.trim()) setTableWarning(false);
                }}
                placeholder="Misal: 04"
                className={`flex-1 px-3 py-1.5 text-xs bg-white border rounded-lg text-[#24160F] placeholder:text-[#8E7A6E] focus:outline-none focus:ring-2 ${
                  tableWarning
                    ? 'border-[#B91C1C] focus:ring-[#B91C1C]/20'
                    : 'border-[#2C1A12]/15 focus:border-[#B86B2B] focus:ring-[#B86B2B]/20'
                }`}
              />
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {QUICK_TABLES.map((tbl) => (
                <button
                  key={tbl}
                  type="button"
                  onClick={() => {
                    onTableNumberChange(tbl);
                    setTableWarning(false);
                  }}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-mono tabular-nums border transition-colors shrink-0 ${
                    tableNumber === tbl
                      ? 'bg-[#B86B2B] text-white border-[#B86B2B]'
                      : 'bg-white text-[#574337] border-[#2C1A12]/15 hover:border-[#B86B2B]'
                  }`}
                >
                  Meja {tbl}
                </button>
              ))}
            </div>
            {tableWarning && (
              <p className="text-xs text-[#B91C1C] font-medium">
                Masukkan nomor meja terlebih dahulu untuk pesanan Dine-in.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Cart Items List */}
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {items.length === 0 ? (
          <div className="h-full min-h-[200px] flex flex-col items-center justify-center text-center gap-3 py-8">
            <div className="w-12 h-12 rounded-full bg-[#FAF6F0] border border-[#2C1A12]/10 flex items-center justify-center text-[#8C5221]">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#24160F]">
                Keranjang masih kosong
              </p>
              <p className="text-xs text-[#6B564B] mt-1 max-w-[230px]">
                Ketuk menu di sebelah kiri untuk menambahkan kopi atau pastry ke pesanan.
              </p>
            </div>
          </div>
        ) : (
          <ul className="divide-y divide-[#2C1A12]/10">
            {items.map((item) => {
              const isPastry = item.menuItem.kind === 'pastry';
              const variantParts = isPastry
                ? [
                    item.customization.size === 'Regular' ? '1 Pcs' : '2 Pcs',
                    item.customization.temp === 'Hot' ? 'Hangat' : 'Suhu Ruang',
                  ]
                : [
                    item.customization.size,
                    item.customization.temp,
                    item.customization.sugar,
                    item.customization.milk,
                  ];

              return (
                <li key={item.cartId} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#24160F] leading-snug">
                        {item.menuItem.name}
                      </p>
                      <p className="text-xs text-[#6B564B] mt-0.5 leading-relaxed">
                        {variantParts.join(' · ')}
                      </p>
                      {item.customization.toppings.length > 0 && (
                        <p className="text-xs text-[#8C5221] mt-0.5">
                          +{' '}
                          {item.customization.toppings
                            .map((t) => t.name)
                            .join(', ')}
                        </p>
                      )}
                      {item.customization.note && (
                        <p className="text-xs text-[#574337] italic mt-0.5">
                          Catatan: {item.customization.note}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.cartId)}
                      aria-label={`Hapus ${item.menuItem.name}`}
                      className="p-1.5 rounded-lg text-[#8E7A6E] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-3">
                    <div className="inline-flex items-center border border-[#2C1A12]/15 rounded-lg bg-[#FAF6F0]">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.cartId, -1)}
                        aria-label="Kurangi jumlah"
                        className="w-7 h-7 flex items-center justify-center text-[#24160F] hover:bg-[#EFE6DA] rounded-l-lg transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs font-semibold font-mono tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.cartId, 1)}
                        aria-label="Tambah jumlah"
                        className="w-7 h-7 flex items-center justify-center text-[#24160F] hover:bg-[#EFE6DA] rounded-r-lg transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="text-sm font-semibold font-mono tabular-nums text-[#24160F]">
                      {formatRupiah(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Order Note, Promo & Totals */}
      <div className="px-5 py-4 bg-[#FAF6F0] border-t border-[#2C1A12]/10 shrink-0 flex flex-col gap-3.5">
        {/* Order Note */}
        <input
          type="text"
          value={orderNote}
          onChange={(e) => onOrderNoteChange(e.target.value)}
          placeholder="Catatan pesanan (opsional, misal: pisahkan sedotan)"
          aria-label="Catatan pesanan"
          className="w-full px-3 py-2 text-xs bg-white border border-[#2C1A12]/15 rounded-lg text-[#24160F] placeholder:text-[#8E7A6E] focus:outline-none focus:border-[#B86B2B]"
        />

        {/* Promo Code */}
        <div className="flex flex-col gap-1.5">
          {appliedPromo ? (
            <div className="flex items-center justify-between gap-2 px-3 py-2 bg-[#ECFDF5] border border-[#1F6E43]/25 rounded-lg text-xs">
              <span className="flex items-center gap-1.5 font-medium text-[#1F6E43]">
                <Tag className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {appliedPromo.code} — {appliedPromo.label}
                </span>
              </span>
              <button
                type="button"
                onClick={() => {
                  onRemovePromo();
                  setPromoInput('');
                }}
                className="font-semibold text-[#1F6E43] hover:underline shrink-0"
              >
                Hapus
              </button>
            </div>
          ) : (
            <form onSubmit={handlePromoSubmit} className="flex gap-2">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Kode promo (contoh: KOPI10)"
                aria-label="Kode promo"
                className="flex-1 min-w-0 px-3 py-2 text-xs uppercase bg-white border border-[#2C1A12]/15 rounded-lg text-[#24160F] placeholder:normal-case placeholder:text-[#8E7A6E] focus:outline-none focus:border-[#B86B2B]"
              />
              <button
                type="submit"
                disabled={!promoInput.trim() || items.length === 0}
                className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#EFE6DA] text-[#24160F] hover:bg-[#E4D6C4] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
              >
                Pakai
              </button>
            </form>
          )}

          {promoError && (
            <p className="text-[11px] font-medium text-[#B91C1C]">
              {promoError}
            </p>
          )}
          {!appliedPromo && (
            <p className="text-[11px] text-[#7D6658]">
              Promo aktif:{' '}
              <button
                type="button"
                onClick={() => {
                  setPromoInput('KOPI10');
                  if (items.length > 0) onApplyPromo('KOPI10');
                }}
                className="font-mono font-medium text-[#B86B2B] hover:underline"
              >
                KOPI10
              </button>{' '}
              (10%) ·{' '}
              <button
                type="button"
                onClick={() => {
                  setPromoInput('HEMAT15');
                  if (items.length > 0) onApplyPromo('HEMAT15');
                }}
                className="font-mono font-medium text-[#B86B2B] hover:underline"
              >
                HEMAT15
              </button>
            </p>
          )}
        </div>

        {/* Calculation Breakdown */}
        <div className="space-y-1.5 pt-2 border-t border-[#2C1A12]/10 text-xs">
          <div className="flex items-center justify-between text-[#574337]">
            <span>Subtotal</span>
            <span className="font-mono tabular-nums font-medium">
              {formatRupiah(subtotal)}
            </span>
          </div>

          {discountAmount > 0 && (
            <div className="flex items-center justify-between text-[#1F6E43]">
              <span>Diskon ({appliedPromo?.code})</span>
              <span className="font-mono tabular-nums font-medium">
                -{formatRupiah(discountAmount)}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between text-[#574337]">
            <span>Pajak / PB1 (10%)</span>
            <span className="font-mono tabular-nums font-medium">
              {formatRupiah(taxAmount)}
            </span>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#2C1A12]/10 text-base font-bold text-[#24160F]">
            <span>Total Bayar</span>
            <span className="font-mono tabular-nums text-lg">
              {formatRupiah(totalAmount)}
            </span>
          </div>
        </div>

        {/* Primary Checkout CTA */}
        <button
          type="button"
          disabled={items.length === 0}
          onClick={handleCheckoutClick}
          className="w-full py-3.5 px-4 rounded-xl bg-[#B86B2B] hover:bg-[#9E5920] disabled:bg-[#D5C9BC] disabled:text-[#7D6658] disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors whitespace-nowrap"
        >
          {items.length === 0
            ? 'Pilih Menu Terlebih Dahulu'
            : `Bayar Sekarang · ${formatRupiah(totalAmount)}`}
        </button>
      </div>
    </div>
  );
};
