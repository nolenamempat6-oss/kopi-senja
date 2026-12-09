import {
  MenuCategory,
  MenuItem,
  MilkOption,
  PromoCode,
  SizeOption,
  ToppingOption,
  Transaction,
} from '../types/pos';

export const MENU_CATEGORIES: MenuCategory[] = [
  'Semua',
  'Espresso Based',
  'Signature Milk Coffee',
  'Non-Coffee',
  'Manual Brew & Pastry',
];

export const SIZE_PRICES: Record<SizeOption, number> = {
  Regular: 0,
  Large: 6000,
};

export const MILK_PRICES: Record<MilkOption, number> = {
  'Fresh Milk': 0,
  'Oat Milk': 8000,
  'Tanpa Susu': 0,
};

export const TOPPINGS: ToppingOption[] = [
  { id: 'espresso-shot', name: 'Espresso Shot', price: 7000 },
  { id: 'caramel-sauce', name: 'Caramel Sauce', price: 5000 },
  { id: 'sea-salt-cream', name: 'Sea Salt Cream', price: 6000 },
  { id: 'vanilla-syrup', name: 'Vanilla Syrup', price: 5000 },
  { id: 'whipped-cream', name: 'Whipped Cream', price: 5000 },
];

export const PROMO_CODES: PromoCode[] = [
  {
    code: 'KOPI10',
    type: 'percent',
    value: 10,
    minSubtotal: 0,
    label: 'Diskon 10% Semua Menu',
  },
  {
    code: 'HEMAT15',
    type: 'fixed',
    value: 15000,
    minSubtotal: 80000,
    label: 'Potongan Rp 15.000 (Min. Rp 80rb)',
  },
  {
    code: 'SENJA20',
    type: 'percent',
    value: 20,
    minSubtotal: 100000,
    maxDiscount: 25000,
    label: 'Diskon 20% maks. Rp 25rb',
  },
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'esp-double',
    name: 'Double Espresso',
    category: 'Espresso Based',
    kind: 'black-coffee',
    basePrice: 22000,
    description: 'Ekstraksi ganda house blend Toraja & Gayo dengan krema keemasan tebal.',
    image: '/src/assets/images/coffee_espresso_crema_1796824298822.jpg',
    defaultTemp: 'Hot',
  },
  {
    id: 'esp-americano',
    name: 'Caffè Americano',
    category: 'Espresso Based',
    kind: 'black-coffee',
    basePrice: 25000,
    description: 'Espresso klasik berpadu air mineral panas atau dingin yang seimbang.',
    image: '/src/assets/images/coffee_espresso_crema_1796824298822.jpg',
    defaultTemp: 'Ice',
  },
  {
    id: 'esp-latte',
    name: 'Caffè Latte',
    category: 'Espresso Based',
    kind: 'milk-coffee',
    basePrice: 32000,
    description: 'Double ristretto lembut disatukan dengan microfoam susu segar pilihan.',
    image: '/src/assets/images/coffee_latte_art_1796824300468.jpg',
    defaultTemp: 'Hot',
    popular: true,
  },
  {
    id: 'sig-gula-aren',
    name: 'Es Kopi Susu Gula Aren',
    category: 'Signature Milk Coffee',
    kind: 'milk-coffee',
    basePrice: 29000,
    description: 'Racikan khas gula aren organik, susu creamy, dan house blend espresso.',
    image: '/src/assets/images/coffee_iced_gula_aren_1796824300111.jpg',
    defaultTemp: 'Ice',
    popular: true,
  },
  {
    id: 'sig-butterscotch',
    name: 'Butterscotch Sea Salt Latte',
    category: 'Signature Milk Coffee',
    kind: 'milk-coffee',
    basePrice: 36000,
    description: 'Karamel butterscotch hangat dipadukan krim sea salt gurih dan espresso.',
    image: '/src/assets/images/coffee_iced_gula_aren_1796824300111.jpg',
    defaultTemp: 'Ice',
    popular: true,
  },
  {
    id: 'sig-caramel-macchiato',
    name: 'Caramel Oat Macchiato',
    category: 'Signature Milk Coffee',
    kind: 'milk-coffee',
    basePrice: 35000,
    description: 'Lapisan susu beraroma vanila dengan saus karamel bakar dan espresso.',
    image: '/src/assets/images/coffee_latte_art_1796824300468.jpg',
    defaultTemp: 'Hot',
  },
  {
    id: 'non-matcha',
    name: 'Ceremonial Uji Matcha',
    category: 'Non-Coffee',
    kind: 'non-coffee',
    basePrice: 35000,
    description: 'Matcha Jepang grade seremonial dikocok manual dengan chasen bambu.',
    image: '/src/assets/images/coffee_matcha_iced_1796824301709.jpg',
    defaultTemp: 'Ice',
    popular: true,
  },
  {
    id: 'non-hojicha',
    name: 'Roasted Hojicha Latte',
    category: 'Non-Coffee',
    kind: 'non-coffee',
    basePrice: 34000,
    description: 'Teh hijau panggang beraroma kacang panggang yang lembut dan rendah kafein.',
    image: '/src/assets/images/coffee_matcha_iced_1796824301709.jpg',
    defaultTemp: 'Hot',
  },
  {
    id: 'non-chocolate',
    name: 'Belgian Dark Chocolate',
    category: 'Non-Coffee',
    kind: 'non-coffee',
    basePrice: 33000,
    description: 'Cokelat hitam 70% pekat berpadu susu hangat yang kaya dan menenangkan.',
    image: '/src/assets/images/coffee_latte_art_1796824300468.jpg',
    defaultTemp: 'Hot',
  },
  {
    id: 'man-v60-gayo',
    name: 'V60 Single Origin Gayo',
    category: 'Manual Brew & Pastry',
    kind: 'black-coffee',
    basePrice: 34000,
    description: 'Seduhan manual V60 biji Aceh Gayo proses natural dengan notes beri & kakao.',
    image: '/src/assets/images/coffee_manual_brew_v60_1796824300127.jpg',
    defaultTemp: 'Hot',
  },
  {
    id: 'man-japanese-iced',
    name: 'Japanese Iced Pour Over',
    category: 'Manual Brew & Pastry',
    kind: 'black-coffee',
    basePrice: 36000,
    description: 'Filter coffee diseduh langsung di atas es untuk kesegaran aroma floral.',
    image: '/src/assets/images/coffee_manual_brew_v60_1796824300127.jpg',
    defaultTemp: 'Ice',
  },
  {
    id: 'pas-almond-croissant',
    name: 'Almond Butter Croissant',
    category: 'Manual Brew & Pastry',
    kind: 'pastry',
    basePrice: 28000,
    description: 'Croissant berlapis renyah dengan isian frangipane dan irisan almon panggang.',
    image: '/src/assets/images/pastry_almond_croissant_1796824301377.jpg',
    defaultTemp: 'Hot',
    popular: true,
  },
];

