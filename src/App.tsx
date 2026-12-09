import { useEffect, useMemo, useState } from 'react';
import { PlusCircle, ShoppingBag } from 'lucide-react';
import { CartPanel } from './components/CartPanel';
import { CustomizationModal } from './components/CustomizationModal';
import { DailySummary } from './components/DailySummary';
import { MenuCatalog } from './components/MenuCatalog';
import { PaymentModal } from './components/PaymentModal';
import { ReceiptModal } from './components/ReceiptModal';
import { TransactionHistory } from './components/TransactionHistory';
import {
  calculateUnitPrice,
  createInitialTransactions,
  MENU_ITEMS,
  PROMO_CODES,
} from './data/menuData';
import {
  AppTab,
  CartItem,
  EWalletProvider,
  ItemCustomization,
  MenuCategory,
  MenuItem,
  OrderType,
  PaymentMethod,
  PromoCode,
  Transaction,
} from './types/pos';
import { formatRupiah } from './utils/format';

const STORAGE_TRX_KEY = 'kopi_senja_transactions_v1';
const STORAGE_CART_KEY = 'kopi_senja_cart_v1';

function loadInitialTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(STORAGE_TRX_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Fallback to seeded sample transactions
  }
  return createInitialTransactions();
}

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_CART_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore invalid storage
  }
  return [];
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('pos');
  const [selectedCategory, setSelectedCategory] =
    useState<MenuCategory>('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);
  const [orderType, setOrderType] = useState<OrderType>('Dine-in');
  const [tableNumber, setTableNumber] = useState('01');
  const [orderNote, setOrderNote] = useState('');

  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(null);
  const [promoError, setPromoError] = useState('');

  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);

  const [transactions, setTransactions] = useState<Transaction[]>(
    loadInitialTransactions
  );
  const [receiptState, setReceiptState] = useState<{
    transaction: Transaction | null;
    isPostCheckout: boolean;
  }>({ transaction: null, isPostCheckout: false });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TRX_KEY, JSON.stringify(transactions));
    } catch {
      // Ignore storage quota errors
    }
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );

  // Validate active promo whenever subtotal changes
  useEffect(() => {
    if (!appliedPromo) return;
    if (cart.length === 0) {
      setAppliedPromo(null);
      setPromoError('');
      return;
    }
    if (subtotal < appliedPromo.minSubtotal) {
      setPromoError(
        `Promo ${appliedPromo.code} dilepas (min. ${formatRupiah(
          appliedPromo.minSubtotal
        )}).`
      );
      setAppliedPromo(null);
    }
  }, [subtotal, cart.length, appliedPromo]);

  const discountAmount = useMemo(() => {
    if (!appliedPromo || subtotal < appliedPromo.minSubtotal) return 0;
    if (appliedPromo.type === 'percent') {
      const raw = Math.round(subtotal * (appliedPromo.value / 100));
      return appliedPromo.maxDiscount
        ? Math.min(raw, appliedPromo.maxDiscount)
        : raw;
    }
    return Math.min(subtotal, appliedPromo.value);
  }, [appliedPromo, subtotal]);

  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const taxAmount = Math.round(taxableAmount * 0.1);
  const totalAmount = taxableAmount + taxAmount;
  const totalCartItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const handleAddToCart = (
    menuItem: MenuItem,
    customization: ItemCustomization,
    quantity: number
  ) => {
    const unitPrice = calculateUnitPrice(
      menuItem,
      customization.size,
      customization.milk,
      customization.toppings
    );

    const toppingKey = customization.toppings
      .map((t) => t.id)
      .sort()
      .join(',');

    setCart((prev) => {
      const existingIndex = prev.findIndex((entry) => {
        const entryToppingKey = entry.customization.toppings
          .map((t) => t.id)
          .sort()
          .join(',');
        return (
          entry.menuItem.id === menuItem.id &&
          entry.customization.size === customization.size &&
          entry.customization.temp === customization.temp &&
          entry.customization.sugar === customization.sugar &&
          entry.customization.milk === customization.milk &&
          entry.customization.note === customization.note &&
          entryToppingKey === toppingKey
        );
      });

      if (existingIndex >= 0) {
        return prev.map((entry, idx) =>
          idx === existingIndex
            ? { ...entry, quantity: entry.quantity + quantity }
            : entry
        );
      }

      const newItem: CartItem = {
        cartId: `${menuItem.id}-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 6)}`,
        menuItem,
        customization,
        quantity,
        unitPrice,
      };
      return [...prev, newItem];
    });

    setToastMessage(`${quantity}x ${menuItem.name} ditambahkan ke pesanan`);
  };

  const handleUpdateQuantity = (cartId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartId === cartId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (cartId: string) => {
    setCart((prev) => prev.filter((item) => item.cartId !== cartId));
  };

  const handleClearCart = () => {
    setCart([]);
    setOrderNote('');
    setAppliedPromo(null);
    setPromoError('');
  };

  const handleApplyPromo = (code: string) => {
    const found = PROMO_CODES.find(
      (p) => p.code.toUpperCase() === code.toUpperCase()
    );
    if (!found) {
      setPromoError(`Kode promo "${code}" tidak valid.`);
      return;
    }
    if (subtotal < found.minSubtotal) {
      setPromoError(
        `Minimal subtotal ${formatRupiah(found.minSubtotal)} untuk kode ${
          found.code
        }.`
      );
      return;
    }
    setAppliedPromo(found);
    setPromoError('');
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setPromoError('');
  };

  const handleConfirmPayment = (details: {
    paymentMethod: PaymentMethod;
    eWalletProvider?: EWalletProvider;
    cashReceived?: number;
    changeAmount?: number;
  }) => {
    const nextSeq = String(transactions.length + 1).padStart(3, '0');
    const trx: Transaction = {
      id: `TRX-SENJA-${nextSeq}`,
      createdAt: new Date().toISOString(),
      orderType,
      tableNumber: orderType === 'Dine-in' ? tableNumber.trim() : undefined,
      orderNote: orderNote.trim() || undefined,
      items: cart,
      subtotal,
      promoCode: appliedPromo?.code,
      discountAmount,
      taxAmount,
      totalAmount,
      paymentMethod: details.paymentMethod,
      eWalletProvider: details.eWalletProvider,
      cashReceived: details.cashReceived,
      changeAmount: details.changeAmount,
    };

    setTransactions((prev) => [trx, ...prev]);
    setIsPaymentOpen(false);
    setIsMobileCartOpen(false);
    handleClearCart();
    setReceiptState({ transaction: trx, isPostCheckout: true });
  };

  const handleNewOrder = () => {
    setReceiptState({ transaction: null, isPostCheckout: false });
    handleClearCart();
    setOrderType('Dine-in');
    setTableNumber('01');
    setActiveTab('pos');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F0] text-[#24160F]">
      {/* 3-Zone Top Bar */}
      <header className="no-print sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-xs border-b border-[#2C1A12]/10">
        <div className="h-full max-w-[1600px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('pos')}
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#24160F] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B86B2B] rounded"
          >
            Kopi Senja
          </button>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav
            aria-label="Navigasi utama"
            className="flex items-center gap-4 sm:gap-7 text-xs sm:text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => setActiveTab('pos')}
              className={`py-2 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'pos'
                  ? 'border-[#B86B2B] text-[#24160F] font-semibold'
                  : 'border-transparent text-[#6B564B] hover:text-[#24160F]'
              }`}
            >
              <span className="sm:hidden">Kasir</span>
              <span className="hidden sm:inline">Kasir &amp; Menu</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`py-2 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'history'
                  ? 'border-[#B86B2B] text-[#24160F] font-semibold'
                  : 'border-transparent text-[#6B564B] hover:text-[#24160F]'
              }`}
            >
              <span className="sm:hidden">Riwayat</span>
              <span className="hidden sm:inline">Riwayat Transaksi</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('summary')}
              className={`py-2 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'summary'
                  ? 'border-[#B86B2B] text-[#24160F] font-semibold'
                  : 'border-transparent text-[#6B564B] hover:text-[#24160F]'
              }`}
            >
              <span className="sm:hidden">Ringkasan</span>
              <span className="hidden sm:inline">Ringkasan Penjualan</span>
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsMobileCartOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#2C1A12] text-[#FAF6F0] text-xs font-semibold whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#E8C5A0]" />
              <span className="tabular-nums">Keranjang ({totalCartItems})</span>
            </button>

            <button
              type="button"
              onClick={handleNewOrder}
              className="hidden lg:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2C1A12] hover:bg-[#3E271C] text-[#FAF6F0] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <PlusCircle className="w-3.5 h-3.5 text-[#E8C5A0]" />
              <span>Pesanan Baru</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="no-print flex-1 flex flex-col">
        {activeTab === 'pos' && (
          <div className="flex-1 max-w-[1600px] w-full mx-auto flex">
            {/* Left/Center Catalog */}
            <div className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-8">
              <MenuCatalog
                items={MENU_ITEMS}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onSelectItem={setCustomizingItem}
              />
            </div>

            {/* Right Desktop POS Cart Panel */}
            <aside
              aria-label="Panel keranjang kasir"
              className="hidden lg:block w-[400px] xl:w-[420px] shrink-0 sticky top-16 h-[calc(100vh-4rem)]"
            >
              <CartPanel
                items={cart}
                orderType={orderType}
                onOrderTypeChange={setOrderType}
                tableNumber={tableNumber}
                onTableNumberChange={setTableNumber}
                orderNote={orderNote}
                onOrderNoteChange={setOrderNote}
                appliedPromo={appliedPromo}
                promoError={promoError}
                onApplyPromo={handleApplyPromo}
                onRemovePromo={handleRemovePromo}
                onUpdateQuantity={handleUpdateQuantity}
                onRemoveItem={handleRemoveItem}
                onClearCart={handleClearCart}
                subtotal={subtotal}
                discountAmount={discountAmount}
                taxAmount={taxAmount}
                totalAmount={totalAmount}
                onProceedToPayment={() => setIsPaymentOpen(true)}
              />
            </aside>
          </div>
        )}

        {activeTab === 'history' && (
          <TransactionHistory
            transactions={transactions}
            onViewReceipt={(trx) =>
              setReceiptState({ transaction: trx, isPostCheckout: false })
            }
            onGoToPos={() => setActiveTab('pos')}
          />
        )}

        {activeTab === 'summary' && (
          <DailySummary
            transactions={transactions}
            onResetTransactions={() => setTransactions([])}
            onGoToPos={() => setActiveTab('pos')}
          />
        )}
      </main>

      {/* Mobile Compact Sticky Cart Bar (shown only when cart has items on POS tab, <= 60px) */}
      {activeTab === 'pos' && totalCartItems > 0 && !isMobileCartOpen && (
        <div className="no-print lg:hidden fixed bottom-3 inset-x-4 z-30">
          <button
            type="button"
            onClick={() => setIsMobileCartOpen(true)}
            className="w-full h-13 px-4 rounded-xl bg-[#2C1A12] text-[#FAF6F0] shadow-lg flex items-center justify-between gap-3"
          >
            <span className="flex items-center gap-2 text-xs font-semibold">
              <ShoppingBag className="w-4 h-4 text-[#E8C5A0]" />
              <span className="tabular-nums">{totalCartItems} Item</span>
            </span>
            <span className="text-sm font-mono font-bold tabular-nums">
              {formatRupiah(totalAmount)} · Lihat Pesanan
            </span>
          </button>
        </div>
      )}

      {/* Mobile Slide-Over Cart Drawer */}
      {isMobileCartOpen && (
        <div
          className="no-print lg:hidden fixed inset-0 z-40 flex justify-end bg-[#180E09]/55 backdrop-blur-[2px]"
          onClick={() => setIsMobileCartOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Keranjang pesanan"
        >
          <div
            className="w-full max-w-md h-full bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <CartPanel
              items={cart}
              orderType={orderType}
              onOrderTypeChange={setOrderType}
              tableNumber={tableNumber}
              onTableNumberChange={setTableNumber}
              orderNote={orderNote}
              onOrderNoteChange={setOrderNote}
              appliedPromo={appliedPromo}
              promoError={promoError}
              onApplyPromo={handleApplyPromo}
              onRemovePromo={handleRemovePromo}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveItem={handleRemoveItem}
              onClearCart={handleClearCart}
              subtotal={subtotal}
              discountAmount={discountAmount}
              taxAmount={taxAmount}
              totalAmount={totalAmount}
              onProceedToPayment={() => {
                setIsMobileCartOpen(false);
                setIsPaymentOpen(true);
              }}
              onCloseMobile={() => setIsMobileCartOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Subtle Add-to-Cart Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 lg:left-8 lg:translate-x-0 z-40 px-4 py-2.5 rounded-xl bg-[#2C1A12] text-[#FAF6F0] text-xs font-medium shadow-lg pointer-events-none"
        >
          {toastMessage}
        </div>
      )}

      {/* Item Customization Modal */}
      <CustomizationModal
        item={customizingItem}
        onClose={() => setCustomizingItem(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Payment Modal */}
      <PaymentModal
        isOpen={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
        totalAmount={totalAmount}
        itemCount={totalCartItems}
        orderType={orderType}
        tableNumber={tableNumber}
        onConfirmPayment={handleConfirmPayment}
      />

      {/* Digital Receipt Modal (Printable) */}
      <ReceiptModal
        transaction={receiptState.transaction}
        isPostCheckout={receiptState.isPostCheckout}
        onClose={() =>
          setReceiptState({ transaction: null, isPostCheckout: false })
        }
        onNewOrder={handleNewOrder}
      />
    </div>
  );
}
