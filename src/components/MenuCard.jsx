import React from 'react';
import { Plus, Minus, Sparkles, Leaf } from 'lucide-react';

export default function MenuCard({
  item,
  quantity,
  secondaryQuantity = 0,
  onAdd,
  onRemove,
}) {
  const hasSecondary = typeof item.secondaryPrice === 'number';
  const totalItemQty = quantity + secondaryQuantity;

  // Forzamos el modo lista para bebidas y para todos los licores con precio secundario
  const isListMode = item.categoryId === 'bebidas' || hasSecondary;

  const secondaryItemObj = hasSecondary
    ? {
        ...item,
        id: `${item.id}-sec`,
        name: `${item.name} (Botella)`,
        price: item.secondaryPrice,
      }
    : null;

  // =========================================================================
  // DISEÑO DE LISTA (Para Bebidas y Licores con Copa / Botella)
  // =========================================================================
  if (isListMode) {
    return (
      <div
        className={`w-full group relative rounded-2xl p-4 transition-all duration-200 border bg-white hover:bg-[#F7F8FA] border-[#D5D7DC] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          totalItemQty > 0 ? 'border-[#4A525D] ring-1 ring-[#4A525D]/20 shadow-xs' : ''
        }`}
      >
        {/* Nombre del producto completo en una sola fila */}
        <div className="min-w-0 flex-1">
          <h3 className="font-serif text-base sm:text-lg font-bold text-[#1E2124] whitespace-nowrap overflow-hidden text-ellipsis">
            {item.name}
          </h3>
          {item.description && (
            <p className="text-xs text-[#4A525D] mt-0.5 break-words">
              {item.description}
            </p>
          )}
        </div>

        {/* Controles a la derecha */}
        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#D5D7DC]">
          {hasSecondary ? (
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Botón Copa */}
              <div className="flex items-center gap-2 bg-[#F7F8FA] border border-[#D5D7DC] px-3 py-1.5 rounded-xl">
                <span className="text-xs text-[#4A525D]">
                  Copa <strong className="text-[#1E2124]">${item.price.toFixed(2)}</strong>
                </span>
                {quantity === 0 ? (
                  <button
                    type="button"
                    onClick={() => onAdd(item)}
                    className="px-2.5 py-1 rounded-lg bg-[#1E2124] text-white text-xs font-bold hover:bg-[#4A525D] transition-all cursor-pointer"
                    title="Agregar copa"
                  >
                    Agregar
                  </button>
                ) : (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      aria-label={`Quitar una copa de ${item.name}`}
                      className="w-6 h-6 rounded bg-white border border-[#D5D7DC] flex items-center justify-center text-xs font-bold cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-bold px-1">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => onAdd(item)}
                      aria-label={`Agregar otra copa de ${item.name}`}
                      className="w-6 h-6 rounded bg-[#1E2124] text-white flex items-center justify-center text-xs font-bold cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>

              {/* Botón Botella */}
              <div className="flex items-center gap-2 bg-[#F7F8FA] border border-[#D5D7DC] px-3 py-1.5 rounded-xl">
                <span className="text-xs text-[#4A525D]">
                  Botella <strong className="text-[#1E2124]">${item.secondaryPrice.toFixed(2)}</strong>
                </span>
                {secondaryQuantity === 0 ? (
                  <button
                    type="button"
                    onClick={() => onAdd(secondaryItemObj)}
                    className="px-2.5 py-1 rounded-lg bg-[#C8B9A6] text-[#1E2124] text-xs font-bold hover:bg-[#B5A593] transition-all cursor-pointer"
                    title="Agregar botella"
                  >
                    Agregar
                  </button>
                ) : (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onRemove(secondaryItemObj.id)}
                      aria-label={`Quitar una botella de ${item.name}`}
                      className="w-6 h-6 rounded bg-white border border-[#D5D7DC] flex items-center justify-center text-xs font-bold cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-bold px-1">{secondaryQuantity}</span>
                    <button
                      type="button"
                      onClick={() => onAdd(secondaryItemObj)}
                      aria-label={`Agregar otra botella de ${item.name}`}
                      className="w-6 h-6 rounded bg-[#1E2124] text-white flex items-center justify-center text-xs font-bold cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Modo lista normal para bebidas simples */
            <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
              <span className="font-serif text-base font-bold text-[#1E2124]">
                ${item.price.toFixed(2)}
              </span>

              {quantity === 0 ? (
                <button
                  type="button"
                  onClick={() => onAdd(item)}
                  aria-label={`Agregar ${item.name}`}
                  className="px-3.5 py-1.5 rounded-xl bg-[#1E2124] hover:bg-[#4A525D] text-[#EAD2AC] text-xs font-bold active:scale-95 transition-all shadow-xs cursor-pointer"
                >
                  Agregar
                </button>
              ) : (
                <div className="inline-flex items-center gap-1 bg-[#F7F8FA] border border-[#4A525D] rounded-xl p-1">
                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    aria-label={`Quitar ${item.name}`}
                    className="w-7 h-7 rounded-lg flex items-center justify-center bg-white text-[#1E2124] border border-[#D5D7DC] cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
                  </button>
                  <span className="min-w-[24px] text-center text-xs font-bold text-[#1E2124]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => onAdd(item)}
                    aria-label={`Agregar otro ${item.name}`}
                    className="w-7 h-7 rounded-lg flex items-center justify-center bg-[#1E2124] text-white font-bold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // DISEÑO NORMAL DE TARJETAS (Para Platos y Cocteles de Autor con imágenes)
  // =========================================================================
  return (
    <article
      className={`group relative rounded-2xl overflow-hidden transition-all duration-200 border flex flex-col justify-between ${
        totalItemQty > 0
          ? 'bg-white border-[#4A525D] shadow-md shadow-[#4A525D]/10 ring-1 ring-[#4A525D]/20'
          : 'bg-white hover:bg-[#F7F8FA] border-[#D5D7DC] hover:border-[#4A525D]/50 shadow-xs'
      }`}
    >
      <div>
        {item.image && (
          <div className="relative w-full h-44 sm:h-48 overflow-hidden bg-[#1E2124]/5">
            <img
              src={item.image}
              alt={item.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 select-none"
              loading="lazy"
            />
            {totalItemQty > 0 && (
              <div className="absolute top-3 right-3 bg-[#1E2124] text-white text-xs font-bold px-2.5 py-1 rounded-lg shadow-md">
                {totalItemQty} en pedido
              </div>
            )}
          </div>
        )}

        <div className="p-4 sm:p-5 flex flex-col gap-2.5">
          {(item.badge || item.dietary) && (
            <div className="flex flex-wrap items-center gap-1.5">
              {item.badge && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-[#C8B9A6]/20 text-[#4A525D] border border-[#C8B9A6]/40">
                  <Sparkles className="w-2.5 h-2.5 text-[#4A525D]" />
                  {item.badge}
                </span>
              )}
              {item.dietary && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium bg-[#1E2124]/5 text-[#1E2124] border border-[#1E2124]/15">
                  <Leaf className="w-2.5 h-2.5 text-[#4A525D]" />
                  {item.dietary}
                </span>
              )}
            </div>
          )}

          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-serif text-lg sm:text-xl font-bold text-[#1E2124] group-hover:text-[#4A525D] transition-colors leading-snug break-words">
                {item.name}
              </h3>
              {item.kichwaName && (
                <p className="text-xs italic text-[#4A525D] font-medium mt-0.5">
                  “{item.kichwaName}”
                </p>
              )}
            </div>

            <div className="shrink-0 text-right">
              <span className="inline-block font-serif text-xl sm:text-2xl font-bold text-[#1E2124] tracking-tight">
                ${item.price.toFixed(2)}
              </span>
            </div>
          </div>

          {item.description && (
            <p className="text-xs sm:text-sm text-[#4A525D] leading-relaxed break-words">
              {item.description}
            </p>
          )}
        </div>
      </div>

      <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-2">
        <div className="pt-3 border-t border-[#D5D7DC] flex items-center justify-between gap-2">
          {quantity > 0 ? (
            <span className="text-xs font-medium text-[#A0A5AF]">
              Subtotal:{' '}
              <strong className="text-[#1E2124] font-bold">
                ${(item.price * quantity).toFixed(2)}
              </strong>
            </span>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={() => onAdd(item)}
            aria-label={`Agregar ${item.name}`}
            className="px-4 py-2 rounded-xl bg-[#1E2124] hover:bg-[#4A525D] text-[#EAD2AC] text-xs sm:text-sm font-bold active:scale-95 transition-all shadow-xs ml-auto cursor-pointer"
          >
            Agregar
          </button>
        </div>
      </div>
    </article>
  );
}