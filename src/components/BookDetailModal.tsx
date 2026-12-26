import React, { useEffect, useState } from 'react';
import { Check, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { formatCurrency, type Book } from '../types/bookstore';
import { BookCover } from './BookCover';

interface BookDetailModalProps {
  book: Book | null;
  onClose: () => void;
  onAddToCart: (book: Book, qty: number) => void;
}

export const BookDetailModal: React.FC<BookDetailModalProps> = ({
  book,
  onClose,
  onAddToCart,
}) => {
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setQty(1);
    setAdded(false);
  }, [book?.id]);

  useEffect(() => {
    if (!book) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [book, onClose]);

  if (!book) return null;

  const maxQty = Math.max(1, Math.min(20, book.stock));

  const handleAdd = () => {
    if (book.stock <= 0) return;
    onAddToCart(book, qty);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-white border border-[#E2E2E2] shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar ficha del libro"
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white text-black border border-[#E2E2E2] hover:bg-[#F6F6F6] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-5 bg-[#F6F6F6]">
            <BookCover book={book} className="h-full min-h-[280px] md:min-h-[460px] w-full" />
          </div>

          <div className="md:col-span-7 flex flex-col justify-between p-6 sm:p-8">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#545454]">
                <span>{book.category}</span>
                <span aria-hidden="true">·</span>
                <span>{book.publisher}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">{book.year}</span>
              </div>

              <h2
                id="pdp-title"
                className="mt-2 font-display text-3xl font-bold leading-tight text-black pr-8"
              >
                {book.title}
              </h2>
              <p className="mt-1 text-base font-medium text-[#545454]">{book.author}</p>

              <p className="mt-5 font-mono-num text-3xl font-bold text-black">
                {formatCurrency(book.price)}
              </p>
              <p className="mt-1 text-xs font-medium text-[#545454]">
                {book.stock > 6
                  ? `Disponible (${book.stock} unidades en stock)`
                  : book.stock > 0
                    ? `Últimas unidades (${book.stock} disponibles)`
                    : 'Temporalmente agotado'}
              </p>

              <p className="mt-6 text-sm leading-relaxed text-[#2B2B2B]">{book.description}</p>

              <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-[#E2E2E2] pt-5 text-xs">
                <div>
                  <dt className="text-[#545454]">Encuadernación</dt>
                  <dd className="mt-0.5 font-semibold text-black">{book.binding}</dd>
                </div>
                <div>
                  <dt className="text-[#545454]">Páginas</dt>
                  <dd className="mt-0.5 font-semibold font-mono-num text-black">
                    {book.pages} págs.
                  </dd>
                </div>
                <div>
                  <dt className="text-[#545454]">ISBN</dt>
                  <dd className="mt-0.5 font-semibold font-mono-num text-black">{book.isbn}</dd>
                </div>
                <div>
                  <dt className="text-[#545454]">Edición</dt>
                  <dd className="mt-0.5 font-semibold text-black">
                    {book.editionNote || 'Edición estándar'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 border-t border-[#E2E2E2] pt-6">
              <div className="flex items-center justify-between rounded-lg bg-[#F6F6F6] px-1 min-h-[44px] sm:w-32">
                <button
                  type="button"
                  aria-label="Reducir cantidad"
                  disabled={qty <= 1 || book.stock <= 0}
                  onClick={() => setQty((n) => Math.max(1, n - 1))}
                  className="flex h-10 w-10 items-center justify-center rounded-md text-black hover:bg-white disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-mono-num text-sm font-bold">{qty}</span>
                <button
                  type="button"
                  aria-label="Aumentar cantidad"
                  disabled={qty >= maxQty || book.stock <= 0}
                  onClick={() => setQty((n) => Math.min(maxQty, n + 1))}
                  className="flex h-10 w-10 items-center justify-center rounded-md text-black hover:bg-white disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={book.stock <= 0}
                onClick={handleAdd}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-black px-6 py-3 text-sm font-semibold text-white hover:bg-[#262626] disabled:bg-[#E2E2E2] disabled:text-[#6B6B6B] transition-colors min-h-[44px] cursor-pointer"
              >
                {added ? (
                  <>
                    <Check className="w-4 h-4" /> Añadido al carrito
                  </>
                ) : book.stock <= 0 ? (
                  'Agotado'
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    Añadir · {formatCurrency(book.price * qty)}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
