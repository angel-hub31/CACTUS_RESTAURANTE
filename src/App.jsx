import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Compass, Sparkles, MapPin, ExternalLink } from 'lucide-react';
import Header from './components/Header';
import AboutSection from './components/AboutSection';
import CategoryTabs from './components/CategoryTabs';
import MenuCard from './components/MenuCard';
import CartBar from './components/CartBar';
import ReservationSection from './components/ReservationSection';
import AdminPanel from './components/AdminPanel';
import { CATEGORIES, RESTAURANT_INFO } from './data/menuData';
import { supabase } from './lib/supabaseClient';

const normalizeMenuItem = (row) => ({
  ...row,
  categoryId: row.category_id || row.categoryId || row.category || 'entradas',
  kichwaName: row.kichwa_name ?? row.kichwaName ?? '',
  price: Number(row.price) || 0,
  secondaryPrice:
    row.secondary_price !== null && row.secondary_price !== undefined
      ? Number(row.secondary_price)
      : row.secondaryPrice !== undefined && row.secondaryPrice !== null && row.secondaryPrice !== ''
        ? Number(row.secondaryPrice)
        : undefined,
  image: row.image || '',
});

export default function App() {
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0].id);
  const [showAllCategories, setShowAllCategories] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState({});
  const [activeTab, setActiveTab] = useState('menu');

  const [menuItems, setMenuItems] = useState([]);
  const [isLoadingMenu, setIsLoadingMenu] = useState(true);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  const fetchMenuItems = useCallback(async () => {
    setIsLoadingMenu(true);
    const { data, error } = await supabase
      .from('menu_items')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error cargando menu_items:', error.message);
      setIsLoadingMenu(false);
      return;
    }

    if (Array.isArray(data) && data.length > 0) {
      setMenuItems(data.map(normalizeMenuItem));
    } else {
      setMenuItems([]);
    }
    setIsLoadingMenu(false);
  }, []);

  useEffect(() => {
    fetchMenuItems();

    const channel = supabase
      .channel('menu-items-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'menu_items' },
        (payload) => {
          if (payload.eventType === 'INSERT' && payload.new) {
            const incoming = normalizeMenuItem(payload.new);
            setMenuItems((prev) =>
              prev.some((entry) => entry.id === incoming.id) ? prev : [...prev, incoming]
            );
          } else if (payload.eventType === 'UPDATE' && payload.new) {
            const updated = normalizeMenuItem(payload.new);
            setMenuItems((prev) =>
              prev.map((entry) => (entry.id === updated.id ? updated : entry))
            );
          } else if (payload.eventType === 'DELETE' && payload.old) {
            setMenuItems((prev) => prev.filter((entry) => entry.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchMenuItems]);

  const handleSaveMenuItem = (savedItem, isEditing) => {
    const normalized = normalizeMenuItem(savedItem);
    setMenuItems((prev) =>
      isEditing
        ? prev.map((entry) => (entry.id === normalized.id ? normalized : entry))
        : prev.some((entry) => entry.id === normalized.id)
          ? prev
          : [...prev, normalized]
    );
  };

  const handleDeleteMenuItem = (itemId) => {
    setMenuItems((prev) => prev.filter((entry) => entry.id !== itemId));
  };

  const handleAddToCart = (item) => {
    setCart((prev) => {
      const existing = prev[item.id];
      return {
        ...prev,
        [item.id]: {
          item,
          quantity: existing ? existing.quantity + 1 : 1,
        },
      };
    });
  };

  const handleRemoveFromCart = (itemId) => {
    setCart((prev) => {
      const existing = prev[itemId];
      if (!existing) return prev;
      if (existing.quantity <= 1) {
        const updated = { ...prev };
        delete updated[itemId];
        return updated;
      }
      return {
        ...prev,
        [itemId]: {
          ...existing,
          quantity: existing.quantity - 1,
        },
      };
    });
  };

  const handleClearCart = () => {
    setCart({});
  };

  const cartItems = useMemo(() => Object.values(cart), [cart]);

  const { totalCount, totalPrice, categoryCounts } = useMemo(() => {
    let count = 0;
    let price = 0;
    const catMap = {};

    for (const entry of cartItems) {
      count += entry.quantity;
      price += entry.item.price * entry.quantity;
      const catId = entry.item.categoryId || entry.item.category_id || entry.item.category;
      catMap[catId] = (catMap[catId] || 0) + entry.quantity;
    }

    return {
      totalCount: count,
      totalPrice: price,
      categoryCounts: catMap,
    };
  }, [cartItems]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesSearch =
        !normalizedQuery ||
        item.name.toLowerCase().includes(normalizedQuery) ||
        (item.kichwaName &&
          item.kichwaName.toLowerCase().includes(normalizedQuery)) ||
        (item.description &&
          item.description.toLowerCase().includes(normalizedQuery)) ||
        (item.badge && item.badge.toLowerCase().includes(normalizedQuery));

      if (!matchesSearch) return false;
      if (normalizedQuery || showAllCategories) return true;
      return (item.categoryId || item.category_id || item.category) === activeCategory;
    });
  }, [menuItems, normalizedQuery, showAllCategories, activeCategory]);

  const visibleCategories = useMemo(() => {
    if (normalizedQuery || showAllCategories) {
      return CATEGORIES.map((cat) => ({
        ...cat,
        items: filteredItems.filter(
          (i) => (i.categoryId || i.category_id || i.category) === cat.id
        ),
      })).filter((cat) => cat.items.length > 0);
    }

    const activeCatObj = CATEGORIES.find((c) => c.id === activeCategory);
    if (!activeCatObj) return [];
    return [
      {
        ...activeCatObj,
        items: filteredItems,
      },
    ];
  }, [normalizedQuery, showAllCategories, activeCategory, filteredItems]);

  const handleSelectCategory = (catId) => {
    setActiveCategory(catId);
    setShowAllCategories(false);
    setActiveTab('menu');
  };

  const handleToggleAllCategories = () => {
    setShowAllCategories(true);
    setActiveTab('menu');
  };

  const showLocationCard =
    activeTab === 'reservas' || (showAllCategories && !normalizedQuery);

  return (
    <div
      className={`min-h-screen flex flex-col bg-[#F7F8FA] text-[#1E2124] ${
        totalCount > 0 ? 'pb-48' : 'pb-16'
      }`}
    >
      <Header onOpenAdmin={() => setIsAdminOpen(true)} />
      <AboutSection />

      <CategoryTabs
        categories={CATEGORIES}
        activeCategory={activeCategory}
        onSelectCategory={handleSelectCategory}
        categoryCounts={categoryCounts}
        showAllCategories={showAllCategories && !normalizedQuery}
        onToggleAllCategories={handleToggleAllCategories}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {activeTab === 'menu' ? (
        <>
          <main
            id="menu-content"
            className="flex-1 w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 pt-6 pb-10 scroll-mt-24"
          >
            {normalizedQuery && (
              <div className="mb-5 flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white border border-[#D5D7DC] text-xs text-[#4A525D] shadow-xs">
                <span>
                  Mostrando resultados para{' '}
                  <strong className="text-[#1E2124]">“{searchQuery}”</strong> (
                  {filteredItems.length})
                </span>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-[#1E2124] hover:text-[#4A525D] font-bold underline cursor-pointer"
                >
                  Ver todo el menú
                </button>
              </div>
            )}

            {isLoadingMenu && menuItems.length === 0 ? (
              <div className="text-center py-16 px-4 rounded-3xl bg-white border border-[#D5D7DC] shadow-xs text-xs sm:text-sm text-[#4A525D]">
                Cargando carta...
              </div>
            ) : visibleCategories.length === 0 ? (
              <div className="text-center py-16 px-4 rounded-3xl bg-white border border-[#D5D7DC] shadow-xs">
                <Compass className="w-10 h-10 text-[#4A525D] mx-auto mb-3 opacity-80" />
                <h2 className="font-serif text-2xl font-bold text-[#1E2124]">
                  No encontramos coincidencias
                </h2>
                <p className="text-xs sm:text-sm text-[#4A525D] mt-1 max-w-sm mx-auto">
                  Intenta buscar otro ingrediente, bebida o explora todas las categorías de nuestra carta.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setShowAllCategories(true);
                  }}
                  className="mt-4 px-4 py-2 rounded-xl text-xs font-bold bg-[#1E2124] text-[#F7F8FA] hover:bg-[#4A525D] transition-colors cursor-pointer"
                >
                  Restablecer filtros
                </button>
              </div>
            ) : (
              <div className="space-y-10">
                {visibleCategories.map((category) => {
                  const normalItems = category.items.filter((i) => !i.secondaryPrice);
                  const listItems = category.items.filter((i) => i.secondaryPrice);

                  return (
                    <section
                      key={category.id}
                      aria-labelledby={`heading-${category.id}`}
                      className="space-y-4"
                    >
                      <div className="border-b border-[#D5D7DC] pb-2.5 flex items-baseline justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h2
                              id={`heading-${category.id}`}
                              className="font-serif text-2xl sm:text-3xl font-bold text-[#1E2124] tracking-wide"
                            >
                              {category.name}
                            </h2>
                            {category.kichwa && (
                              <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-serif italic text-[#4A525D] bg-[#C8B9A6]/25 px-2.5 py-0.5 rounded-full border border-[#C8B9A6]/50">
                                <Sparkles className="w-3 h-3 text-[#4A525D]" />
                                {category.kichwa}
                              </span>
                            )}
                          </div>
                          {category.description && (
                            <p className="text-xs font-semibold tracking-wider text-[#4A525D] mt-0.5">
                              {category.description}
                            </p>
                          )}
                        </div>
                        <span className="text-[11px] font-medium text-[#A0A5AF] shrink-0">
                          {category.items.length}{' '}
                          {category.items.length === 1 ? 'opción' : 'opciones'}
                        </span>
                      </div>

                      <div className="space-y-3">
                        {normalItems.length > 0 && (
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-4">
                            {normalItems.map((item) => (
                              <MenuCard
                                key={item.id}
                                item={item}
                                quantity={cart[item.id]?.quantity || 0}
                                secondaryQuantity={
                                  cart[`${item.id}-sec`]?.quantity || 0
                                }
                                onAdd={handleAddToCart}
                                onRemove={handleRemoveFromCart}
                              />
                            ))}
                          </div>
                        )}

                        {listItems.length > 0 && (
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-2">
                            {listItems.map((item) => (
                              <MenuCard
                                key={item.id}
                                item={item}
                                quantity={cart[item.id]?.quantity || 0}
                                secondaryQuantity={
                                  cart[`${item.id}-sec`]?.quantity || 0
                                }
                                onAdd={handleAddToCart}
                                onRemove={handleRemoveFromCart}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    </section>
                  );
                })}
              </div>
            )}
          </main>
        </>
      ) : (
        <main className="flex-1 w-full pt-8 pb-10">
          <ReservationSection />
        </main>
      )}

      <footer className="mt-auto border-t border-[#D5D7DC] bg-white pt-10 pb-10 px-4">
        <div className="w-full max-w-[1600px] mx-auto space-y-8">
          {showLocationCard && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center bg-[#F7F8FA] border border-[#D5D7DC] rounded-3xl p-4 sm:p-6 shadow-xs">
              <div className="lg:col-span-5 space-y-4 text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1E2124] border border-[#4A525D] text-[#C8B9A6] text-xs font-semibold">
                  <MapPin className="w-3.5 h-3.5 text-[#C8B9A6]" />
                  <span>Ubicación & Contacto</span>
                </div>

                <div>
                  <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E2124]">
                    C.A.C.T.U.S. {RESTAURANT_INFO.subtitle}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4A525D] mt-1">
                    Visítanos y disfruta de nuestra propuesta gastronómica ancestral y coctelería de autor.
                  </p>
                </div>

                <div className="pt-1">
                  <a
                    href={RESTAURANT_INFO.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-[#1E2124] hover:bg-[#4A525D] text-[#F7F8FA] transition-all shadow-sm"
                  >
                    <MapPin className="w-4 h-4 text-[#C8B9A6]" />
                    <span>Abrir en Google Maps</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                  </a>
                </div>

                <div className="pt-3 border-t border-[#D5D7DC]">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#4A525D] mb-3">
                    Síguenos en nuestras redes sociales
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={RESTAURANT_INFO.socials.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Instagram C.A.C.T.U.S. Runa Bar"
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-[#1E2124] text-[#1E2124] hover:text-[#F7F8FA] border border-[#D5D7DC] hover:border-[#1E2124] transition-all text-xs font-semibold shadow-2xs"
                    >
                      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                      </svg>
                      <span>Instagram</span>
                    </a>

                    <a
                      href={RESTAURANT_INFO.socials.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Facebook C.A.C.T.U.S. Runa Bar"
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-[#1E2124] text-[#1E2124] hover:text-[#F7F8FA] border border-[#D5D7DC] hover:border-[#1E2124] transition-all text-xs font-semibold shadow-2xs"
                    >
                      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                      </svg>
                      <span>Facebook</span>
                    </a>

                    <a
                      href={RESTAURANT_INFO.socials.tiktok}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="TikTok Marco Gualapuro"
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-[#1E2124] text-[#1E2124] hover:text-[#F7F8FA] border border-[#D5D7DC] hover:border-[#1E2124] transition-all text-xs font-semibold shadow-2xs"
                    >
                      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                      </svg>
                      <span>TikTok</span>
                    </a>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="relative w-full h-56 sm:h-64 rounded-2xl overflow-hidden border border-[#D5D7DC] shadow-inner bg-white">
                  <iframe
                    title="Ubicación C.A.C.T.U.S. Cocina Kichwa"
                    src={RESTAURANT_INFO.mapsEmbedUrl}
                    className="w-full h-full border-0"
                    allowFullScreen=""
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="text-center space-y-1.5 pt-2">
            <p className="font-serif text-lg text-[#1E2124] font-bold">
              C.A.C.T.U.S. · {RESTAURANT_INFO.subtitle}
            </p>
            <p className="text-xs text-[#4A525D]">
              Selecciona tus platos y envía tu pedido directamente por WhatsApp.
            </p>
            <p className="text-[11px] text-[#A0A5AF] pt-1">
              Yupaychani · Gracias por tu visita
            </p>
          </div>
        </div>
      </footer>

      <CartBar
        cartItems={cartItems}
        totalCount={totalCount}
        totalPrice={totalPrice}
        onAdd={handleAddToCart}
        onRemove={handleRemoveFromCart}
        onClearCart={handleClearCart}
      />

      <AdminPanel
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        categories={CATEGORIES}
        items={menuItems}
        onSaveItem={handleSaveMenuItem}
        onDeleteItem={handleDeleteMenuItem}
      />
    </div>
  );
}