export function calculateUnitPrice(
  menuItem: MenuItem,
  size: SizeOption,
  milk: MilkOption,
  toppings: ToppingOption[]
): number {
  const sizeAdd = SIZE_PRICES[size] ?? 0;
  // Milk surcharge only applies when switching to Oat Milk (or Fresh Milk on black coffee if chosen? Let's keep Oat Milk +8000, Fresh Milk +0 for clean clarity)
  const milkAdd =
    menuItem.kind === 'pastry' ? 0 : MILK_PRICES[milk] ?? 0;
  const toppingsAdd = toppings.reduce((acc, t) => acc + t.price, 0);
  return menuItem.basePrice + sizeAdd + milkAdd + toppingsAdd;
}

export function createInitialTransactions(): Transaction[] {
  const now = new Date();
  const makeTodayTime = (hoursAgo: number, minsAgo: number) => {
    const d = new Date(now);
    d.setHours(Math.max(8, d.getHours() - hoursAgo), Math.max(0, d.getMinutes() - minsAgo), 0, 0);
    return d.toISOString();
  };

  const gulaAren = MENU_ITEMS[3];
  const croissant = MENU_ITEMS[11];
  const matcha = MENU_ITEMS[6];
  const v60 = MENU_ITEMS[9];
  const latte = MENU_ITEMS[2];

  return [
    {
      id: 'TRX-SENJA-001',
      createdAt: makeTodayTime(3, 15),
      orderType: 'Dine-in',
      tableNumber: '04',
      items: [
        {
          cartId: 'seed-1a',
          menuItem: gulaAren,
          quantity: 2,
          unitPrice: 29000,
          customization: {
            size: 'Regular',
            temp: 'Ice',
            sugar: 'Less Sugar',
            milk: 'Fresh Milk',
            toppings: [],
            note: '',
          },
        },
        {
          cartId: 'seed-1b',
          menuItem: croissant,
          quantity: 1,
          unitPrice: 28000,
          customization: {
            size: 'Regular',
            temp: 'Hot',
            sugar: 'Normal',
            milk: 'Tanpa Susu',
            toppings: [],
            note: 'Hangatkan sebentar',
          },
        },
      ],
      subtotal: 86000,
      discountAmount: 0,
      taxAmount: 8600,
      totalAmount: 94600,
      paymentMethod: 'QRIS',
    },
    {
      id: 'TRX-SENJA-002',
      createdAt: makeTodayTime(2, 5),
      orderType: 'Takeaway',
      items: [
        {
          cartId: 'seed-2a',
          menuItem: matcha,
          quantity: 1,
          unitPrice: 49000,
          customization: {
            size: 'Large',
            temp: 'Ice',
            sugar: 'Less Sugar',
            milk: 'Oat Milk',
            toppings: [],
            note: '',
          },
        },
        {
          cartId: 'seed-2b',
          menuItem: latte,
          quantity: 1,
          unitPrice: 32000,
          customization: {
            size: 'Regular',
            temp: 'Hot',
            sugar: 'No Sugar',
            milk: 'Fresh Milk',
            toppings: [],
            note: '',
          },
        },
      ],
      subtotal: 81000,
      promoCode: 'KOPI10',
      discountAmount: 8100,
      taxAmount: 7290,
      totalAmount: 80190,
      paymentMethod: 'Tunai',
      cashReceived: 100000,
      changeAmount: 19810,
    },
    {
      id: 'TRX-SENJA-003',
      createdAt: makeTodayTime(0, 42),
      orderType: 'Pickup',
      orderNote: 'Gula dipisah untuk V60',
      items: [
        {
          cartId: 'seed-3a',
          menuItem: v60,
          quantity: 1,
          unitPrice: 34000,
          customization: {
            size: 'Regular',
            temp: 'Hot',
            sugar: 'No Sugar',
            milk: 'Tanpa Susu',
            toppings: [],
            note: '',
          },
        },
        {
          cartId: 'seed-3b',
          menuItem: gulaAren,
          quantity: 1,
          unitPrice: 34000,
          customization: {
            size: 'Regular',
            temp: 'Ice',
            sugar: 'Normal',
            milk: 'Fresh Milk',
            toppings: [{ id: 'caramel-sauce', name: 'Caramel Sauce', price: 5000 }],
            note: '',
          },
        },
      ],
      subtotal: 68000,
      discountAmount: 0,
      taxAmount: 6800,
      totalAmount: 74800,
      paymentMethod: 'E-Wallet',
      eWalletProvider: 'GoPay',
    },
  ];
}
