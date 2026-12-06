import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface SavedAddress {
  id: string;
  type: string;
  name: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  pin: string;
  isDefault: boolean;
}

export interface OrderItem {
  id: string;
  name: string;
  brand: string;
  price: string;
  size: string;
  color: string;
  qty: number;
  image: string;
}

export interface UserOrder {
  id: string;
  date: string;
  status: string;
  statusColor: string;
  step: number;
  deliveryAddress: string;
  paymentMethod: string;
  items: OrderItem[];
  total: string;
}

export interface NotificationPrefs {
  orders: boolean;
  drops: boolean;
  dnaAlerts: boolean;
  security: boolean;
}

export interface CouponDefinition {
  code: string;
  label: string;
  type: 'flat' | 'percent' | 'shipping';
  value: number;
  minTotal?: number;
}

export const STORE_COUPONS: CouponDefinition[] = [
  { code: 'DRIP500', label: '₹500 off orders above ₹2,000', type: 'flat', value: 500, minTotal: 2000 },
  { code: 'DRIP15', label: '15% off storewide', type: 'percent', value: 15 },
  { code: 'DRIP10', label: '10% styling discount', type: 'percent', value: 10 },
  { code: 'EXPRESSFREE', label: 'Complimentary Express Delivery', type: 'shipping', value: 0 },
];

export function calculateCouponDiscount(subtotal: number, code: string | null): number {
  if (!code || subtotal <= 0) return 0;
  const match = STORE_COUPONS.find((c) => c.code === code.trim().toUpperCase());
  if (!match) return 0;
  if (match.minTotal && subtotal < match.minTotal) return 0;
  if (match.type === 'flat') return Math.min(subtotal, match.value);
  if (match.type === 'percent') return Math.round(subtotal * (match.value / 100));
  return 0;
}

interface UserStore {
  wishlistIds: string[];
  toggleWishlist: (id: string) => void;
  addToWishlist: (id: string) => void;
  removeFromWishlist: (id: string) => void;

  addresses: SavedAddress[];
  addAddress: (addr: Omit<SavedAddress, 'id' | 'isDefault'>) => SavedAddress;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;

  orders: UserOrder[];
  addOrder: (order: UserOrder) => void;

  coins: number;
  unlockedCodes: string[];
  unlockReward: (code: string, cost: number) => boolean;

  profileName: string;
  setProfileName: (name: string) => void;

  notificationPrefs: NotificationPrefs;
  setNotificationPrefs: (prefs: NotificationPrefs) => void;

  twoFactorEnabled: boolean;
  setTwoFactorEnabled: (val: boolean) => void;

  newsletterSubscribed: boolean;
  setNewsletterSubscribed: (val: boolean) => void;
}

const INITIAL_ADDRESSES: SavedAddress[] = [
  {
    id: 'addr-1',
    type: 'Home',
    name: 'Yoo Jae-Suk',
    phone: '+91 98765 43210',
    street: 'H-12, Sector 15',
    city: 'Gurugram',
    state: 'Haryana',
    pin: '122001',
    isDefault: true,
  },
  {
    id: 'addr-2',
    type: 'Office',
    name: 'Yoo Jae-Suk',
    phone: '+91 99999 88888',
    street: 'Drip Labs, DLF Cyber City, Tower C',
    city: 'Gurugram',
    state: 'Haryana',
    pin: '122002',
    isDefault: false,
  },
];

const INITIAL_ORDERS: UserOrder[] = [
  {
    id: 'DRIP-9843A',
    date: 'June 20, 2026',
    status: 'In Transit',
    statusColor: 'text-blue-500 bg-blue-50 border-blue-100',
    step: 2,
    deliveryAddress: 'Yoo Jae-Suk, H-12, Sector 15, Gurugram, HR, 122001',
    paymentMethod: 'Razorpay UPI',
    items: [
      {
        id: 'bh-buck-bk',
        name: 'BUCK-BK Premium Tee',
        brand: 'The Bear House',
        price: '₹ 1,699',
        size: 'M',
        color: 'Default',
        qty: 1,
        image: 'https://cdn.shopify.com/s/files/1/0517/2939/9964/files/TSH-BUCK-BK_1.webp?v=1782989758',
      },
      {
        id: 'bh-elbrus-1',
        name: 'ELBRUS Leather Low',
        brand: 'The Bear House',
        price: '₹ 2,799',
        size: 'UK 9',
        color: 'Cream',
        qty: 1,
        image: 'https://cdn.shopify.com/s/files/1/0517/2939/9964/files/SHO-ELBRUS-CR-CREAM_7.jpg?v=1762341563',
      },
    ],
    total: '₹ 4,498',
  },
];

export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      wishlistIds: ['bh-buck-bk', 'bh-pexo-gr', 'bh-jerem-gr', 'bh-elbrus-1'],

      toggleWishlist: (id) =>
        set((state) => ({
          wishlistIds: state.wishlistIds.includes(id)
            ? state.wishlistIds.filter((item) => item !== id)
            : [...state.wishlistIds, id],
        })),

      addToWishlist: (id) =>
        set((state) => ({
          wishlistIds: state.wishlistIds.includes(id) ? state.wishlistIds : [...state.wishlistIds, id],
        })),

      removeFromWishlist: (id) =>
        set((state) => ({
          wishlistIds: state.wishlistIds.filter((item) => item !== id),
        })),

      addresses: INITIAL_ADDRESSES,

      addAddress: (addr) => {
        const newAddress: SavedAddress = {
          id: `addr-${Date.now()}`,
          ...addr,
          isDefault: get().addresses.length === 0,
        };
        set((state) => ({ addresses: [...state.addresses, newAddress] }));
        return newAddress;
      },

      deleteAddress: (id) =>
        set((state) => {
          const remaining = state.addresses.filter((a) => a.id !== id);
          if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
            remaining[0] = { ...remaining[0], isDefault: true };
          }
          return { addresses: remaining };
        }),

      setDefaultAddress: (id) =>
        set((state) => ({
          addresses: state.addresses.map((a) => ({ ...a, isDefault: a.id === id })),
        })),

      orders: INITIAL_ORDERS,

      addOrder: (order) =>
        set((state) => ({
          orders: [order, ...state.orders],
        })),

      coins: 240,
      unlockedCodes: [],

      unlockReward: (code, cost) => {
        const state = get();
        if (state.unlockedCodes.includes(code)) return true;
        if (state.coins < cost) return false;
        set({
          coins: state.coins - cost,
          unlockedCodes: [...state.unlockedCodes, code],
        });
        return true;
      },

      profileName: '',
      setProfileName: (profileName) => set({ profileName }),

      notificationPrefs: {
        orders: true,
        drops: true,
        dnaAlerts: false,
        security: true,
      },
      setNotificationPrefs: (notificationPrefs) => set({ notificationPrefs }),

      twoFactorEnabled: false,
      setTwoFactorEnabled: (twoFactorEnabled) => set({ twoFactorEnabled }),

      newsletterSubscribed: false,
      setNewsletterSubscribed: (newsletterSubscribed) => set({ newsletterSubscribed }),
    }),
    {
      name: 'drip-user-preferences-v1',
    }
  )
);
