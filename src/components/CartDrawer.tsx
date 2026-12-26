import React, { useEffect } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import {
  FLAT_SHIPPING_FEE,
  FREE_SHIPPING_THRESHOLD,
  formatCurrency,
  type CartItem,
} from '../types/bookstore';
import { BookCover } from './BookCover';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (bookId: string, quantity: number) => void;
  onRemoveItem: (bookId: string) => void;
  onCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.book.price * item.quantity, 0);
  const shipping = items.length === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  const total = subtotal + shipping;
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Carrito de compras"
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl border-l border-[#E2E2E2]"
      >
        <div className="flex items-center justify-between border-b border-[#E2E2E2] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-black" />
            <h2 className="font-display text-xl font-bold text-black">Tu carrito</h2>
            <span className="font-mono-num text-xs text-[#545454]">
              ({items.reduce((s, i) => s + i.quantity, 0)})
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar carrito"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#545454] hover:bg-[#F6F6F6] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {items.length > 0 && (
          <div className="border-b border-[#E2E2E2] bg-[#F6F6F6] px-6 py-3.5">
            <p className="text-xs text-black font-medium">
              {remainingForFree === 0
                ? 'Tienes despacho gratuito en tu pedido.'
                : `Te faltan ${formatCurrency(remainingForFree)} para despacho gratuito.`}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E2E2]">
              <div
                className="h-full rounded-full bg-black transition-transform duration-300 origin-left"
                style={{ transform: `scaleX(${progressPct / 100})` }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="h-8 w-8 text-[#BDBDBD]" />
              <h3 className="mt-4 font-display text-xl font-bold text-black">
                Tu carrito está vacío
              </h3>
              <p className="mt-1.5 max-w-xs text-sm text-[#545454]">
                Agrega tus libros favoritos para calcular el envío y finalizar tu compra en CLP.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 rounded-lg bg-black px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#262626] cursor-pointer"
              >
                Seguir explorando
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#EEEEEE]">
              {items.map(({ book, quantity }) => (
                <li key={book.id} className="flex gap-4 py-4">
                  <div className="h-24 w-18 shrink-0 overflow-hidden rounded-md bg-[#F6F6F6]">
                    <BookCover book={book} compact className="h-full w-full" />
                  </div>
                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-display text-sm font-bold text-black truncate">
                          {book.title}
                        </h3>
                        <p className="text-xs text-[#545454] truncate">{book.author}</p>
                      </div>
                      <button
                        type="button"
                        aria-label={`Eliminar ${book.title}`}
                        onClick={() => onRemoveItem(book.id)}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#545454] hover:bg-[#F6F6F6] hover:text-[#B91C1C] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-md bg-[#F6F6F6]">
                        <button
                          type="button"
                          aria-label="Disminuir cantidad"
                          onClick={() => onUpdateQuantity(book.id, quantity - 1)}
                          className="flex h-8 w-8 items-center justify-center text-black hover:bg-[#E2E2E2] rounded-l-md cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center font-mono-num text-xs font-bold">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Aumentar cantidad"
                          disabled={quantity >= Math.min(20, book.stock)}
                          onClick={() => onUpdateQuantity(book.id, quantity + 1)}
                          className="flex h-8 w-8 items-center justify-center text-black hover:bg-[#E2E2E2] disabled:opacity-35 rounded-r-md cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="font-mono-num text-sm font-bold text-black">
                        {formatCurrency(book.price * quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#E2E2E2] bg-[#F6F6F6] px-6 py-5 space-y-4">
            <dl className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#545454]">
                <dt>Subtotal</dt>
                <dd className="font-mono-num">{formatCurrency(subtotal)}</dd>
              </div>
              <div className="flex justify-between text-[#545454]">
                <dt>Despacho</dt>
                <dd className="font-mono-num">
                  {shipping === 0 ? 'Gratis' : formatCurrency(shipping)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[#E2E2E2] pt-2.5 text-base font-bold text-black">
                <dt>Total (CLP)</dt>
                <dd className="font-mono-num">{formatCurrency(total)}</dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={onCheckout}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-[#262626] transition-colors min-h-[46px] cursor-pointer"
            >
              Ir a pagar
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
