
import React, { useState } from 'react';
import { ShopItem, User as UserType } from '../types';
import { X, ShoppingBag, Trash2, Plus, Minus, User, Mail, Lock, ArrowRight, Loader2, MessageCircle, ChevronLeft, ChevronRight, Play } from 'lucide-react';

// --- PRODUCT DETAIL MODAL ---
interface ProductDetailModalProps {
  product: ShopItem;
  onClose: () => void;
  onAddToCart: (item: ShopItem) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({ product, onClose, onAddToCart }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const images = product.galleryUrls && product.galleryUrls.length > 0 
    ? product.galleryUrls 
    : [product.imageUrl];

  const nextSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentSlide((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const prevSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentSlide((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/95 backdrop-blur-md animate-fade-in-up p-4">
      <div className="bg-zinc-900 border border-white/10 w-full max-w-4xl rounded-2xl overflow-hidden relative shadow-2xl flex flex-col md:flex-row max-h-[90vh]">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-50 p-2 bg-black/50 hover:bg-white text-white hover:text-black rounded-full transition-colors"
        >
          <X size={20} />
        </button>

        {/* Media Section */}
        <div className="w-full md:w-1/2 bg-black relative group flex items-center justify-center">
           
           {/* LOGIC: Video > Slider > Single Image */}
           
           {product.videoUrl ? (
               <div className="w-full h-full relative">
                   <video 
                     src={product.videoUrl}
                     autoPlay
                     loop
                     muted
                     playsInline
                     controls={true}
                     className="w-full h-64 md:h-full object-cover"
                   />
                   <div className="absolute top-4 right-14 bg-mira-red/90 text-white text-[10px] font-bold px-2 py-1 rounded-sm uppercase tracking-wider flex items-center gap-1">
                      <Play size={10} fill="currentColor"/> Preview
                   </div>
               </div>
           ) : (
               <div className="w-full h-full relative">
                   <img 
                    src={images[currentSlide]} 
                    alt={`${product.title} view ${currentSlide + 1}`} 
                    className="w-full h-64 md:h-full object-cover"
                   />
                   
                   {/* Slider Controls (Only if multiple images) */}
                   {images.length > 1 && (
                       <>
                           <button 
                                onClick={prevSlide}
                                className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 hover:bg-white text-white hover:text-black rounded-full transition-colors opacity-0 group-hover:opacity-100"
                           >
                                <ChevronLeft size={20} />
                           </button>
                           <button 
                                onClick={nextSlide}
                                className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 hover:bg-white text-white hover:text-black rounded-full transition-colors opacity-0 group-hover:opacity-100"
                           >
                                <ChevronRight size={20} />
                           </button>
                           <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                                {images.map((_, idx) => (
                                    <div 
                                        key={idx}
                                        className={`w-1.5 h-1.5 rounded-full transition-all ${idx === currentSlide ? 'bg-mira-red w-4' : 'bg-white/50'}`}
                                    />
                                ))}
                           </div>
                       </>
                   )}
               </div>
           )}

           <div className="absolute top-4 left-4 bg-mira-red text-white text-xs font-bold px-3 py-1 rounded-sm uppercase tracking-wider z-10">
             {product.type}
           </div>
        </div>

        {/* Info Section */}
        <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col overflow-y-auto">
           <h2 className="font-display font-bold text-3xl md:text-4xl text-white mb-2">{product.title}</h2>
           <span className="text-2xl font-light text-mira-red mb-6 block">{product.price.toFixed(2)}€</span>
           
           <div className="prose prose-invert mb-8">
             <p className="text-gray-300 font-light leading-relaxed">
               {product.description || "Sin descripción disponible para este producto."}
             </p>
             <ul className="text-sm text-gray-400 mt-4 space-y-2 list-disc pl-4">
                <li>Entrega digital inmediata (para software)</li>
                <li>Soporte técnico incluido</li>
                <li>Garantía de calidad Mira Media</li>
             </ul>
           </div>

           <div className="mt-auto pt-6 border-t border-white/10">
              <button 
                onClick={() => {
                    onAddToCart(product);
                    onClose();
                }}
                className="w-full py-4 bg-white hover:bg-gray-200 text-black font-bold uppercase tracking-widest rounded-sm transition-transform active:scale-95 flex items-center justify-center gap-2"
              >
                <ShoppingBag size={20} /> Añadir al Carrito
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};

// --- CART SIDEBAR (WHATSAPP CATALOG MODE) ---
interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  cart: ShopItem[];
  onRemove: (index: number) => void;
}

export const CartSidebar: React.FC<CartSidebarProps> = ({ isOpen, onClose, cart, onRemove }) => {
  const total = cart.reduce((sum, item) => sum + item.price, 0);

  const handleCheckout = () => {
      // Build WhatsApp Message
      let message = `Hola Mira Media! 👋\nEstoy interesado en los siguientes productos:\n\n`;
      cart.forEach(item => {
          message += `• ${item.title} (${item.price}€)\n`;
      });
      message += `\n*Total: ${total.toFixed(2)}€*`;
      message += `\n\n¿Podrían indicarme los pasos para finalizar la compra?`;

      const encodedMessage = encodeURIComponent(message);
      // Replace with your real phone number
      const phoneNumber = '34684065905'; 
      const url = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
      
      window.open(url, '_blank');
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
            className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={onClose}
        ></div>
      )}

      {/* Sidebar */}
      <div className={`fixed top-0 right-0 z-[70] h-full w-full max-w-md bg-zinc-950 border-l border-white/10 shadow-2xl transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex flex-col h-full">
            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-zinc-900">
                <h2 className="font-display font-bold text-xl text-white flex items-center gap-2">
                    <ShoppingBag size={20} /> Tu Carrito ({cart.length})
                </h2>
                <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                    <X size={24} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {cart.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-gray-500">
                        <ShoppingBag size={48} className="mb-4 opacity-20" />
                        <p>El carrito está vacío.</p>
                    </div>
                ) : (
                    cart.map((item, index) => (
                        <div key={`${item.id}-${index}`} className="flex gap-4 bg-zinc-900/50 p-3 rounded-lg border border-white/5 animate-fade-in-up">
                            <img src={item.imageUrl} alt={item.title} className="w-20 h-20 object-cover rounded bg-zinc-800" />
                            <div className="flex-1 flex flex-col justify-between">
                                <div>
                                    <h4 className="font-bold text-white text-sm leading-tight">{item.title}</h4>
                                    <span className="text-xs text-gray-400 uppercase">{item.type}</span>
                                </div>
                                <div className="flex justify-between items-end">
                                    <span className="font-mono text-mira-red">{item.price.toFixed(2)}€</span>
                                    <button 
                                        onClick={() => onRemove(index)}
                                        className="text-gray-500 hover:text-red-500 transition-colors p-1"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <div className="p-6 border-t border-white/10 bg-zinc-900">
                <div className="flex justify-between items-center mb-6">
                    <span className="text-gray-400 uppercase text-sm tracking-widest">Total Estimado</span>
                    <span className="text-2xl font-bold text-white">{total.toFixed(2)}€</span>
                </div>
                
                <button 
                    onClick={handleCheckout}
                    disabled={cart.length === 0}
                    className="w-full py-4 bg-[#25D366] hover:bg-[#20bd5a] disabled:bg-gray-800 disabled:text-gray-500 text-white font-bold uppercase tracking-widest rounded transition-colors flex items-center justify-center gap-2 shadow-lg shadow-green-900/20"
                >
                    <MessageCircle size={20} /> Finalizar en WhatsApp
                </button>
                <p className="text-center text-xs text-gray-500 mt-4">
                    Serás redirigido a WhatsApp para confirmar stock y método de pago con nuestro equipo.
                </p>
            </div>
        </div>
      </div>
    </>
  );
};

// --- AUTH MODAL (Simplified for Supabase/Mock) ---
interface AuthModalProps {
    isOpen: boolean;
    onClose: () => void;
    onLogin: (user: UserType) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLogin }) => {
    // Auth logic handled by Supabase in Login.tsx mostly, 
    // keeping this for "Client" login if needed later
    if (!isOpen) return null;
    return null; // Placeholder as Auth is now handled by Admin Login
};
