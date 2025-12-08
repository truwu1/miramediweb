
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Logo } from './Logo';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  isShopEnabled: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ isShopEnabled }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Inicio', path: '/' },
    { name: 'Nosotros', path: '/about' },
    { name: 'Trabajos', path: '/portfolio' },
    ...(isShopEnabled ? [{ name: 'Tienda', path: '/shop' }] : []),
    { name: 'Contacto', path: '/contact' },
  ];

  const isActive = (path: string) => location.pathname === path;

  // Determine if we should show the full glass effect (scrolled or mobile menu open)
  const showBackground = scrolled || isOpen;

  return (
    <>
      <div className="fixed top-0 left-0 right-0 z-50 flex justify-center pt-6 px-4">
        {/* Navbar Container with Rotating Border Effect */}
        <div className={`relative group transition-all duration-500 ease-in-out w-full max-w-5xl rounded-2xl ${showBackground ? 'shadow-2xl shadow-mira-red/5' : ''}`}>
          
          {/* Animated Gradient Border (The "Beam") */}
          <div 
            className={`absolute -inset-[1px] rounded-2xl overflow-hidden transition-opacity duration-500 ${showBackground ? 'opacity-100' : 'opacity-0'}`}
          >
             <div className="absolute inset-[-100%] animate-spin-slow bg-[conic-gradient(from_90deg_at_50%_50%,#00000000_50%,#E5294C_100%)] opacity-40 blur-sm"></div>
          </div>

          {/* Static Subtle Red Border (Always present when scrolled) */}
          <div className={`absolute inset-0 rounded-2xl border border-mira-red/20 pointer-events-none transition-opacity duration-500 ${showBackground ? 'opacity-100' : 'opacity-0'}`}></div>

          {/* Actual Navbar Content */}
          <nav 
            className={`
              relative w-full rounded-2xl px-6 py-3 transition-colors duration-500
              ${showBackground ? 'bg-black/80 backdrop-blur-xl' : 'bg-transparent'}
            `}
          >
            <div className="flex items-center justify-between">
              {/* Logo */}
              <Link to="/" className="flex-shrink-0 group relative z-10">
                <Logo className="h-8 transition-transform transform group-hover:scale-105" />
              </Link>
              
              {/* Desktop Menu */}
              <div className="hidden md:block">
                <div className="flex items-center space-x-1">
                  {navLinks.map((link) => (
                    <Link
                      key={link.name}
                      to={link.path}
                      className={`
                        relative font-sans px-4 py-2 rounded-full text-xs font-medium uppercase tracking-widest transition-all duration-300
                        ${isActive(link.path) ? 'text-white' : 'text-gray-400 hover:text-white'}
                      `}
                    >
                      {link.name}
                      {isActive(link.path) && (
                        <span className="absolute bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-mira-red rounded-full shadow-[0_0_5px_#E5294C]"></span>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
              
              {/* Mobile Button */}
              <div className="md:hidden">
                <button
                  onClick={() => setIsOpen(!isOpen)}
                  className="inline-flex items-center justify-center p-2 rounded-full text-white hover:bg-white/10 transition-colors focus:outline-none"
                >
                  {isOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
              </div>
            </div>
          </nav>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <div 
        className={`
          fixed inset-x-4 top-24 z-40 md:hidden bg-black/90 backdrop-blur-xl border border-mira-red/20 rounded-2xl overflow-hidden transition-all duration-300 origin-top
          ${isOpen ? 'opacity-100 scale-100 translate-y-0 shadow-lg shadow-mira-red/10' : 'opacity-0 scale-95 -translate-y-4 pointer-events-none'}
        `}
      >
        <div className="px-4 py-6 space-y-4 flex flex-col items-center">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              onClick={() => setIsOpen(false)}
              className={`
                text-xl font-display font-bold uppercase tracking-widest transition-colors
                ${isActive(link.path) ? 'text-mira-red' : 'text-white/70 hover:text-white'}
              `}
            >
              {link.name}
            </Link>
          ))}
        </div>
      </div>
    </>
  );
};
