
import React, { useState } from 'react';
import { ShopItem, User } from '../types';
import { ShoppingBag, Star, User as UserIcon, Search, LogOut } from 'lucide-react';
import { ProductDetailModal, CartSidebar, AuthModal } from '../components/ShopUI';

interface ShopProps {
  products: ShopItem[];
  cart: ShopItem[];
  addToCart: (item: ShopItem) => void;
  isCartOpen: boolean;
  setIsCartOpen: (isOpen: boolean) => void;
  removeFromCart: (index: number) => void;
  user: User | null;
  onLogin: (user: User) => void;
  onLogout: () => void;
}

export const Shop: React.FC<ShopProps> = ({ 
    products, 
    cart, 
    addToCart, 
    isCartOpen, 
    setIsCartOpen, 
    removeFromCart,
    user,
    onLogin,
    onLogout
}) => {
  const [selectedProduct, setSelectedProduct] = useState<ShopItem | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const handleLogoutClick = () => {
    if (window.confirm(`¿Cerrar sesión de ${user?.name}?`)) {
        onLogout();
    }
  };

  return (
    <div className="min-h-screen bg-black text-white relative">
       
       {/* Global Overlays */}
       <CartSidebar 
            isOpen={isCartOpen} 
            onClose={() => setIsCartOpen(false)} 
            cart={cart} 
            onRemove={removeFromCart} 
       />
       
       {selectedProduct && (
         <ProductDetailModal 
            product={selectedProduct} 
            onClose={() => setSelectedProduct(null)} 
            onAddToCart={addToCart}
         />
       )}

       <AuthModal 
            isOpen={isAuthOpen} 
            onClose={() => setIsAuthOpen(false)}
            onLogin={onLogin} 
       />

       {/* Hero / Header */}
       <div className="pt-32 pb-12 relative overflow-hidden border-b border-white/5">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-zinc-800 via-black to-black opacity-40"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col md:flex-row justify-between items-end gap-6">
            <div>
                <h1 className="font-display font-black text-5xl md:text-7xl text-outline mb-2">STORE</h1>
                <p className="text-gray-400 font-light text-lg">Herramientas profesionales para creadores.</p>
            </div>

            {/* Shop Interaction Bar */}
            <div className="flex items-center gap-4 bg-zinc-900/80 backdrop-blur-md p-2 rounded-full border border-white/10">
                {user ? (
                     <button 
                        onClick={handleLogoutClick}
                        className="flex items-center gap-2 px-4 py-2 hover:bg-white/10 rounded-full transition-colors text-sm font-bold uppercase tracking-wider text-mira-red border border-mira-red/20"
                        title="Cerrar Sesión"
                    >
                        <UserIcon size={18} /> <span className="hidden sm:inline">{user.name}</span>
                        <LogOut size={14} className="ml-1 opacity-50" />
                    </button>
                ) : (
                    <button 
                        onClick={() => setIsAuthOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 hover:bg-white/10 rounded-full transition-colors text-sm font-bold uppercase tracking-wider"
                    >
                        <UserIcon size={18} /> <span className="hidden sm:inline">Cuenta</span>
                    </button>
                )}
                
                <div className="w-[1px] h-6 bg-white/20"></div>
                <button 
                    onClick={() => setIsCartOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-white text-black hover:bg-gray-200 rounded-full transition-colors text-sm font-bold uppercase tracking-wider relative"
                >
                    <ShoppingBag size={18} /> 
                    <span className="hidden sm:inline">Carrito</span>
                    {cart.length > 0 && (
                        <span className="absolute -top-1 -right-1 bg-mira-red text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full border-2 border-black">
                            {cart.length}
                        </span>
                    )}
                </button>
            </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        
        {/* Filters / Search Placeholder */}
        <div className="flex justify-end mb-8">
             <div className="relative group w-full max-w-xs">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-white transition-colors" size={18} />
                <input 
                    type="text" 
                    placeholder="Buscar productos..." 
                    className="w-full bg-zinc-900 border border-white/10 rounded-lg py-2 pl-10 text-white focus:outline-none focus:border-mira-red transition-colors"
                />
             </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.map((item) => (
            <div 
                key={item.id} 
                className="group relative bg-zinc-900/40 border border-white/5 rounded-2xl overflow-hidden hover:border-mira-red/30 transition-all duration-300 hover:shadow-2xl hover:shadow-mira-red/5 flex flex-col cursor-pointer"
                onClick={() => setSelectedProduct(item)}
            >
              <div className="aspect-square overflow-hidden relative">
                <img 
                  src={item.imageUrl} 
                  alt={item.title} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute top-4 right-4 bg-black/80 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-full border border-white/10 z-10">
                    {item.type}
                </div>
                
                {/* Overlay on hover */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="bg-white text-black px-6 py-2 rounded-full text-xs font-bold uppercase tracking-widest transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                        Ver Detalles
                    </span>
                </div>
              </div>
              
              <div className="p-8 flex-1 flex flex-col">
                <div className="flex items-center gap-1 mb-2 text-mira-red">
                    <Star size={12} fill="currentColor" />
                    <Star size={12} fill="currentColor" />
                    <Star size={12} fill="currentColor" />
                    <Star size={12} fill="currentColor" />
                    <Star size={12} fill="currentColor" />
                </div>
                <h3 className="font-display font-bold text-2xl mb-2 leading-tight flex-1">{item.title}</h3>
                
                <div className="flex justify-between items-center mt-6 pt-6 border-t border-white/5">
                  <span className="text-3xl font-light text-white">{item.price.toFixed(2)}€</span>
                  <button 
                    onClick={(e) => {
                        e.stopPropagation();
                        addToCart(item);
                    }}
                    className="bg-white text-black hover:bg-gray-200 px-6 py-3 rounded-full text-sm font-bold uppercase tracking-wide transition-colors flex items-center gap-2 hover:scale-105 transform duration-300 z-20"
                  >
                    <ShoppingBag size={18} /> Add
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
