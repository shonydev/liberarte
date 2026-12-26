import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'default' | 'subtle' | 'inverted';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'default' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const baseClass =
    variant === 'inverted'
      ? 'inline-flex items-center justify-center gap-2 rounded-lg border border-white/25 bg-transparent px-4 py-2.5 text-sm font-medium text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 min-h-[42px] cursor-pointer'
      : variant === 'default'
        ? 'inline-flex items-center justify-center gap-2 rounded-lg border border-[#E2E2E2] bg-white px-4 py-2.5 text-sm font-medium text-black hover:bg-[#F6F6F6] transition-colors whitespace-nowrap shrink-0 min-h-[42px] cursor-pointer'
        : 'inline-flex items-center gap-1.5 text-xs font-medium text-[#545454] hover:text-black underline underline-offset-4 decoration-[#E2E2E2] hover:decoration-black transition-colors whitespace-nowrap shrink-0 cursor-pointer';

  if (isInstallable) {
    return (
      <button type="button" onClick={install} className={baseClass}>
        <Download className="w-4 h-4 shrink-0" />
        Instalar app
      </button>
    );
  }

  return (
    <>
      <button type="button" onClick={() => setShowGuide(true)} className={baseClass}>
        {isIOS ? <Share className="w-4 h-4 shrink-0" /> : <Download className="w-4 h-4 shrink-0" />}
        {isIOS ? 'Instalar en iOS' : 'Instalar app'}
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white border border-[#E2E2E2] p-6 shadow-xl text-black">
            <div className="flex items-start justify-between gap-4">
              <h3 id="pwa-guide-title" className="font-display text-xl font-bold text-black">
                Instalar Liberarte
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Cerrar guía"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-[#545454] hover:bg-[#F6F6F6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="mt-3 text-sm text-[#545454] leading-relaxed">
              Esta librería funciona como app instalable (PWA) con acceso rápido desde tu pantalla de inicio.
            </p>
            <ul className="mt-3 space-y-2 text-sm text-[#545454]">
              <li>
                <strong className="text-black">Chrome o Edge:</strong> usa el icono de instalación en la barra de direcciones o menú del navegador.
              </li>
              <li>
                <strong className="text-black">iPhone / iPad:</strong> pulsa Compartir y elige «Añadir a pantalla de inicio».
              </li>
            </ul>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full rounded-lg bg-black py-2.5 text-sm font-semibold text-white hover:bg-[#262626] transition-colors cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};
