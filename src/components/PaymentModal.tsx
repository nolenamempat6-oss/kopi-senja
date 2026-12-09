import React, { useEffect, useMemo, useState } from 'react';
import { Banknote, CheckCircle2, QrCode, Smartphone, X } from 'lucide-react';
import {
  EWalletProvider,
  OrderType,
  PaymentMethod,
} from '../types/pos';
import { formatRupiah, generateQrMatrix } from '../utils/format';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  totalAmount: number;
  itemCount: number;
  orderType: OrderType;
  tableNumber?: string;
  onConfirmPayment: (details: {
    paymentMethod: PaymentMethod;
    eWalletProvider?: EWalletProvider;
    cashReceived?: number;
    changeAmount?: number;
  }) => void;
}

const EWALLETS: EWalletProvider[] = ['GoPay', 'OVO', 'DANA', 'ShopeePay'];

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  totalAmount,
  itemCount,
  orderType,
  tableNumber,
  onConfirmPayment,
}) => {
  const [method, setMethod] = useState<PaymentMethod>('Tunai');
  const [cashInput, setCashInput] = useState<string>('');
  const [eWalletProvider, setEWalletProvider] =
    useState<EWalletProvider>('GoPay');
  const [eWalletRef, setEWalletRef] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setMethod('Tunai');
    setCashInput(String(Math.ceil(totalAmount / 1000) * 1000));
    setEWalletProvider('GoPay');
    setEWalletRef('');
  }, [isOpen, totalAmount]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const qrMatrix = useMemo(
    () => generateQrMatrix(`KOPI-SENJA-${totalAmount}-${itemCount}`, 21),
    [totalAmount, itemCount]
  );

  if (!isOpen) return null;

  const parsedCash = Number(cashInput.replace(/\D/g, '')) || 0;
  const cashChange = parsedCash - totalAmount;
  const isCashValid = parsedCash >= totalAmount;
  const canProcess = method !== 'Tunai' || isCashValid;

  const quickNominals = Array.from(
    new Set([
      totalAmount,
      Math.ceil(totalAmount / 50000) * 50000,
      50000,
      100000,
      150000,
      200000,
    ])
  )
    .filter((v) => v >= totalAmount)
    .sort((a, b) => a - b)
    .slice(0, 4);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canProcess) return;
    if (method === 'Tunai') {
      onConfirmPayment({
        paymentMethod: 'Tunai',
        cashReceived: parsedCash,
        changeAmount: Math.max(0, parsedCash - totalAmount),
      });
    } else if (method === 'QRIS') {
      onConfirmPayment({ paymentMethod: 'QRIS' });
    } else {
      onConfirmPayment({
        paymentMethod: 'E-Wallet',
        eWalletProvider,
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#180E09]/60 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
    >
      <div
        className="w-full sm:max-w-lg bg-[#FAF6F0] border border-[#2C1A12]/15 rounded-t-2xl sm:rounded-2xl shadow-2xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-white border-b border-[#2C1A12]/10 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[#7D6658]">
              {orderType}
              {orderType === 'Dine-in' && tableNumber ? ` · Meja ${tableNumber}` : ''}
              {' · '}
              {itemCount} item
            </p>
            <h2
              id="payment-modal-title"
              className="font-display text-xl font-bold text-[#24160F]"
            >
              Pembayaran Kasir
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pembayaran"
            className="p-2 rounded-lg text-[#6B564B] hover:text-[#24160F] hover:bg-[#FAF6F0]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-5 flex flex-col gap-5"
        >
          {/* Total Summary */}
          <div className="p-4 rounded-xl bg-[#2C1A12] text-[#FAF6F0] flex items-center justify-between gap-4">
            <span className="text-sm text-[#E8C5A0]">Total Tagihan</span>
            <span className="text-2xl font-bold font-mono tabular-nums">
              {formatRupiah(totalAmount)}
            </span>
          </div>

          {/* Method Tabs */}
          <div>
            <p className="text-xs font-semibold text-[#574337] mb-2">
              Pilih Metode Pembayaran
            </p>
            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  { id: 'Tunai', label: 'Tunai', Icon: Banknote },
                  { id: 'QRIS', label: 'QRIS', Icon: QrCode },
                  { id: 'E-Wallet', label: 'E-Wallet', Icon: Smartphone },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = method === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setMethod(id)}
                    className={`py-3 px-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-colors ${
                      active
                        ? 'bg-[#B86B2B] text-white border-[#B86B2B]'
                        : 'bg-white text-[#24160F] border-[#2C1A12]/15 hover:border-[#B86B2B]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-xs font-semibold">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Method Specific Panel */}
          {method === 'Tunai' && (
            <div className="bg-white border border-[#2C1A12]/10 rounded-xl p-4 flex flex-col gap-4">
              <div>
                <label
                  htmlFor="cash-received"
                  className="block text-xs font-semibold text-[#24160F] mb-1.5"
                >
                  Uang Diterima (Rp)
                </label>
                <input
                  id="cash-received"
                  type="text"
                  inputMode="numeric"
                  value={
                    parsedCash > 0 ? parsedCash.toLocaleString('id-ID') : ''
                  }
                  onChange={(e) => setCashInput(e.target.value)}
                  placeholder="Masukkan nominal tunai"
                  className="w-full px-3.5 py-2.5 text-base font-mono tabular-nums font-semibold bg-[#FAF6F0] border border-[#2C1A12]/15 rounded-xl text-[#24160F] focus:outline-none focus:border-[#B86B2B] focus:ring-2 focus:ring-[#B86B2B]/20"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {quickNominals.map((nom) => (
                  <button
                    key={nom}
                    type="button"
                    onClick={() => setCashInput(String(nom))}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono tabular-nums border transition-colors ${
                      parsedCash === nom
                        ? 'bg-[#2C1A12] text-[#FAF6F0] border-[#2C1A12]'
                        : 'bg-[#FAF6F0] text-[#24160F] border-[#2C1A12]/15 hover:border-[#B86B2B]'
                    }`}
                  >
                    {nom === totalAmount ? 'Uang Pas' : formatRupiah(nom)}
                  </button>
                ))}
              </div>

              <div
                className={`p-3 rounded-xl flex items-center justify-between text-sm ${
                  isCashValid
                    ? 'bg-[#ECFDF5] text-[#1F6E43]'
                    : 'bg-[#FEF2F2] text-[#B91C1C]'
                }`}
              >
                <span className="font-medium">
                  {isCashValid ? 'Kembalian' : 'Nominal Belum Cukup'}
                </span>
                <span className="font-mono tabular-nums font-bold">
                  {isCashValid
                    ? formatRupiah(cashChange)
                    : `Kurang ${formatRupiah(Math.abs(cashChange))}`}
                </span>
              </div>
            </div>
          )}

          {method === 'QRIS' && (
            <div className="bg-white border border-[#2C1A12]/10 rounded-xl p-5 flex flex-col items-center text-center gap-3">
              <div>
                <p className="text-xs font-bold tracking-wider uppercase text-[#24160F]">
                  QRIS Dinamis · Kopi Senja
                </p>
                <p className="text-[11px] font-mono text-[#7D6658] mt-0.5">
                  NMID: ID1020039481722
                </p>
              </div>

              <div className="p-3 bg-white border border-[#2C1A12]/15 rounded-xl">
                <svg
                  viewBox={`0 0 ${qrMatrix.length} ${qrMatrix.length}`}
                  className="w-40 h-40"
                  role="img"
                  aria-label="Simulasi Kode QRIS Dinamis"
                >
                  <rect
                    width={qrMatrix.length}
                    height={qrMatrix.length}
                    fill="#FFFFFF"
                  />
                  {qrMatrix.map((row, rIdx) =>
                    row.map((cell, cIdx) =>
                      cell ? (
                        <rect
                          key={`${rIdx}-${cIdx}`}
                          x={cIdx}
                          y={rIdx}
                          width={1}
                          height={1}
                          fill="#24160F"
                        />
                      ) : null
                    )
                  )}
                </svg>
              </div>

              <div className="text-xs text-[#574337]">
                <p>
                  Nominal otomatis:{' '}
                  <strong className="font-mono tabular-nums text-[#24160F]">
                    {formatRupiah(totalAmount)}
                  </strong>
                </p>
                <p className="text-[11px] text-[#7D6658] mt-1">
                  Arahkan pelanggan untuk memindai QR, lalu tekan tombol Proses
                  Pembayaran di bawah.
                </p>
              </div>
            </div>
          )}

          {method === 'E-Wallet' && (
            <div className="bg-white border border-[#2C1A12]/10 rounded-xl p-4 flex flex-col gap-3.5">
              <div>
                <p className="text-xs font-semibold text-[#24160F] mb-2">
                  Pilih Dompet Digital
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {EWALLETS.map((wallet) => (
                    <button
                      key={wallet}
                      type="button"
                      onClick={() => setEWalletProvider(wallet)}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-colors ${
                        eWalletProvider === wallet
                          ? 'bg-[#2C1A12] text-[#FAF6F0] border-[#2C1A12]'
                          : 'bg-[#FAF6F0] text-[#24160F] border-[#2C1A12]/15 hover:border-[#B86B2B]'
                      }`}
                    >
                      {wallet}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="ewallet-ref"
                  className="block text-xs font-semibold text-[#24160F] mb-1"
                >
                  No. HP / ID Referensi (Opsional)
                </label>
                <input
                  id="ewallet-ref"
                  type="text"
                  value={eWalletRef}
                  onChange={(e) => setEWalletRef(e.target.value)}
                  placeholder={`Contoh: 0812xxxx (${eWalletProvider})`}
                  className="w-full px-3 py-2 text-xs bg-[#FAF6F0] border border-[#2C1A12]/15 rounded-lg text-[#24160F] placeholder:text-[#8E7A6E] focus:outline-none focus:border-[#B86B2B]"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={!canProcess}
            className="w-full py-3.5 px-4 rounded-xl bg-[#B86B2B] hover:bg-[#9E5920] disabled:bg-[#D5C9BC] disabled:text-[#7D6658] disabled:cursor-not-allowed text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Proses Pembayaran</span>
          </button>
        </form>
      </div>
    </div>
  );
};
