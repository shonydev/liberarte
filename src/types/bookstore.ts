export const BOOK_CATEGORIES = [
  'Clásicos',
  'Ficción',
  'No ficción',
  'Ensayo',
  'Poesía',
  'Historia',
  'Ciencia',
  'Diseño',
  'Arquitectura',
] as const;

export type BookCategory = (typeof BOOK_CATEGORIES)[number];

export const BOOK_BINDINGS = [
  'Tapa blanda',
  'Tapa dura',
  'Tapa dura en tela',
  'Tapa dura con sobrecubierta',
  'Rústica cosida',
  'Edición especial',
] as const;

export type BookBinding = (typeof BOOK_BINDINGS)[number];

export const COVER_TONES = [
  'charcoal',
  'slate',
  'midnight',
  'stone',
  'sage',
  'linen',
] as const;

export type CoverTone = (typeof COVER_TONES)[number];

export type PaymentMethod = 'card' | 'transfer' | 'cod';
export type PaymentStatus = 'authorized' | 'pending_cod';
export type OrderStatus = 'paid' | 'preparing' | 'shipped' | 'cancelled';

export const ADMIN_EMAIL = 'shonydev.contacto@gmail.com';

export const VALIDATION_LIMITS = {
  titleMax: 140,
  authorMax: 120,
  isbnMin: 4,
  isbnMax: 32,
  publisherMax: 80,
  descriptionMax: 1200,
  coverUrlMax: 300,
  editionNoteMax: 80,
  priceMax: 500000,
  stockMax: 10000,
  pagesMax: 5000,
  yearMin: 1450,
  yearMax: 2100,
  customerNameMin: 2,
  customerNameMax: 120,
  emailMax: 160,
  addressMin: 4,
  addressMax: 200,
  cityMin: 2,
  cityMax: 80,
  postalMin: 3,
  postalMax: 16,
  maxItemQuantity: 20,
} as const;

export const ISBN_REGEX = /^[0-9X-]+$/;
export const POSTAL_REGEX = /^[a-zA-Z0-9\- ]+$/;
export const ORDER_NUMBER_REGEX = /^(LIB|ALM)-[0-9]{4,10}$/;

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  category: BookCategory;
  price: number;
  stock: number;
  pages: number;
  publisher: string;
  year: number;
  binding: BookBinding;
  description: string;
  coverUrl: string;
  coverTone: CoverTone;
  featured: boolean;
  isNew: boolean;
  editionNote: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  isLocalSeed?: boolean;
}

export type BookFormValues = Omit<Book, 'id' | 'createdAt' | 'updatedAt' | 'isLocalSeed'>;

export interface CartItem {
  book: Book;
  quantity: number;
}

export interface OrderItem {
  id?: string;
  orderId: string;
  bookId: string;
  title: string;
  author: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  city: string;
  postalCode: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentRef: string;
  cardBrand: string;
  cardLast4: string;
  subtotal: number;
  shipping: number;
  total: number;
  itemCount: number;
  status: OrderStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserProfile {
  displayName: string;
  email: string;
  defaultAddress: string;
  defaultCity: string;
  defaultPostalCode: string;
  updatedAt?: unknown;
}

export type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'newest';
export type AppView = 'catalog' | 'new' | 'orders' | 'admin';

export const FREE_SHIPPING_THRESHOLD = 45000;
export const FLAT_SHIPPING_FEE = 3990;

export function isValidSafeCoverUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.length > VALIDATION_LIMITS.coverUrlMax) return false;
  return (
    trimmed.startsWith('/assets/aistudio/') ||
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('https://')
  );
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

export function slugifyBookId(title: string): string {
  const clean = title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return clean || `libro-${Date.now()}`;
}

export function validateLuhn(cardNumber: string): boolean {
  const digits = cardNumber.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = parseInt(digits.charAt(i), 10);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function detectCardBrand(cardNumber: string): string {
  const digits = cardNumber.replace(/\D/g, '');
  if (/^4/.test(digits)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'Mastercard';
  if (/^3[47]/.test(digits)) return 'Amex';
  return 'Tarjeta';
}

export function getStatusLabel(status: OrderStatus): string {
  switch (status) {
    case 'paid':
      return 'Pagado';
    case 'preparing':
      return 'En preparación';
    case 'shipped':
      return 'Enviado';
    case 'cancelled':
      return 'Cancelado';
  }
}

export function getTimestampMs(value: unknown): number {
  if (!value) return 0;
  if (typeof value === 'object' && value !== null && 'toMillis' in value) {
    const fn = (value as { toMillis?: () => number }).toMillis;
    if (typeof fn === 'function') return fn();
  }
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'string' || typeof value === 'number') {
    const ms = new Date(value).getTime();
    return Number.isNaN(ms) ? 0 : ms;
  }
  return 0;
}
