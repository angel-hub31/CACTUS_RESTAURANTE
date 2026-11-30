import React, { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';

const storyImages = [
    { id: 1, src: '/imbabura2.webp', alt: 'Tradición andina 2' },
    { id: 4, src: '/imagen5.webp', alt: 'Tradición andina 5' },
];

export default function AboutSection() {
    const [activeIndex, setActiveIndex] = useState(0);
    const [visible, setVisible] = useState(true);

    useEffect(() => {
        let timeoutId;

        const interval = setInterval(() => {
            setVisible(false);

            timeoutId = setTimeout(() => {
                setActiveIndex((prev) => (prev + 1) % storyImages.length);
                setVisible(true);
            }, 500);
        }, 4500);

        return () => {
            clearInterval(interval);
            clearTimeout(timeoutId);
        };
    }, []);

    const currentImage = storyImages[activeIndex];

    return (
        <section className="w-full min-h-[440px] sm:min-h-[520px] lg:min-h-[560px] bg-[#1E2124] text-[#F7F8FA] py-20 sm:py-28 px-4 border-b border-[#4A525D] relative overflow-hidden flex items-center">
            {/* Imagen de fondo limpia sin siluetas superpuestas */}
            <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
                <img
                    src={currentImage.src}
                    alt={currentImage.alt}
                    style={{ filter: 'brightness(1.08) contrast(1.03)' }}
                    className={`w-full h-full object-cover object-center transition-opacity duration-700 ease-in-out ${visible ? 'opacity-100' : 'opacity-0'
                        }`}
                />

                {/* Degradado superior suave para fundir con la cabecera oscura y leve viñeta central */}
                <div
                    className="absolute inset-0"
                    style={{
                        background:
                            'linear-gradient(180deg, rgba(20, 23, 26, 0.52) 0%, rgba(20, 23, 26, 0.14) 28%, rgba(20, 23, 26, 0.22) 65%, rgba(20, 23, 26, 0.36) 100%)',
                    }}
                />
            </div>

            {/* Texto directo sobre la sección, sin caja ni bordes */}
            <div className="w-full max-w-4xl mx-auto relative z-10 text-center space-y-4 px-2">
                <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold uppercase tracking-wider bg-[#14171A]/90 text-[#F5E6C8] border border-[#F5E6C8]/50">
                    <Sparkles className="w-4 h-4 text-[#F5E6C8]" />
                    <span>Nuestra Historia</span>
                </div>

                <h2
                    className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-wide text-[#FFF8EB]"
                    style={{
                        textShadow:
                            '0 2px 6px rgba(10, 14, 18, 0.98), 0 0 22px rgba(10, 14, 18, 0.92)',
                    }}
                >
                    Tradición e Innovación Andina
                </h2>

                <div
                    className="w-16 h-0.5 bg-[#F5E6C8] mx-auto"
                    style={{ boxShadow: '0 2px 8px rgba(10, 14, 18, 0.95)' }}
                />

                <p
                    className="text-base sm:text-lg lg:text-xl text-[#FFFFFF] font-semibold leading-relaxed max-w-3xl mx-auto font-sans pt-1"
                    style={{
                        textShadow:
                            '0 2px 6px rgba(10, 14, 18, 0.98), 0 0 24px rgba(10, 14, 18, 0.95)',
                    }}
                >
                    Somos cocineros Kichwas compartiendo experiencias gastronómicas andinas en
                    base a la fusión de lo tradicional e innovador aprovechando los recursos
                    existentes en nuestras comunidades indígenas y la diversidad de recursos de
                    nuestro Ecuador.
                </p>
            </div>
        </section>
    );
}