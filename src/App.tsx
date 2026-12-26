import { useEffect, useMemo, useState } from 'react';
import { BentoCatalog } from './components/BentoCatalog';
import { BookDetailModal } from './components/BookDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { INITIAL_BOOKS } from './data/seedCatalog';
import type { Book, CartItem } from './types/bookstore';

const CART_STORAGE_KEY = 'liberarte_cart_v1';

interface PersistedCartEntry {
  bookId: string;
  quantity: number;
}

function readPersistedCart(): PersistedCartEntry[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is PersistedCartEntry =>
        typeof entry === 'object' &&
        entry !== null &&
        typeof (entry as PersistedCartEntry).bookId === 'string' &&
        typeof (entry as PersistedCartEntry).quantity === 'number' &&
        (entry as PersistedCartEntry).quantity > 0,
    );
  } catch {
    return [];
  }
}

export default function App() {
  const [books, setBooks] = useState<Book[]>(INITIAL_BOOKS);
  const [cartEntries, setCartEntries] = useState<PersistedCartEntry[]>(() => readPersistedCart());
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartEntries));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartEntries]);

  const cartItems = useMemo<CartItem[]>(() => {
    const map = new Map(books.map((b) => [b.id, b]));
    return cartEntries
      .map((entry) => {
        const book = map.get(entry.bookId);
        if (!book) return null;
        return { book, quantity: Math.min(entry.quantity, Math.max(1, book.stock)) };
      })
      .filter((item): item is CartItem => item !== null && item.book.stock > 0);
  }, [books, cartEntries]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems],
  );

  const handleAddToCart = (book: Book, qty = 1) => {
    if (book.stock <= 0) return;
    setCartEntries((prev) => {
      const idx = prev.findIndex((e) => e.bookId === book.id);
      const maxAllowed = Math.min(20, book.stock);
      if (idx === -1) {
        return [...prev, { bookId: book.id, quantity: Math.min(maxAllowed, qty) }];
      }
      const next = [...prev];
      next[idx] = {
        ...next[idx],
        quantity: Math.min(maxAllowed, next[idx].quantity + qty),
      };
      return next;
    });
  };

  const handleUpdateCartQuantity = (bookId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveCartItem(bookId);
      return;
    }
    const book = books.find((b) => b.id === bookId);
    const maxAllowed = book ? Math.min(20, book.stock) : 20;
    setCartEntries((prev) =>
      prev.map((e) =>
        e.bookId === bookId ? { ...e, quantity: Math.min(maxAllowed, quantity) } : e,
      ),
    );
  };

  const handleRemoveCartItem = (bookId: string) => {
    setCartEntries((prev) => prev.filter((e) => e.bookId !== bookId));
  };

  const handleOrderConfirmed = (purchasedItems: CartItem[]) => {
    const qtyById = new Map(purchasedItems.map((i) => [i.book.id, i.quantity]));
    setBooks((prev) =>
      prev.map((b) => {
        const dec = qtyById.get(b.id) ?? 0;
        return dec > 0 ? { ...b, stock: Math.max(0, b.stock - dec) } : b;
      }),
    );
    setCartEntries([]);
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-white text-black">
        <main className="flex-1">
          <BentoCatalog
            books={books}
            cartCount={cartCount}
            onOpenCart={() => setCartOpen(true)}
            loading={false}
            onSelectBook={(book) => setSelectedBook(book)}
            onAddToCart={(book) => handleAddToCart(book, 1)}
          />
        </main>

        <footer className="border-t border-[#E2E2E2] bg-white">
          <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 py-6 text-xs text-[#545454]">
            <div className="flex items-center gap-3">
              <span className="font-display text-sm font-bold tracking-[-0.02em] text-black">
                Liberarte
              </span>
              <span aria-hidden="true">·</span>
              <span>Librería online · Chile (CLP)</span>
            </div>
            <PWAInstallButton variant="subtle" />
          </div>
        </footer>

        <BookDetailModal
          book={selectedBook}
          onClose={() => setSelectedBook(null)}
          onAddToCart={handleAddToCart}
        />

        <CartDrawer
          isOpen={cartOpen}
          items={cartItems}
          onClose={() => setCartOpen(false)}
          onUpdateQuantity={handleUpdateCartQuantity}
          onRemoveItem={handleRemoveCartItem}
          onCheckout={() => {
            setCartOpen(false);
            setCheckoutOpen(true);
          }}
        />

        <CheckoutModal
          isOpen={checkoutOpen}
          items={cartItems}
          onClose={() => setCheckoutOpen(false)}
          onOrderConfirmed={handleOrderConfirmed}
        />

        <OfflineIndicator />
      </div>
    </ErrorBoundary>
  );
}
