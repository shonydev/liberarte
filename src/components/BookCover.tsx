import React, { useState } from 'react';
import type { Book, CoverTone } from '../types/bookstore';

interface BookCoverProps {
  book: Pick<Book, 'title' | 'author' | 'publisher' | 'year' | 'category' | 'coverUrl' | 'coverTone'>;
  className?: string;
  compact?: boolean;
}

const TONE_STYLES: Record<
  CoverTone,
  { bg: string; text: string; muted: string; rule: string; accent: string }
> = {
  charcoal: {
    bg: 'bg-[#0D0D0D]',
    text: 'text-white',
    muted: 'text-[#B3B3B3]',
    rule: 'border-white/20',
    accent: '#FFFFFF',
  },
  slate: {
    bg: 'bg-[#1F1F1F]',
    text: 'text-white',
    muted: 'text-[#BFBFBF]',
    rule: 'border-white/20',
    accent: '#E5E5E5',
  },
  midnight: {
    bg: 'bg-[#111111]',
    text: 'text-[#F6F6F6]',
    muted: 'text-[#A3A3A3]',
    rule: 'border-white/18',
    accent: '#FFFFFF',
  },
  stone: {
    bg: 'bg-[#EFEFEF]',
    text: 'text-[#000000]',
    muted: 'text-[#545454]',
    rule: 'border-black/15',
    accent: '#000000',
  },
  sage: {
    bg: 'bg-[#E5E5E5]',
    text: 'text-[#000000]',
    muted: 'text-[#474747]',
    rule: 'border-black/15',
    accent: '#000000',
  },
  linen: {
    bg: 'bg-[#FAFAFA]',
    text: 'text-[#000000]',
    muted: 'text-[#545454]',
    rule: 'border-black/15',
    accent: '#000000',
  },
};

export const BookCover: React.FC<BookCoverProps> = ({ book, className = '', compact = false }) => {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = Boolean(book.coverUrl) && !imageFailed;
  const tone = TONE_STYLES[book.coverTone] ?? TONE_STYLES.charcoal;

  if (showImage) {
    const isUploadedCover = book.coverUrl.startsWith('/assets/aistudio/');
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden ${
          isUploadedCover ? 'bg-[#F6F6F6] p-3 sm:p-5' : 'bg-[#F0F0F0]'
        } ${className}`}
      >
        <img
          src={book.coverUrl}
          alt={`Portada de ${book.title} de ${book.author}`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImageFailed(true)}
          className={`transition-transform duration-300 ease-out group-hover:scale-[1.03] ${
            isUploadedCover
              ? 'h-full w-full object-contain mix-blend-multiply drop-shadow-[0_12px_20px_rgba(0,0,0,0.16)]'
              : 'h-full w-full object-cover object-center'
          }`}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center bg-[#F6F6F6] ${
        compact ? 'p-0' : 'p-3 sm:p-6'
      } ${className}`}
      aria-label={`Portada editorial de ${book.title} de ${book.author}`}
    >
      <div
        className={`relative flex h-full w-full ${
          compact ? '' : 'max-w-[230px] aspect-[3/4] rounded-[2px] shadow-[0_16px_30px_-14px_rgba(0,0,0,0.35)]'
        } flex-col justify-between ${tone.bg} ${tone.text} overflow-hidden transition-transform duration-300 ease-out group-hover:-translate-y-0.5`}
      >
        {/* Minimalist book spine line */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/25 via-black/5 to-transparent"
          aria-hidden="true"
        />
        <div
          className={`relative flex flex-1 flex-col justify-between border-y ${tone.rule} ${
            compact ? 'mx-1.5 my-1.5 py-1' : 'mx-3.5 sm:mx-4 my-3.5 sm:my-4 py-2.5 sm:py-3'
          }`}
        >
          <div>
            {!compact && (
              <p className={`text-[9px] sm:text-[10px] font-medium tracking-[0.08em] uppercase ${tone.muted}`}>
                {book.publisher}
              </p>
            )}
            <h4
              className={`mt-1.5 font-display font-bold leading-[1.08] tracking-[-0.025em] ${
                compact ? 'text-[9px] line-clamp-2' : 'text-[14px] sm:text-[18px]'
              }`}
            >
              {book.title}
            </h4>
          </div>

          {!compact && (
            <svg
              viewBox="0 0 120 28"
              className="my-1.5 h-6 w-full opacity-75"
              fill="none"
              aria-hidden="true"
            >
              <line x1="0" y1="14" x2="120" y2="14" stroke={tone.accent} strokeWidth="0.9" />
              <rect x="46" y="4" width="28" height="20" stroke={tone.accent} strokeWidth="0.9" />
            </svg>
          )}

          <div className="space-y-0.5">
            <p className={`font-semibold leading-tight ${compact ? 'text-[8px] truncate' : 'text-[10px] sm:text-[12px]'}`}>
              {book.author}
            </p>
            {!compact && (
              <p className={`text-[9px] sm:text-[10px] font-mono-num ${tone.muted}`}>
                {book.category} · {book.year}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
