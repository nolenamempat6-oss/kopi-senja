export type MenuCategory =
  | 'Semua'
  | 'Espresso Based'
  | 'Signature Milk Coffee'
  | 'Non-Coffee'
  | 'Manual Brew & Pastry';

export type ItemKind = 'milk-coffee' | 'black-coffee' | 'non-coffee' | 'pastry';

export type SizeOption = 'Regular' | 'Large';
export type TempOption = 'Hot' | 'Ice';
export type SugarOption = 'Normal' | 'Less Sugar' | 'No Sugar';
export type MilkOption = 'Fresh Milk' | 'Oat Milk' | 'Tanpa Susu';

export interface ToppingOption {
  id: string;
  name: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  category: Exclude<MenuCategory, 'Semua'>;
  kind: ItemKind;
  basePrice: number;
  description: string;
  image: string;
  defaultTemp: TempOption;
  popular?: boolean;
}

export interface ItemCustomization {
  size: SizeOption;
  temp: TempOption;
  sugar: SugarOption;
  milk: MilkOption;
  toppings: ToppingOption[];
  note: string;
}

export interface CartItem {
  cartId: string;
  menuItem: MenuItem;
  customization: ItemCustomization;
  quantity: number;
  unitPrice: number;
}

export type OrderType = 'Dine-in' | 'Takeaway' | 'Pickup';

export type PaymentMethod = 'Tunai' | 'QRIS' | 'E-Wallet';

export type EWalletProvider = 'GoPay' | 'OVO' | 'DANA' | 'ShopeePay';

export interface PromoCode {
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  minSubtotal: number;
  maxDiscount?: number;
  label: string;
}

export interface Transaction {
  id: string;
  createdAt: string;
  orderType: OrderType;
  tableNumber?: string;
  orderNote?: string;
  items: CartItem[];
  subtotal: number;
  promoCode?: string;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  eWalletProvider?: EWalletProvider;
  cashReceived?: number;
  changeAmount?: number;
}

export type AppTab = 'pos' | 'history' | 'summary';
