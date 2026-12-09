import React, { useEffect } from 'react';
import { CheckCircle2, PlusCircle, Printer, X } from 'lucide-react';
import { Transaction } from '../types/pos';
import { formatDateTime, formatRupiah } from '../utils/format';

interface ReceiptModalProps {
  transaction: Transaction | null;
  isPostCheckout: boolean;
  onClose: () => void;
  onNewOrder: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  transaction,
  isPostCheckout,
  onClose,
  onNewOrder,
}) => {
  useEffect(() => {
    if (!transaction) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [transaction, onClose]);

  if (!transaction) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#180E09]/65 backdrop-blur-[2px] p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
    >
      <div
        className="w-full max-w-md bg-[#FAF6F0] border border-[#2C1A12]/15 rounded-2xl shadow-2xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Banner (Hidden when printing) */}
        <div className="no-print px-5 py-3.5 bg-white border-b border-[#2C1A12]/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[#1F6E43]">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <h2
              id="receipt-modal-title"
              className="text-sm font-semibold text-[#24160F]"
            >
              {isPostCheckout ? 'Pembayaran Berhasil' : 'Struk Transaksi'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup struk"
            className="p-1.5 rounded-lg text-[#6B564B] hover:text-[#24160F] hover:bg-[#FAF6F0]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Printable Receipt */}
        <div className="flex-1 overflow-y-auto p-5">
          <div
            id="printable-receipt"
            className="bg-white border border-[#2C1A12]/15 rounded-xl p-5 font-mono text-xs text-[#24160F] shadow-xs"
          >
            <div className="text-center pb-3.5 border-b border-dashed border-[#2C1A12]/25">
              <p className="font-display text-lg font-bold tracking-tight text-[#24160F]">
                KOPI SENJA ROASTERY
              </p>
              <p className="text-[11px] text-[#574337] mt-0.5">
                Jl. Senopati No. 48, Jakarta Selatan
              </p>
              <p className="text-[11px] text-[#574337]">
                Telp: (021) 555-0192
              </p>
            </div>

            <div className="py-3 border-b border-dashed border-[#2C1A12]/25 space-y-1 text-[11px]">
              <div className="flex justify-between gap-2">
                <span className="text-[#6B564B]">No. Struk</span>
                <span className="font-semibold">{transaction.id}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#6B564B]">Waktu</span>
                <span>{formatDateTime(transaction.createdAt)}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#6B564B]">Tipe</span>
                <span>
                  {transaction.orderType}
                  {transaction.orderType === 'Dine-in' &&
                  transaction.tableNumber
                    ? ` (Meja ${transaction.tableNumber})`
                    : ''}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#6B564B]">Pembayaran</span>
                <span>
                  {transaction.paymentMethod}
                  {transaction.eWalletProvider
                    ? ` (${transaction.eWalletProvider})`
                    : ''}
                </span>
              </div>
            </div>

            {/* Line Items */}
            <div className="py-3 border-b border-dashed border-[#2C1A12]/25 space-y-2.5">
              {transaction.items.map((item) => {
                const isPastry = item.menuItem.kind === 'pastry';
                const variants = isPastry
                  ? `${item.customization.size === 'Regular' ? '1 Pcs' : '2 Pcs'}, ${
                      item.customization.temp === 'Hot'
                        ? 'Hangat'
                        : 'Suhu Ruang'
                    }`
                  : `${item.customization.size}, ${item.customization.temp}, ${item.customization.sugar}, ${item.customization.milk}`;

                return (
                  <div key={item.cartId} className="space-y-0.5">
                    <div className="flex justify-between gap-2 font-semibold">
                      <span>
                        {item.quantity}x {item.menuItem.name}
                      </span>
                      <span className="tabular-nums shrink-0">
                        {formatRupiah(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#6B564B] pl-3">
                      {variants}
                    </p>
                    {item.customization.toppings.length > 0 && (
                      <p className="text-[11px] text-[#6B564B] pl-3">
                        +{' '}
                        {item.customization.toppings
                          .map((t) => t.name)
                          .join(', ')}
                      </p>
                    )}
                    {item.customization.note && (
                      <p className="text-[11px] text-[#6B564B] pl-3 italic">
                        Catatan: {item.customization.note}
                      </p>
                    )}
                  </div>
                );
              })}

              {transaction.orderNote && (
                <div className="pt-1.5 text-[11px] text-[#574337] italic">
                  Catatan Pesanan: {transaction.orderNote}
                </div>
              )}
            </div>

            {/* Totals */}
            <div className="py-3 border-b border-dashed border-[#2C1A12]/25 space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span className="text-[#6B564B]">Subtotal</span>
                <span className="tabular-nums">
                  {formatRupiah(transaction.subtotal)}
                </span>
              </div>
              {transaction.discountAmount > 0 && (
                <div className="flex justify-between text-[#1F6E43]">
                  <span>Diskon ({transaction.promoCode})</span>
                  <span className="tabular-nums">
                    -{formatRupiah(transaction.discountAmount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#6B564B]">Pajak PB1 (10%)</span>
                <span className="tabular-nums">
                  {formatRupiah(transaction.taxAmount)}
                </span>
              </div>
              <div className="flex justify-between pt-1.5 text-sm font-bold text-[#24160F]">
                <span>TOTAL</span>
                <span className="tabular-nums">
                  {formatRupiah(transaction.totalAmount)}
                </span>
              </div>

              {transaction.paymentMethod === 'Tunai' &&
                transaction.cashReceived !== undefined && (
                  <>
                    <div className="flex justify-between pt-1">
                      <span className="text-[#6B564B]">Tunai Diterima</span>
                      <span className="tabular-nums">
                        {formatRupiah(transaction.cashReceived)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6B564B]">Kembalian</span>
                      <span className="tabular-nums">
                        {formatRupiah(transaction.changeAmount ?? 0)}
                      </span>
                    </div>
                  </>
                )}
            </div>

            <div className="pt-3.5 text-center space-y-1 text-[11px] text-[#6B564B]">
              <p className="font-semibold text-[#24160F]">
                Terima kasih telah menyeduh bersama kami
              </p>
              <p>Simpan struk ini sebagai bukti pembayaran resmi.</p>
            </div>
          </div>
        </div>

        {/* Footer Actions (Hidden when printing) */}
        <div className="no-print px-5 py-4 bg-white border-t border-[#2C1A12]/10 flex items-center gap-3">
          <button
            type="button"
            onClick={handlePrint}
            className="flex-1 py-2.5 px-4 rounded-xl border border-[#2C1A12]/20 bg-white hover:bg-[#FAF6F0] text-[#24160F] text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Struk</span>
          </button>
          <button
            type="button"
            onClick={isPostCheckout ? onNewOrder : onClose}
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#2C1A12] hover:bg-[#3E271C] text-[#FAF6F0] text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            {isPostCheckout && <PlusCircle className="w-4 h-4 text-[#E8C5A0]" />}
            <span>{isPostCheckout ? 'Pesanan Baru' : 'Tutup'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
