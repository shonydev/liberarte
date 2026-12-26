import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDownWideNarrow,
  ArrowRight,
  Check,
  Plus,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import {
  BOOK_CATEGORIES,
  FREE_SHIPPING_THRESHOLD,
  formatCurrency,
  type Book,
  type BookCategory,
  type SortOption,
} from '../types/bookstore';
import { BookCover } from './BookCover';
import { PWAInstallButton } from './PWAInstallButton';

interface BentoCatalogProps {
  books: Book[];
  cartCount: number;
  onOpenCart: () => void;
  onSelectBook: (book: Book) => void;
  onAddToCart: (book: Book) => void;
  loading: boolean;
}

export const BentoCatalog: React.FC<BentoCatalogProps> = ({
  books,
  cartCount,
  onOpenCart,
  onSelectBook,
  onAddToCart,
  loading,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'Todas' | BookCategory>('Todas');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [searchTerm, setSearchTerm] = useState('');
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const catalogRef = useRef<HTMLElement>(null);

  const spotlightBook = useMemo(() => {
    return (
      books.find((b) => b.coverUrl.startsWith('/assets/aistudio/')) ??
      books.find((b) => b.featured) ??
      books[0]
    );
  }, [books]);

  const filteredBooks = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const base = books.filter((book) => {
      if (selectedCategory !== 'Todas' && book.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.isbn.toLowerCase().includes(q) ||
        book.category.toLowerCase().includes(q) ||
        book.publisher.toLowerCase().includes(q)
      );
    });

    const sorted = [...base];
    switch (sortBy) {
      case 'price_asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
        sorted.sort((a, b) => {
          if (a.isNew !== b.isNew) return a.isNew ? -1 : 1;
          return b.year - a.year;
        });
        break;
      case 'featured':
      default:
        sorted.sort((a, b) => {
          const aUploaded = a.coverUrl.startsWith('/assets/aistudio/') ? 1 : 0;
          const bUploaded = b.coverUrl.startsWith('/assets/aistudio/') ? 1 : 0;
          if (aUploaded !== bUploaded) return bUploaded - aUploaded;
          if (a.featured !== b.featured) return a.featured ? -1 : 1;
          return b.year - a.year;
        });
        break;
    }
    return sorted;
  }, [books, selectedCategory, searchTerm, sortBy]);

  const handleQuickAdd = (e: React.MouseEvent, book: Book) => {
    e.stopPropagation();
    if (book.stock <= 0) return;
    onAddToCart(book);
    setRecentlyAddedId(book.id);
    window.setTimeout(() => {
      setRecentlyAddedId((curr) => (curr === book.id ? null : curr));
    }, 1100);
  };

  const resetFilters = () => {
    setSelectedCategory('Todas');
    setSearchTerm('');
    setSortBy('featured');
  };

  return (
    <div className="space-y-10 pb-16">
      {/* Main hero without any navigation bar */}
      <section className="bg-black text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 pb-10 sm:pt-8 sm:pb-12">
          {/* Minimal brand + cart action row */}
          <div className="flex items-center justify-between gap-4 pb-8 sm:pb-10">
            <span className="font-display text-2xl font-bold tracking-[-0.03em] text-white">
              Liberarte
            </span>
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Abrir carrito (${cartCount} artículos)`}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-[#E2E2E2] transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-black focus-visible:ring-white"
            >
              <ShoppingBag className="h-4 w-4 shrink-0" />
              <span>Carrito</span>
              <span className="font-mono-num">({cartCount})</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-xs font-medium tracking-[0.04em] text-[#BDBDBD]">
                Librería online · Precios en pesos chilenos (CLP)
              </p>
              <h1 className="mt-3 font-display text-[clamp(2.2rem,4.4vw,3.75rem)] font-bold leading-[1.04] tracking-[-0.03em] text-white">
                Grandes libros, directo a tu casa
              </h1>
              <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-[#CCCCCC]">
                Clásicos universales, literatura latinoamericana y no ficción imprescindible con valores reales de Chile. Despacho gratis desde {formatCurrency(FREE_SHIPPING_THRESHOLD)}.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => catalogRef.current?.scrollIntoView({ behavior: 'smooth' })}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-black hover:bg-[#E2E2E2] transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
                >
                  Ver catálogo
                  <ArrowRight className="w-4 h-4" />
                </button>
                <PWAInstallButton variant="inverted" />
              </div>
            </div>

            {spotlightBook && (
              <div
                onClick={() => onSelectBook(spotlightBook)}
                className="lg:col-span-5 group flex items-center gap-4 sm:gap-5 rounded-2xl bg-[#F6F6F6] p-4 sm:p-5 text-black cursor-pointer transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="w-28 sm:w-36 aspect-[3/4] shrink-0 overflow-hidden rounded-lg bg-white">
                  <BookCover book={spotlightBook} className="h-full w-full p-2" />
                </div>
                <div className="flex flex-1 flex-col justify-between min-w-0">
                  <div>
                    <p className="text-[11px] font-medium text-[#545454]">
                      Destacado · {spotlightBook.publisher}
                    </p>
                    <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold leading-tight text-black">
                      {spotlightBook.title}
                    </h2>
                    <p className="mt-0.5 text-sm font-medium text-[#545454]">
                      {spotlightBook.author}
                    </p>
                    {spotlightBook.editionNote && (
                      <p className="mt-2 text-xs text-[#545454]">{spotlightBook.editionNote}</p>
                    )}
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-num text-lg font-bold text-black">
                      {formatCurrency(spotlightBook.price)}
                    </span>
                    <button
                      type="button"
                      disabled={spotlightBook.stock <= 0}
                      onClick={(e) => handleQuickAdd(e, spotlightBook)}
                      className="inline-flex items-center gap-1 rounded-lg bg-black px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#262626] disabled:opacity-40 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {recentlyAddedId === spotlightBook.id ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> Añadido
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" /> Añadir
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Filter & Sort Toolbar + 2-Column Book Grid */}
      <section ref={catalogRef} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col gap-4 border-b border-[#E2E2E2] pb-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#545454]" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por título, autor o ISBN..."
                aria-label="Buscar libros"
                className="w-full rounded-lg bg-[#F6F6F6] border border-transparent py-2.5 pl-10 pr-9 text-sm text-black placeholder:text-[#6B6B6B] focus:bg-white focus:border-black focus:outline-none min-h-[42px]"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-md text-[#545454] hover:bg-[#E2E2E2]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between md:justify-end gap-4">
              <span className="text-xs text-[#545454] whitespace-nowrap font-mono-num">
                {filteredBooks.length} {filteredBooks.length === 1 ? 'libro' : 'libros'}
              </span>
              <div className="relative flex items-center">
                <ArrowDownWideNarrow className="pointer-events-none absolute left-3 h-4 w-4 text-black" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Ordenar libros"
                  className="rounded-lg bg-[#F6F6F6] border border-transparent py-2.5 pl-9 pr-8 text-sm font-medium text-black focus:bg-white focus:border-black focus:outline-none min-h-[42px] cursor-pointer"
                >
                  <option value="featured">Destacados</option>
                  <option value="price_asc">Precio: menor a mayor</option>
                  <option value="price_desc">Precio: mayor a menor</option>
                  <option value="newest">Novedades</option>
                </select>
              </div>
            </div>
          </div>

          <div
            className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1"
            role="tablist"
            aria-label="Filtrar por categoría"
          >
            {(['Todas', ...BOOK_CATEGORIES] as const).map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 min-h-[36px] transition-colors cursor-pointer ${
                    active
                      ? 'bg-black text-white'
                      : 'bg-[#F3F3F3] text-[#333333] hover:bg-[#E2E2E2]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-3.5 sm:gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-72 sm:h-64 rounded-2xl bg-[#F6F6F6] animate-pulse" />
            ))}
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="rounded-2xl bg-[#F6F6F6] px-6 py-16 text-center">
            <h2 className="font-display text-2xl font-bold text-black">
              No encontramos libros
            </h2>
            <p className="mt-2 text-sm text-[#545454]">
              Prueba otra categoría o borra el texto de búsqueda para ver todo el catálogo.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 rounded-lg bg-black px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#262626] transition-colors cursor-pointer"
            >
              Ver todos los libros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:gap-6">
            {filteredBooks.map((book) => {
              const isAdded = recentlyAddedId === book.id;
              return (
                <article
                  key={book.id}
                  onClick={() => onSelectBook(book)}
                  className="group flex flex-col lg:grid lg:grid-cols-12 rounded-2xl border border-[#E2E2E2] bg-white overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-black/40 hover:shadow-[0_12px_28px_-18px_rgba(0,0,0,0.28)] cursor-pointer"
                >
                  <div className="lg:col-span-5 aspect-[3/4] lg:aspect-auto lg:min-h-[260px] w-full bg-[#F6F6F6]">
                    <BookCover book={book} className="h-full w-full" />
                  </div>

                  <div className="lg:col-span-7 flex flex-1 flex-col justify-between p-3.5 sm:p-5 lg:p-6">
                    <div>
                      <p className="text-[11px] text-[#545454] truncate">
                        {book.category} · {book.publisher}
                      </p>
                      <h2 className="mt-1 font-display text-[15px] sm:text-lg lg:text-xl font-bold leading-snug text-black line-clamp-2">
                        {book.title}
                      </h2>
                      <p className="mt-0.5 text-xs sm:text-sm font-medium text-[#545454] truncate">
                        {book.author}
                      </p>
                      <p className="hidden lg:block mt-3 text-xs leading-relaxed text-[#545454] line-clamp-3">
                        {book.description}
                      </p>
                      <p className="hidden sm:block mt-2 text-[11px] text-[#6B6B6B]">
                        {book.binding} · {book.pages} págs.
                      </p>
                    </div>

                    <div className="mt-3 sm:mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 border-t border-[#EEEEEE] pt-3">
                      <div className="min-w-0">
                        <span className="font-mono-num text-[15px] sm:text-lg font-bold text-black">
                          {formatCurrency(book.price)}
                        </span>
                        {book.stock <= 0 ? (
                          <p className="text-[11px] font-medium text-[#B91C1C]">Agotado</p>
                        ) : book.stock <= 6 ? (
                          <p className="text-[11px] text-[#545454]">Últimos {book.stock}</p>
                        ) : null}
                      </div>

                      <button
                        type="button"
                        disabled={book.stock <= 0}
                        onClick={(e) => handleQuickAdd(e, book)}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-lg bg-black px-3 sm:px-4 py-2 text-xs font-semibold text-white hover:bg-[#262626] disabled:bg-[#E2E2E2] disabled:text-[#6B6B6B] transition-colors whitespace-nowrap shrink-0 min-h-[38px] cursor-pointer"
                      >
                        {isAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Añadido
                          </>
                        ) : book.stock <= 0 ? (
                          'Agotado'
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" /> Añadir
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-[#E2E2E2] pt-10">
          <div>
            <h3 className="font-display text-base font-bold text-black">
              Despacho a todo Chile
            </h3>
            <p className="mt-1.5 text-sm text-[#545454] leading-relaxed">
              Envío gratuito en compras desde {formatCurrency(FREE_SHIPPING_THRESHOLD)}. Embalaje firme para que tus libros lleguen impecables.
            </p>
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-black">
              Pasarela de pago segura
            </h3>
            <p className="mt-1.5 text-sm text-[#545454] leading-relaxed">
              Paga en CLP con tarjeta, transferencia bancaria o contra entrega. Nunca almacenamos datos sensibles de tu tarjeta.
            </p>
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-black">
              App instalable (PWA)
            </h3>
            <p className="mt-1.5 text-sm text-[#545454] leading-relaxed">
              Agrega Liberarte a tu pantalla de inicio para entrar directo al catálogo incluso con conexión inestable.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
