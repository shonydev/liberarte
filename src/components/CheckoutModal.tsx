import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Landmark,
  Lock,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';
import {
  FLAT_SHIPPING_FEE,
  FREE_SHIPPING_THRESHOLD,
  POSTAL_REGEX,
  detectCardBrand,
  formatCurrency,
  getStatusLabel,
  validateLuhn,
  type CartItem,
  type Order,
  type PaymentMethod,
} from '../types/bookstore';

interface CheckoutModalProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onOrderConfirmed: (purchasedItems: CartItem[]) => void;
}

function formatCardDisplay(value: string): string {
  return value
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(.{4})/g, '$1 ')
    .trim();
}

function formatExpiry(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  items,
  onClose,
  onOrderConfirmed,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setConfirmedOrder(null);
  }, [isOpen]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.book.price * item.quantity, 0);
  const shipping = items.length === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  const total = subtotal + shipping;
  const cardDigits = cardNumber.replace(/\D/g, '');
  const detectedBrand = cardDigits.length >= 2 ? detectCardBrand(cardDigits) : 'Tarjeta';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (customerName.trim().length < 2) {
      setError('Ingresa tu nombre completo.');
      return;
    }
    if (!customerEmail.includes('@')) {
      setError('Ingresa un correo electrónico válido.');
      return;
    }
    if (shippingAddress.trim().length < 4) {
      setError('Ingresa una dirección de despacho válida.');
      return;
    }
    if (!POSTAL_REGEX.test(postalCode.trim()) || postalCode.trim().length < 3) {
      setError('Ingresa un código postal válido.');
      return;
    }

    if (paymentMethod === 'card') {
      if (!validateLuhn(cardDigits)) {
        setError('El número de tarjeta no es válido. Revisa los dígitos ingresados.');
        return;
      }
      const expiryParts = cardExpiry.split('/');
      const mm = parseInt(expiryParts[0] ?? '', 10);
      const yy = parseInt(expiryParts[1] ?? '', 10);
      if (expiryParts.length !== 2 || Number.isNaN(mm) || Number.isNaN(yy) || mm < 1 || mm > 12) {
        setError('Ingresa una fecha de vencimiento válida (MM/AA).');
        return;
      }
      const currentYear = new Date().getFullYear() % 100;
      const currentMonth = new Date().getMonth() + 1;
      if (yy < currentYear || (yy === currentYear && mm < currentMonth)) {
        setError('La tarjeta ingresada está vencida.');
        return;
      }
      if (!/^[0-9]{3,4}$/.test(cardCvv)) {
        setError('Ingresa un código CVV válido (3 o 4 dígitos).');
        return;
      }
    }

    setSubmitting(true);
    const last4 = paymentMethod === 'card' ? cardDigits.slice(-4) : '';
    const randomDigits = Math.floor(100000 + Math.random() * 900000);
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

    const order: Order = {
      id: `lib_${Date.now().toString(36)}`,
      orderNumber: `LIB-${randomDigits}`,
      userId: 'guest',
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      shippingAddress: shippingAddress.trim(),
      city: city.trim(),
      postalCode: postalCode.trim(),
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'pending_cod' : 'authorized',
      paymentRef: `PAY-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
      cardBrand: paymentMethod === 'card' ? detectedBrand : '',
      cardLast4: last4,
      subtotal: Math.round(subtotal),
      shipping: Math.round(shipping),
      total: Math.round(total),
      itemCount,
      status: paymentMethod === 'cod' ? 'preparing' : 'paid',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Immediately wipe sensitive card fields from memory
    setCardNumber('');
    setCardExpiry('');
    setCardCvv('');

    setConfirmedOrder(order);
    onOrderConfirmed(items);
    setSubmitting(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-title"
    >
      <div className="relative w-full max-w-4xl max-h-[94vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-white border border-[#E2E2E2] shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E2E2E2] bg-white px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Lock className="h-4 w-4 text-black" />
            <h2 id="checkout-title" className="font-display text-xl font-bold text-black">
              {confirmedOrder ? 'Pedido confirmado' : 'Pasarela de pago segura (CLP)'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar pasarela de pago"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#545454] hover:bg-[#F6F6F6] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {confirmedOrder ? (
          <div className="p-8 sm:p-10 text-center max-w-xl mx-auto">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-black text-white">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h3 className="mt-5 font-display text-3xl font-bold text-black">
              Gracias por tu compra
            </h3>
            <p className="mt-2 text-sm text-[#545454]">
              Registramos tu pedido{' '}
              <span className="font-mono-num font-bold text-black">
                {confirmedOrder.orderNumber}
              </span>{' '}
              en Liberarte.
            </p>

            <div className="mt-6 rounded-xl bg-[#F6F6F6] p-5 text-left text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-[#545454]">Estado</span>
                <span className="font-semibold text-black">
                  {getStatusLabel(confirmedOrder.status)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#545454]">Referencia</span>
                <span className="font-mono-num text-xs text-black">
                  {confirmedOrder.paymentRef}
                </span>
              </div>
              {confirmedOrder.cardLast4 && (
                <div className="flex justify-between">
                  <span className="text-[#545454]">Medio de pago</span>
                  <span className="font-mono-num text-black">
                    {confirmedOrder.cardBrand} ···· {confirmedOrder.cardLast4}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#545454]">Despacho</span>
                <span className="text-black text-right">
                  {confirmedOrder.shippingAddress}, {confirmedOrder.city} ({confirmedOrder.postalCode})
                </span>
              </div>
              <div className="flex justify-between border-t border-[#E2E2E2] pt-2.5 font-bold text-black">
                <span>Total (CLP)</span>
                <span className="font-mono-num">{formatCurrency(confirmedOrder.total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-8 rounded-lg bg-black px-6 py-3 text-sm font-semibold text-white hover:bg-[#262626] cursor-pointer"
            >
              Volver al catálogo
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-7 p-6 sm:p-8 space-y-7 border-b lg:border-b-0 lg:border-r border-[#E2E2E2]">
              <div className="space-y-4">
                <h3 className="font-display text-lg font-bold text-black">
                  1. Datos de despacho
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <label className="block text-xs font-medium text-[#545454]">
                    Nombre completo
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Camila Rojas"
                      className="mt-1 w-full rounded-lg bg-[#F6F6F6] border border-transparent px-3.5 py-2.5 text-sm text-black focus:bg-white focus:border-black focus:outline-none"
                    />
                  </label>
                  <label className="block text-xs font-medium text-[#545454]">
                    Correo electrónico
                    <input
                      type="email"
                      required
                      maxLength={160}
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="camila@correo.cl"
                      className="mt-1 w-full rounded-lg bg-[#F6F6F6] border border-transparent px-3.5 py-2.5 text-sm text-black focus:bg-white focus:border-black focus:outline-none"
                    />
                  </label>
                </div>

                <label className="block text-xs font-medium text-[#545454]">
                  Dirección y departamento
                  <input
                    type="text"
                    required
                    maxLength={200}
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="Av. Providencia 1234, Depto 502"
                    className="mt-1 w-full rounded-lg bg-[#F6F6F6] border border-transparent px-3.5 py-2.5 text-sm text-black focus:bg-white focus:border-black focus:outline-none"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <label className="block text-xs font-medium text-[#545454]">
                    Comuna / Ciudad
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Santiago"
                      className="mt-1 w-full rounded-lg bg-[#F6F6F6] border border-transparent px-3.5 py-2.5 text-sm text-black focus:bg-white focus:border-black focus:outline-none"
                    />
                  </label>
                  <label className="block text-xs font-medium text-[#545454]">
                    Código postal
                    <input
                      type="text"
                      required
                      maxLength={16}
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="7500000"
                      className="mt-1 w-full rounded-lg bg-[#F6F6F6] border border-transparent px-3.5 py-2.5 text-sm font-mono-num text-black focus:bg-white focus:border-black focus:outline-none"
                    />
                  </label>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-display text-lg font-bold text-black">
                  2. Medio de pago
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {[
                    { id: 'card' as const, label: 'Tarjeta', icon: CreditCard },
                    { id: 'transfer' as const, label: 'Transferencia', icon: Landmark },
                    { id: 'cod' as const, label: 'Contra entrega', icon: Truck },
                  ].map((option) => {
                    const Icon = option.icon;
                    const active = paymentMethod === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setPaymentMethod(option.id)}
                        className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-semibold transition-colors min-h-[42px] cursor-pointer ${
                          active
                            ? 'border-black bg-black text-white'
                            : 'border-[#E2E2E2] bg-white text-[#545454] hover:text-black'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {option.label}
                      </button>
                    );
                  })}
                </div>

                {paymentMethod === 'card' && (
                  <div className="space-y-3.5 rounded-xl bg-[#F6F6F6] p-4">
                    <div className="flex items-center justify-between text-xs text-[#545454]">
                      <span>Validación Luhn · Entorno seguro</span>
                      <span className="font-semibold text-black">{detectedBrand}</span>
                    </div>
                    <label className="block text-xs font-medium text-[#545454]">
                      Número de tarjeta
                      <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="cc-number"
                        required
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardDisplay(e.target.value))}
                        placeholder="4242 4242 4242 4242"
                        className="mt-1 w-full rounded-lg border border-[#E2E2E2] bg-white px-3.5 py-2.5 text-sm font-mono-num text-black focus:border-black focus:outline-none"
                      />
                    </label>
                    <div className="grid grid-cols-2 gap-3.5">
                      <label className="block text-xs font-medium text-[#545454]">
                        Vencimiento (MM/AA)
                        <input
                          type="text"
                          inputMode="numeric"
                          autoComplete="cc-exp"
                          required
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                          placeholder="08/29"
                          className="mt-1 w-full rounded-lg border border-[#E2E2E2] bg-white px-3.5 py-2.5 text-sm font-mono-num text-black focus:border-black focus:outline-none"
                        />
                      </label>
                      <label className="block text-xs font-medium text-[#545454]">
                        CVV
                        <input
                          type="password"
                          inputMode="numeric"
                          autoComplete="cc-csc"
                          required
                          maxLength={4}
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                          placeholder="•••"
                          className="mt-1 w-full rounded-lg border border-[#E2E2E2] bg-white px-3.5 py-2.5 text-sm font-mono-num text-black focus:border-black focus:outline-none"
                        />
                      </label>
                    </div>
                  </div>
                )}

                {paymentMethod === 'transfer' && (
                  <div className="rounded-xl bg-[#F6F6F6] p-4 text-xs text-[#545454] leading-relaxed">
                    Al confirmar emitiremos un código de referencia para registrar tu transferencia bancaria en CLP.
                  </div>
                )}

                {paymentMethod === 'cod' && (
                  <div className="rounded-xl bg-[#F6F6F6] p-4 text-xs text-[#545454] leading-relaxed">
                    Paga al recibir tus libros en la dirección indicada. Despacho gratis desde {formatCurrency(FREE_SHIPPING_THRESHOLD)}.
                  </div>
                )}

                <p className="flex items-start gap-2 text-[11px] text-[#545454] leading-relaxed">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-black mt-0.5" />
                  <span>
                    El número completo de tarjeta y el CVV nunca se almacenan ni se envían a servidores externos; se limpian de memoria al confirmar.
                  </span>
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-[#B91C1C]/30 bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#991B1B]"
                >
                  {error}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 bg-[#F6F6F6] p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-black">Resumen</h3>
                <ul className="mt-4 divide-y divide-[#E2E2E2]">
                  {items.map(({ book, quantity }) => (
                    <li key={book.id} className="flex items-start justify-between gap-3 py-3 text-sm">
                      <div className="min-w-0">
                        <p className="font-semibold text-black truncate">{book.title}</p>
                        <p className="text-xs text-[#545454] font-mono-num">
                          {quantity} × {formatCurrency(book.price)}
                        </p>
                      </div>
                      <span className="font-mono-num font-semibold text-black shrink-0">
                        {formatCurrency(book.price * quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <dl className="mt-4 space-y-2 border-t border-[#E2E2E2] pt-4 text-sm">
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
                  <div className="flex justify-between border-t border-[#E2E2E2] pt-3 text-base font-bold text-black">
                    <dt>Total (CLP)</dt>
                    <dd className="font-mono-num">{formatCurrency(total)}</dd>
                  </div>
                </dl>
              </div>

              <button
                type="submit"
                disabled={submitting || items.length === 0}
                className="mt-8 w-full inline-flex items-center justify-center gap-2 rounded-lg bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-[#262626] disabled:bg-[#CCCCCC] disabled:text-[#666666] transition-colors min-h-[46px] cursor-pointer"
              >
                <Lock className="h-4 w-4" />
                {submitting ? 'Procesando...' : `Pagar ${formatCurrency(total)}`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
