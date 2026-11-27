import React, { useState, useRef } from 'react';
import {
  ShoppingBag,
  Send,
  ChevronUp,
  ChevronDown,
  Trash2,
  Plus,
  Minus,
  Utensils,
  User,
  MessageSquare,
} from 'lucide-react';
import { RESTAURANT_INFO } from '../data/menuData';

export default function CartBar({
  cartItems,
  totalCount,
  totalPrice,
  onAdd,
  onRemove,
  onClearCart,
}) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [nameError, setNameError] = useState(false);
  const nameInputRef = useRef(null);

  if (totalCount === 0) {
    return null;
  }

  const handleSendWhatsApp = () => {
    if (!customerName.trim()) {
      setNameError(true);
      if (nameInputRef.current) {
        nameInputRef.current.focus();
      }
      return;
    }

    setNameError(false);

    const lines = [
      `¡Alli Puncha! Solicitud de pedido C.A.C.T.U.S cocina kichwa`,
      `Nombre y apellido: ${customerName.trim()}`,
      `Pedido:`,
    ];

    cartItems.forEach((entry) => {
      const itemSubtotal = (entry.item.price * entry.quantity).toFixed(2);
      lines.push(
        `- ${entry.quantity}x ${entry.item.name} ($${entry.item.price.toFixed(2)} c/u) = $${itemSubtotal}`
      );
    });

    lines.push(`Cantidad total: ${totalCount}`);
    lines.push(`Total a pagar: $${totalPrice.toFixed(2)}`);
    lines.push(`Notas: ${orderNotes.trim() || 'Ninguna'}`);

    const encodedText = encodeURIComponent(lines.join('\n'));
    const whatsappUrl = `https://wa.me/${RESTAURANT_INFO.whatsappNumber}?text=${encodedText}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      {isDrawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#1E2124]/60 backdrop-blur-xs transition-opacity"
          onClick={() => setIsDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Contenedor flotante centrado y con ancho reducido para aspecto interactivo */}
      <div className="fixed bottom-4 left-0 right-0 z-50 pointer-events-none flex justify-center px-4">
        <div className="w-full max-w-4xl pointer-events-auto transition-all duration-300 transform translate-y-0">
          <div className="rounded-3xl bg-[#1E2124] text-[#F7F8FA] border border-[#4A525D] shadow-[0_15px_40px_rgba(30,33,36,0.5)] overflow-hidden">
            
            {/* Desplegable de platos seleccionados */}
            {isDrawerOpen && (
              <div className="p-4 sm:p-5 border-b border-[#4A525D] bg-white text-[#1E2124] max-h-[45vh] overflow-y-auto">
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#D5D7DC]">
                  <div className="flex items-center gap-2">
                    <Utensils className="w-4 h-4 text-[#C8B9A6]" />
                    <h2 className="font-serif text-lg font-bold text-[#1E2124]">
                      Platos Seleccionados
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClearCart();
                        setIsDrawerOpen(false);
                      }}
                      className="inline-flex items-center gap-1 text-xs text-[#A0A5AF] hover:text-[#4A525D] px-2 py-1 rounded-lg hover:bg-[#F7F8FA] transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Vaciar
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsDrawerOpen(false)}
                      className="p-1 rounded-lg text-[#A0A5AF] hover:text-[#1E2124] hover:bg-[#F7F8FA]"
                      aria-label="Cerrar resumen"
                    >
                      <ChevronDown className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <ul className="divide-y divide-[#D5D7DC]">
                  {cartItems.map(({ item, quantity }) => (
                    <li
                      key={item.id}
                      className="py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#1E2124] truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#A0A5AF]">
                          ${item.price.toFixed(2)} c/u ·{' '}
                          <span className="text-[#4A525D] font-semibold">
                            Subtotal: ${(item.price * quantity).toFixed(2)}
                          </span>
                        </p>
                      </div>

                      <div className="inline-flex items-center gap-1 bg-[#F7F8FA] border border-[#D5D7DC] rounded-xl p-1">
                        <button
                          type="button"
                          onClick={() => onRemove(item.id)}
                          className="w-7 h-7 rounded-lg flex items-center justify-center bg-white hover:bg-[#D5D7DC] text-[#1E2124] border border-[#D5D7DC]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="min-w-[24px] text-center text-xs font-bold text-[#1E2124]">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onAdd(item)}
                          className="w-7 h-7 rounded-lg flex items-center justify-center bg-[#1E2124] text-white font-bold"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Inputs de Nombre y Notas más compactos y estéticos */}
            <div className="px-4 pt-3 pb-2.5 border-b border-[#4A525D] bg-[#2B3036]/70">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-[#C8B9A6] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={nameInputRef}
                    type="text"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (nameError && e.target.value.trim()) {
                        setNameError(false);
                      }
                    }}
                    placeholder="Tu Nombre y Apellido *"
                    className={`w-full pl-8 pr-3 py-2 rounded-xl bg-[#1E2124] border text-xs sm:text-sm text-[#F7F8FA] placeholder-[#A0A5AF] focus:outline-none transition-all ${
                      nameError
                        ? 'border-[#C8B9A6] ring-2 ring-[#C8B9A6]/30'
                        : 'border-[#4A525D] focus:border-[#C8B9A6]'
                    }`}
                  />
                </div>

                <div className="relative">
                  <MessageSquare className="w-3.5 h-3.5 text-[#C8B9A6] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    placeholder="Notas o mesa (Ej. Mesa 3)"
                    className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#1E2124] border border-[#4A525D] focus:border-[#C8B9A6] text-xs sm:text-sm text-[#F7F8FA] placeholder-[#A0A5AF] focus:outline-none transition-all"
                  />
                </div>
              </div>

              {nameError && (
                <p className="text-[11px] font-medium text-[#C8B9A6] mt-1.5 px-1">
                  Por favor ingresa tu Nombre y Apellido para enviar el pedido por WhatsApp.
                </p>
              )}
            </div>

            {/* Barra principal interactiva */}
            <div className="px-4 py-3 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setIsDrawerOpen((prev) => !prev)}
                className="flex items-center gap-3 text-left group focus:outline-none"
              >
                <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-[#2B3036] border border-[#4A525D] text-[#C8B9A6] shrink-0 group-hover:border-[#C8B9A6] transition-colors">
                  <ShoppingBag className="w-5 h-5" />
                  <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[#C8B9A6] text-[#1E2124] text-[11px] font-extrabold flex items-center justify-center shadow">
                    {totalCount}
                  </span>
                </div>

                <div>
                  <div className="flex items-center gap-1 text-[11px] text-[#D5D7DC] font-medium">
                    <span>
                      {totalCount} {totalCount === 1 ? 'ítem' : 'ítems'}
                    </span>
                    <span>·</span>
                    <span className="text-[#C8B9A6] underline decoration-[#C8B9A6]/50 underline-offset-2 inline-flex items-center gap-0.5">
                      {isDrawerOpen ? 'Ocultar' : 'Ver platos'}
                      {isDrawerOpen ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronUp className="w-3.5 h-3.5" />
                      )}
                    </span>
                  </div>
                  <div className="font-serif text-lg sm:text-xl font-bold text-[#F7F8FA] leading-tight">
                    ${totalPrice.toFixed(2)}{' '}
                    <span className="text-xs font-sans font-normal text-[#A0A5AF]">
                      USD
                    </span>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={handleSendWhatsApp}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-[#C8B9A6] hover:bg-[#B5A593] text-[#1E2124] shadow-md active:scale-95 transition-all cursor-pointer"
              >
                <Send className="w-4 h-4 stroke-[2.2]" />
                <span>Pedir por WhatsApp</span>
              </button>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}