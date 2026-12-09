import React, { useEffect, useState } from 'react';
import { Check, Coffee, Minus, Plus, X } from 'lucide-react';
import {
  calculateUnitPrice,
  MILK_PRICES,
  SIZE_PRICES,
  TOPPINGS,
} from '../data/menuData';
import {
  ItemCustomization,
  MenuItem,
  MilkOption,
  SizeOption,
  SugarOption,
  TempOption,
  ToppingOption,
} from '../types/pos';
import { formatRupiah } from '../utils/format';

interface CustomizationModalProps {
  item: MenuItem | null;
  onClose: () => void;
  onAddToCart: (
    item: MenuItem,
    customization: ItemCustomization,
    quantity: number
  ) => void;
}

export const CustomizationModal: React.FC<CustomizationModalProps> = ({
  item,
  onClose,
  onAddToCart,
}) => {
  const [size, setSize] = useState<SizeOption>('Regular');
  const [temp, setTemp] = useState<TempOption>('Ice');
  const [sugar, setSugar] = useState<SugarOption>('Normal');
  const [milk, setMilk] = useState<MilkOption>('Fresh Milk');
  const [selectedToppings, setSelectedToppings] = useState<ToppingOption[]>([]);
  const [note, setNote] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!item) return;
    setSize('Regular');
    setTemp(item.defaultTemp);
    setSugar(item.kind === 'black-coffee' ? 'No Sugar' : 'Normal');
    setMilk(
      item.kind === 'black-coffee' || item.kind === 'pastry'
        ? 'Tanpa Susu'
        : 'Fresh Milk'
    );
    setSelectedToppings([]);
    setNote('');
    setQuantity(1);
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const isPastry = item.kind === 'pastry';
  const unitPrice = calculateUnitPrice(item, size, milk, selectedToppings);
  const totalPrice = unitPrice * quantity;

  const toggleTopping = (topping: ToppingOption) => {
    setSelectedToppings((prev) =>
      prev.some((t) => t.id === topping.id)
        ? prev.filter((t) => t.id !== topping.id)
        : [...prev, topping]
    );
  };

  const milkOptions: MilkOption[] =
    item.kind === 'black-coffee'
      ? ['Tanpa Susu', 'Fresh Milk', 'Oat Milk']
      : ['Fresh Milk', 'Oat Milk'];

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    onAddToCart(
      item,
      {
        size,
        temp,
        sugar: isPastry ? 'Normal' : sugar,
        milk: isPastry ? 'Tanpa Susu' : milk,
        toppings: selectedToppings,
        note: note.trim(),
      },
      quantity
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#180E09]/55 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="customizer-title"
    >
      <div
        className="w-full sm:max-w-xl bg-[#FAF6F0] border border-[#2C1A12]/15 rounded-t-2xl sm:rounded-2xl shadow-2xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start gap-4 p-5 bg-white border-b border-[#2C1A12]/10">
          <div className="w-20 h-16 rounded-lg overflow-hidden bg-[#EFE6DA] shrink-0">
            <img
              src={item.image}
              alt={item.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-[#7D6658]">{item.category}</p>
            <h2
              id="customizer-title"
              className="font-display text-xl font-bold text-[#24160F] leading-tight mt-0.5"
            >
              {item.name}
            </h2>
            <p className="text-xs text-[#6B564B] mt-1 line-clamp-2">
              {item.description}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup kustomisasi"
            className="p-2 rounded-lg text-[#6B564B] hover:text-[#24160F] hover:bg-[#FAF6F0] transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Options */}
        <form
          onSubmit={handleConfirm}
          className="flex-1 overflow-y-auto p-5 flex flex-col gap-5"
        >
          {/* Size */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-[#24160F]">
                {isPastry ? 'Porsi Sajian' : 'Ukuran Gelas'}
              </span>
              <span className="text-xs text-[#7D6658]">Pilih 1</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {(['Regular', 'Large'] as SizeOption[]).map((opt) => {
                const active = size === opt;
                const add = SIZE_PRICES[opt];
                const label = isPastry
                  ? opt === 'Regular'
                    ? 'Regular (1 Pcs)'
                    : 'Large (2 Pcs)'
                  : opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSize(opt)}
                    className={`px-3.5 py-2.5 rounded-xl border text-left transition-colors flex items-center justify-between gap-2 ${
                      active
                        ? 'bg-[#2C1A12] text-[#FAF6F0] border-[#2C1A12]'
                        : 'bg-white text-[#24160F] border-[#2C1A12]/15 hover:border-[#B86B2B]'
                    }`}
                  >
                    <span className="text-sm font-medium">{label}</span>
                    <span
                      className={`text-xs font-mono tabular-nums ${
                        active ? 'text-[#E8C5A0]' : 'text-[#6B564B]'
                      }`}
                    >
                      {add > 0 ? `+${formatRupiah(add)}` : 'Standar'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Temperature / Serving */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-[#24160F]">
                {isPastry ? 'Penyajian' : 'Suhu Minuman'}
              </span>
              <span className="text-xs text-[#7D6658]">Pilih 1</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {(['Hot', 'Ice'] as TempOption[]).map((opt) => {
                const active = temp === opt;
                const label = isPastry
                  ? opt === 'Hot'
                    ? 'Hangat (Oven)'
                    : 'Suhu Ruang'
                  : opt === 'Hot'
                  ? 'Hot (Panas)'
                  : 'Ice (Dingin)';
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setTemp(opt)}
                    className={`px-3.5 py-2.5 rounded-xl border text-sm font-medium transition-colors text-center ${
                      active
                        ? 'bg-[#2C1A12] text-[#FAF6F0] border-[#2C1A12]'
                        : 'bg-white text-[#24160F] border-[#2C1A12]/15 hover:border-[#B86B2B]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sugar Level (Beverages) */}
          {!isPastry && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-[#24160F]">
                  Level Gula
                </span>
                <span className="text-xs text-[#7D6658]">Pilih 1</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['Normal', 'Less Sugar', 'No Sugar'] as SugarOption[]).map(
                  (opt) => {
                    const active = sugar === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSugar(opt)}
                        className={`px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-[#2C1A12] text-[#FAF6F0] border-[#2C1A12]'
                            : 'bg-white text-[#24160F] border-[#2C1A12]/15 hover:border-[#B86B2B]'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  }
                )}
              </div>
            </div>
          )}

          {/* Milk Choice (Beverages) */}
          {!isPastry && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-[#24160F]">
                  Pilihan Susu
                </span>
                <span className="text-xs text-[#7D6658]">Pilih 1</span>
              </div>
              <div
                className={`grid gap-2.5 ${
                  milkOptions.length === 3 ? 'grid-cols-3' : 'grid-cols-2'
                }`}
              >
                {milkOptions.map((opt) => {
                  const active = milk === opt;
                  const add = MILK_PRICES[opt];
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setMilk(opt)}
                      className={`px-3 py-2.5 rounded-xl border text-left transition-colors flex flex-col justify-between gap-0.5 ${
                        active
                          ? 'bg-[#2C1A12] text-[#FAF6F0] border-[#2C1A12]'
                          : 'bg-white text-[#24160F] border-[#2C1A12]/15 hover:border-[#B86B2B]'
                      }`}
                    >
                      <span className="text-xs sm:text-sm font-medium">
                        {opt}
                      </span>
                      <span
                        className={`text-[11px] font-mono tabular-nums ${
                          active ? 'text-[#E8C5A0]' : 'text-[#6B564B]'
                        }`}
                      >
                        {add > 0 ? `+${formatRupiah(add)}` : 'Termasuk'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Extra Toppings */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-[#24160F]">
                Tambahan Topping
              </span>
              <span className="text-xs text-[#7D6658]">Opsional</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {TOPPINGS.map((topping) => {
                const checked = selectedToppings.some(
                  (t) => t.id === topping.id
                );
                return (
                  <button
                    key={topping.id}
                    type="button"
                    onClick={() => toggleTopping(topping)}
                    className={`px-3.5 py-2.5 rounded-xl border text-left transition-colors flex items-center justify-between gap-2 ${
                      checked
                        ? 'bg-[#B86B2B]/12 border-[#B86B2B] text-[#24160F]'
                        : 'bg-white border-[#2C1A12]/15 text-[#24160F] hover:border-[#B86B2B]/60'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                          checked
                            ? 'bg-[#B86B2B] border-[#B86B2B] text-white'
                            : 'border-[#2C1A12]/25 bg-white'
                        }`}
                      >
                        {checked && <Check className="w-3 h-3" />}
                      </span>
                      <span className="text-sm font-medium truncate">
                        {topping.name}
                      </span>
                    </span>
                    <span className="text-xs font-mono tabular-nums text-[#6B564B] shrink-0">
                      +{formatRupiah(topping.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Item Note */}
          <div>
            <label
              htmlFor="item-note"
              className="block text-sm font-semibold text-[#24160F] mb-1.5"
            >
              Catatan Khusus Item
            </label>
            <input
              id="item-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: Es batu sedikit, pisahkan tutup..."
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#2C1A12]/15 rounded-xl text-[#24160F] placeholder:text-[#8E7A6E] focus:outline-none focus:border-[#B86B2B] focus:ring-2 focus:ring-[#B86B2B]/20"
            />
          </div>

          {/* Footer Action inside form so Enter submits */}
          <div className="pt-3 border-t border-[#2C1A12]/10 flex items-center gap-3 sticky bottom-0 bg-[#FAF6F0]">
            {/* Quantity Stepper */}
            <div className="flex items-center bg-white border border-[#2C1A12]/15 rounded-xl p-1 shrink-0">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Kurangi jumlah"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#24160F] hover:bg-[#FAF6F0] transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-8 text-center text-sm font-semibold font-mono tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Tambah jumlah"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#24160F] hover:bg-[#FAF6F0] transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="submit"
              className="flex-1 py-3 px-4 rounded-xl bg-[#2C1A12] hover:bg-[#3E271C] text-[#FAF6F0] text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Coffee className="w-4 h-4 text-[#E8C5A0]" />
              <span>Tambah · {formatRupiah(totalPrice)}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
