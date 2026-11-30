import React, { useState } from 'react';
import {
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  UtensilsCrossed,
  Calendar,
  Search,
} from 'lucide-react';

export default function CategoryTabs({
  categories,
  activeCategory,
  onSelectCategory,
  categoryCounts,
  showAllCategories,
  onToggleAllCategories,
  activeTab,
  setActiveTab,
  searchQuery,
  onSearchChange,
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const currentCatObj = categories.find((c) => c.id === activeCategory);

  // Desplaza suavemente directo al inicio de la sección de platos
  const scrollToMenu = () => {
    setTimeout(() => {
      const menuElement = document.getElementById('menu-content');
      if (menuElement) {
        menuElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 50);
  };

  const handlePickCategory = (catId) => {
    onSelectCategory(catId);
    setIsMenuOpen(false);
    scrollToMenu();
  };

  const handlePickAll = () => {
    onToggleAllCategories();
    setIsMenuOpen(false);
    scrollToMenu();
  };

  return (
    <>
      {isMenuOpen && (
        <div
          className="fixed inset-0 z-20 bg-[#1E2124]/40 backdrop-blur-xs transition-opacity"
          onClick={() => setIsMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <nav
        aria-label="Navegación y categorías del menú"
        className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#D5D7DC] shadow-xs"
      >
        <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-3 relative">
          {/* Contenedor Flex al mismo nivel: Izquierda (Categorías/Ver Todo), Centro (Buscador), Derecha (Menú/Reservar Mesa) */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            {/* Lado Izquierdo: Categorías y Ver Todo (Solo en pestaña Menú) */}
            <div className="flex flex-wrap items-center justify-between lg:justify-start gap-2.5">
              {activeTab === 'menu' && (
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsMenuOpen((prev) => !prev)}
                    aria-expanded={isMenuOpen}
                    aria-label="Desplegar lista de categorías"
                    className={`inline-flex items-center gap-2.5 px-4 py-2 rounded-xl border transition-all duration-200 cursor-pointer ${
                      isMenuOpen || !showAllCategories
                        ? 'bg-[#1E2124] text-[#F7F8FA] border-[#1E2124] font-bold shadow-sm'
                        : 'bg-white hover:bg-[#F7F8FA] text-[#1E2124] border-[#D5D7DC]'
                    }`}
                  >
                    {isMenuOpen ? (
                      <X className="w-5 h-5 stroke-[2.5] text-[#C8B9A6]" />
                    ) : (
                      <Menu className="w-5 h-5 stroke-[2.5] text-[#C8B9A6]" />
                    )}
                    <div className="text-left">
                      <div className="text-xs sm:text-sm font-bold leading-tight flex items-center gap-1.5">
                        <span>Categorías</span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#C8B9A6] transition-transform duration-200 ${
                            isMenuOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </div>
                      <div
                        className={`text-[10px] leading-tight mt-0.5 ${
                          isMenuOpen || !showAllCategories
                            ? 'text-[#C8B9A6] font-medium'
                            : 'text-[#A0A5AF]'
                        }`}
                      >
                        {showAllCategories
                          ? 'Seleccionar sección'
                          : `${currentCatObj?.name || ''}${
                              currentCatObj?.kichwa
                                ? ` · ${currentCatObj.kichwa}`
                                : ''
                            }`}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={handlePickAll}
                    className={`px-4 py-2 rounded-xl text-left transition-all duration-200 border cursor-pointer ${
                      showAllCategories
                        ? 'bg-[#1E2124] text-[#F7F8FA] border-[#1E2124] font-bold shadow-sm'
                        : 'bg-white text-[#1E2124] border-[#D5D7DC] hover:bg-[#F7F8FA]'
                    }`}
                  >
                    <div className="text-xs sm:text-sm font-semibold leading-tight">
                      Ver Todo
                    </div>
                    <div
                      className={`text-[10px] leading-tight mt-0.5 italic ${
                        showAllCategories
                          ? 'text-[#C8B9A6] font-medium'
                          : 'text-[#4A525D]'
                      }`}
                    >
                      Tukuy Mikuna
                    </div>
                  </button>
                </div>
              )}

              {/* Pestañas Menú y Reservar Mesa visibles en móvil en la misma fila superior */}
              <div className="flex lg:hidden items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('menu');
                    setIsMenuOpen(false);
                    scrollToMenu();
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all shadow-sm cursor-pointer ${
                    activeTab === 'menu'
                      ? 'bg-[#1E2124] text-[#F7F8FA] border-[#1E2124] font-bold'
                      : 'bg-white text-[#1E2124] border-[#D5D7DC] hover:bg-[#F7F8FA]'
                  }`}
                >
                  <UtensilsCrossed className="w-4 h-4 text-[#C8B9A6]" />
                  <span>Menú</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('reservas');
                    setIsMenuOpen(false);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all shadow-sm cursor-pointer ${
                    activeTab === 'reservas'
                      ? 'bg-[#1E2124] text-[#F7F8FA] border-[#1E2124] font-bold'
                      : 'bg-white text-[#1E2124] border-[#D5D7DC] hover:bg-[#F7F8FA]'
                  }`}
                >
                  <Calendar className="w-4 h-4 text-[#C8B9A6]" />
                  <span>Reservar Mesa</span>
                </button>
              </div>
            </div>

            {/* CENTRO: Barra de búsqueda integrada al mismo nivel */}
            {activeTab === 'menu' && (
              <div className="relative flex-1 lg:max-w-md w-full">
                <Search className="w-4 h-4 text-[#4A525D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Buscar plato, ingrediente o término kichwa..."
                  className="w-full pl-10 pr-9 py-2.5 bg-[#F7F8FA] border border-[#D5D7DC] focus:border-[#1E2124] rounded-xl text-xs sm:text-sm text-[#1E2124] placeholder-[#4A525D] focus:outline-none transition-all shadow-inner"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Limpiar búsqueda"
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#4A525D] hover:text-[#1E2124] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}

            {/* Lado Derecho (Desktop): Pestañas Menú y Reservar Mesa */}
            <div className="hidden lg:flex items-center gap-2.5 ml-auto">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('menu');
                  setIsMenuOpen(false);
                  scrollToMenu();
                }}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all shadow-sm cursor-pointer ${
                  activeTab === 'menu'
                    ? 'bg-[#1E2124] text-[#F7F8FA] border-[#1E2124] font-bold'
                    : 'bg-white text-[#1E2124] border-[#D5D7DC] hover:bg-[#F7F8FA]'
                }`}
              >
                <UtensilsCrossed className="w-4 h-4 text-[#C8B9A6]" />
                <span>Menú</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('reservas');
                  setIsMenuOpen(false);
                }}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all shadow-sm cursor-pointer ${
                  activeTab === 'reservas'
                    ? 'bg-[#1E2124] text-[#F7F8FA] border-[#1E2124] font-bold'
                    : 'bg-white text-[#1E2124] border-[#D5D7DC] hover:bg-[#F7F8FA]'
                }`}
              >
                <Calendar className="w-4 h-4 text-[#C8B9A6]" />
                <span>Reservar Mesa</span>
              </button>
            </div>
          </div>

          {/* Menú desplegable flotante de categorías */}
          {isMenuOpen && activeTab === 'menu' && (
            <div className="absolute left-4 sm:left-6 lg:left-10 top-full mt-2 w-72 sm:w-80 rounded-2xl bg-white border border-[#D5D7DC] shadow-xl overflow-hidden z-40">
              <div className="px-4 py-2.5 bg-[#1E2124] text-[#F7F8FA] border-b border-[#4A525D] flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#C8B9A6]">
                  Menú por Categorías
                </span>
                <span className="text-[10px] text-[#A0A5AF]">
                  {categories.length} secciones
                </span>
              </div>

              <ul className="divide-y divide-[#D5D7DC] max-h-[70vh] overflow-y-auto">
                {categories.map((cat) => {
                  const isActive =
                    !showAllCategories && activeCategory === cat.id;
                  const countInCart = categoryCounts[cat.id] || 0;

                  return (
                    <li key={cat.id}>
                      <button
                        type="button"
                        onClick={() => handlePickCategory(cat.id)}
                        className={`w-full px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#4A525D]/10 text-[#1E2124] font-bold'
                            : 'text-[#1E2124] hover:bg-[#F7F8FA]'
                        }`}
                      >
                        <div className="flex items-baseline gap-2 min-w-0">
                          <span className="text-sm font-semibold truncate">
                            {cat.name}
                          </span>
                          {cat.kichwa && (
                            <span className="text-xs italic text-[#4A525D] truncate">
                              / {cat.kichwa}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {countInCart > 0 && (
                            <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-extrabold bg-[#4A525D] text-white">
                              {countInCart}
                            </span>
                          )}
                          <ChevronRight
                            className={`w-4 h-4 ${
                              isActive ? 'text-[#1E2124]' : 'text-[#A0A5AF]'
                            }`}
                          />
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </nav>
    </>
  );
}