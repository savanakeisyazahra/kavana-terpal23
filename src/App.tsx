import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { AboutPage } from './components/AboutPage';
import { AdminOrdersPage } from './components/AdminOrdersPage';
import { ArticlesPage } from './components/ArticlesPage';
import { CartDrawer } from './components/CartDrawer';
import { ContactPage } from './components/ContactPage';
import { Footer } from './components/Footer';
import { GalleryPage } from './components/GalleryPage';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { PondCalculator } from './components/PondCalculator';
import { ProductCatalog } from './components/ProductCatalog';
import { ProductDetailModal } from './components/ProductDetailModal';
import {
  CalculatorPreset,
  CartItem,
  CategoryFilter,
  KelengkapanOption,
  Product,
  ProductVariant,
} from './data/catalog';
import { PageId } from './types/navigation';

const VALID_PAGES: PageId[] = [
  'beranda',
  'produk',
  'kalkulator',
  'artikel',
  'tentang',
  'galeri',
  'kontak',
  'admin',
];

function getInitialPageFromHash(): PageId {
  const hash = window.location.hash.replace('#', '') as PageId;
  return VALID_PAGES.includes(hash) ? hash : 'beranda';
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>(getInitialPageFromHash);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [calculatorPreset, setCalculatorPreset] = useState<CalculatorPreset | null>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(getInitialPageFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = (page: PageId) => {
    setActivePage(page);
    window.location.hash = page;
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openInCalculator = (preset: CalculatorPreset) => {
    setCalculatorPreset({ ...preset });
    setSelectedProduct(null);
    navigateTo('kalkulator');
  };

  const totalCartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const addToCart = (
    product: Product,
    variant: ProductVariant,
    quantity: number,
    kelengkapan?: KelengkapanOption
  ) => {
    const extraPrice = kelengkapan?.extraPrice ?? 0;
    const kelId = kelengkapan?.id ?? 'std';
    const cartItemId = `${product.id}__${variant.id}__${kelId}`;
    const customNote = kelengkapan ? `Kelengkapan: ${kelengkapan.label}` : undefined;

    setCartItems((prev) => {
      const existing = prev.find((item) => item.cartItemId === cartItemId);
      if (existing) {
        return prev.map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...prev,
        {
          cartItemId,
          productId: product.id,
          name: product.name,
          variantLabel: variant.label,
          unitPrice: variant.price + extraPrice,
          quantity,
          customNote,
        },
      ];
    });
  };

  const addCustomPondToCart = (custom: {
    name: string;
    variantLabel: string;
    unitPrice: number;
    customNote: string;
  }) => {
    const cartItemId = `custom__${custom.name}__${custom.variantLabel}`;
    setCartItems((prev) => {
      const existing = prev.find((item) => item.cartItemId === cartItemId);
      if (existing) {
        return prev.map((item) =>
          item.cartItemId === cartItemId ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          cartItemId,
          productId: 'custom-pond',
          name: custom.name,
          variantLabel: custom.variantLabel,
          unitPrice: custom.unitPrice,
          quantity: 1,
          customNote: custom.customNote,
        },
      ];
    });
  };

  const updateCartQuantity = (cartItemId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeCartItem = (cartItemId: string) => {
    setCartItems((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const clearCart = () => setCartItems([]);

  return (
    <div className="flex min-h-dvh flex-col bg-white text-[#062A56] overflow-x-clip">
      <Header activePage={activePage} onNavigate={navigateTo} />

      <main className="flex-1 overflow-x-clip">
        <AnimatePresence mode="wait">
          <motion.div
            key={activePage}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {activePage === 'beranda' && (
              <HomePage
                onNavigate={navigateTo}
                onSelectProduct={(product) => setSelectedProduct(product)}
              />
            )}

            {activePage === 'produk' && (
              <ProductCatalog
                cartCount={totalCartCount}
                selectedCategory={selectedCategory}
                searchQuery={searchQuery}
                onCategoryChange={setSelectedCategory}
                onSearchChange={setSearchQuery}
                onSelectProduct={(product) => setSelectedProduct(product)}
                onQuickAdd={(product, variant) => addToCart(product, variant, 1)}
                onOpenCart={() => setIsCartOpen(true)}
                onNavigate={navigateTo}
                onOpenInCalculator={openInCalculator}
              />
            )}

            {activePage === 'kalkulator' && (
              <PondCalculator
                cartCount={totalCartCount}
                initialPreset={calculatorPreset}
                onOpenCart={() => setIsCartOpen(true)}
                onNavigate={navigateTo}
                onAddCustomPond={addCustomPondToCart}
              />
            )}

            {activePage === 'artikel' && <ArticlesPage onNavigate={navigateTo} />}

            {activePage === 'tentang' && <AboutPage onNavigate={navigateTo} />}

            {activePage === 'galeri' && <GalleryPage onNavigate={navigateTo} />}

            {activePage === 'kontak' && <ContactPage />}

            {activePage === 'admin' && <AdminOrdersPage onNavigate={navigateTo} />}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer onNavigate={navigateTo} />

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={addToCart}
        onBuyNow={(product, variant, quantity, kelengkapan) => {
          addToCart(product, variant, quantity, kelengkapan);
          setIsCartOpen(true);
        }}
        onOpenInCalculator={openInCalculator}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={updateCartQuantity}
        onRemoveItem={removeCartItem}
        onClearCart={clearCart}
        onOpenAdmin={() => {
          setIsCartOpen(false);
          navigateTo('admin');
        }}
      />
    </div>
  );
}
