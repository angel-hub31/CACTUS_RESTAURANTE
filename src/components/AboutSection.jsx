import React, { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';

const storyImages = [
    { id: 1, src: '/cuy1.webp', alt: 'Tradición andina 1' },
    { id: 2, src: '/borrego.webp', alt: 'Tradición andina 2' },
    { id: 3, src: '/cevicheImbabura.webp', alt: 'Tradición andina 3' },
    { id: 4, src: '/cuy2.webp', alt: 'Tradición andina 4' },
    { id: 5, src: '/moteTortilla.webp', alt: 'Tradición andina 5' },
    { id: 6, src: '/camaron.webp', alt: 'Tradición andina 6' },
];

export default function AboutSection() {
    const [leftIndex, setLeftIndex] = useState(0);
    const [rightIndex, setRightIndex] = useState(1);
    const [fadeLeft, setFadeLeft] = useState(true);
    const [fadeRight, setFadeRight] = useState(true);

    useEffect(() => {
        const interval = setInterval(() => {
            setFadeLeft(false);
            setTimeout(() => {
                setLeftIndex((prev) => (prev + 2) % storyImages.length);
                setFadeLeft(true);
            }, 300);

            setTimeout(() => {
                setFadeRight(false);
                setTimeout(() => {
                    setRightIndex((prev) => (prev + 2) % storyImages.length);
                    setFadeRight(true);
                }, 300);
            }, 1500);

        }, 3500);

        return () => clearInterval(interval);
    }, []);

    return (
        <section className="w-full bg-[#1E2124] text-[#F7F8FA] py-14 sm:py-20 px-4 border-b border-[#4A525D] relative overflow-hidden">
            {/* Fondo decorativo difuminado */}
            <div
                className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(200,185,166,0.05)_0%,transparent_70%)] pointer-events-none"
                aria-hidden="true"
            />

            <div className="w-full max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12">

                {/* IMAGEN IZQUIERDA CON DIFUMINADO EN LOS BORDES */}
                <div className="hidden lg:flex lg:col-span-3 justify-center">
                    <div className="relative w-48 h-60 sm:w-56 sm:h-72 overflow-hidden">
                        <img
                            src={storyImages[leftIndex].src}
                            alt={storyImages[leftIndex].alt}
                            className={`w-full h-full object-cover transition-opacity duration-700 transform hover:scale-105 ${fadeLeft ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                                }`}
                            style={{
                                // Esto difumina los bordes superior, inferior, izquierdo y derecho de forma suave
                                maskImage: 'radial-gradient(circle, rgba(0,0,0,1) 55%, rgba(0,0,0,0) 100%)',
                                WebkitMaskImage: 'radial-gradient(circle, rgba(0,0,0,1) 55%, rgba(0,0,0,0) 100%)',
                            }}
                        />
                    </div>
                </div>

                {/* CONTENIDO CENTRAL (Texto institucional) */}
                <div className="lg:col-span-6 text-center space-y-4 px-2">
                    <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-[#2B3036] text-[#C8B9A6] border border-[#4A525D]">
                        <Sparkles className="w-3.5 h-3.5 text-[#C8B9A6]" />
                        <span>Nuestra Historia</span>
                    </div>

                    <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-wide text-[#EAD2AC]">
                        Tradición e Innovación Andina
                    </h2>

                    <div className="w-16 h-0.5 bg-[#C8B9A6] mx-auto opacity-70" />

                    <p className="text-sm sm:text-base lg:text-lg text-[#D5D7DC] leading-relaxed max-w-2xl mx-auto font-sans pt-1">
                        Somos cocineros Kichwas compartiendo experiencias gastronómicas andinas en
                        base a la fusión de lo tradicional e innovador aprovechando los recursos
                        existentes en nuestras comunidades indígenas y la diversidad de recursos de
                        nuestro Ecuador.
                    </p>
                </div>

                {/* IMAGEN DERECHA CON DIFUMINADO EN LOS BORDES */}
                <div className="hidden lg:flex lg:col-span-3 justify-center">
                    <div className="relative w-48 h-60 sm:w-56 sm:h-72 overflow-hidden">
                        <img
                            src={storyImages[rightIndex].src}
                            alt={storyImages[rightIndex].alt}
                            className={`w-full h-full object-cover transition-opacity duration-700 transform hover:scale-105 ${fadeRight ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                                }`}
                            style={{
                                // Difuminado radial integrado para fundirse con el fondo oscuro
                                maskImage: 'radial-gradient(circle, rgba(0,0,0,1) 55%, rgba(0,0,0,0) 100%)',
                                WebkitMaskImage: 'radial-gradient(circle, rgba(0,0,0,1) 55%, rgba(0,0,0,0) 100%)',
                            }}
                        />
                    </div>
                </div>

            </div>
        </section>
    );
}