import React from 'react';
import { Lock } from 'lucide-react';
import { RESTAURANT_INFO } from '../data/menuData';

export default function Header({ onOpenAdmin }) {
  return (
    <header className="relative min-h-[380px] sm:min-h-[450px] lg:min-h-[500px] flex flex-col justify-between overflow-hidden border-b border-[#4A525D] bg-black text-[#F7F8FA] shadow-2xl">
      {/* Filtro SVG de turbulencia orgánica para dar movimiento fluido al humo */}
      <svg
        className="pointer-events-none absolute w-0 h-0 overflow-hidden"
        aria-hidden="true"
      >
        <defs>
          <filter id="organic-smoke-wave" x="-15%" y="-15%" width="130%" height="130%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.007 0.011"
              numOctaves="3"
              seed="5"
              result="turbulence"
            >
              <animate
                attributeName="baseFrequency"
                values="0.007 0.011; 0.011 0.016; 0.007 0.011"
                dur="12s"
                repeatCount="indefinite"
              />
            </feTurbulence>
            <feDisplacementMap
              in="SourceGraphic"
              in2="turbulence"
              scale="24"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Línea decorativa superior en tono arena */}
      <div className="relative z-20 h-1.5 w-full bg-[#C8B9A6]" />

      {/* Botón de Administración en la esquina superior derecha de la cabecera */}
      {onOpenAdmin && (
        <div className="absolute top-4 right-4 sm:top-6 sm:right-8 z-20">
          <button
            type="button"
            onClick={onOpenAdmin}
            aria-label="Abrir panel de administración"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs font-semibold bg-[#1E2124]/80 hover:bg-[#2B3036] text-[#EAD2AC] border border-[#C8B9A6]/50 hover:border-[#C8B9A6] backdrop-blur-xs shadow-lg transition-all cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5 text-[#C8B9A6]" />
            <span>Admin</span>
          </button>
        </div>
      )}

      {/* Fondo de humo real (ámbar dorado y gris pizarra) con animación orgánica */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden bg-black"
        aria-hidden="true"
      >
        <img
          src="/smoke-bg.webp"
          alt=""
          className="animate-smoke-primary w-full h-full object-cover object-center select-none opacity-95"
          style={{ filter: 'url(#organic-smoke-wave)' }}
        />

        <img
          src="/smoke-bg.webp"
          alt=""
          className="animate-smoke-wisps absolute inset-0 w-full h-full object-cover object-center mix-blend-screen select-none blur-[1px]"
        />

        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.65) 85%, rgba(0,0,0,0.95) 100%)',
          }}
        />
      </div>

      {/* Contenedor central con el logotipo circular y el título COCINA ANDINA */}
      <div className="relative z-10 flex-1 flex items-center justify-center w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
        <div className="flex flex-col items-center justify-center text-center">
          <div className="relative flex items-center justify-center mb-6 sm:mb-8">
            <div
              className="animate-halo-pulse pointer-events-none absolute -inset-6 sm:-inset-8 rounded-full blur-xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(224, 188, 138, 0.75) 0%, rgba(196, 156, 102, 0.42) 52%, rgba(0, 0, 0, 0) 76%)',
              }}
              aria-hidden="true"
            />

            <div
              className="relative z-10 w-36 h-36 sm:w-44 sm:h-44 lg:w-48 lg:h-48 rounded-full overflow-hidden bg-[#141414] flex items-center justify-center"
              style={{
                boxShadow:
                  '0 0 38px 8px rgba(218, 182, 132, 0.55), 0 0 80px 24px rgba(190, 148, 92, 0.28)',
              }}
            >
              <img
                src="/Logo.webp"
                alt="Logo C.A.C.T.U.S. RUNABAR"
                className="w-full h-full object-cover scale-[1.08] select-none"
              />
            </div>
          </div>

          <h1
            className="font-serif text-2xl sm:text-4xl lg:text-[42px] font-semibold tracking-[0.18em] text-[#EAD2AC] uppercase leading-none"
            style={{
              textShadow:
                '0 0 18px rgba(234, 200, 148, 0.65), 0 0 36px rgba(198, 152, 92, 0.45), 0 2px 6px rgba(0, 0, 0, 0.9)',
            }}
          >
            {RESTAURANT_INFO.subtitle || 'COCINA ANDINA'}
          </h1>
        </div>
      </div>
    </header>
  );
}