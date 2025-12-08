
import React from 'react';
import { Instagram, Linkedin, Facebook, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SiteConfig } from '../types';
import { Logo } from './Logo';

interface FooterProps {
  contactInfo: SiteConfig['contact'];
}

export const Footer: React.FC<FooterProps> = ({ contactInfo }) => {
  return (
    <footer className="bg-black text-white py-12 border-t border-mira-grey/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          {/* Brand */}
          <div className="flex flex-col items-center md:items-start">
             <Link to="/" className="mb-4 hover:opacity-80 transition-opacity">
                <Logo className="h-8" />
             </Link>
            <p className="text-gray-400 text-sm text-center md:text-left">
              Capturando emociones. Creando historias.
            </p>
          </div>

          {/* Social */}
          <div className="flex justify-center space-x-6">
            <a href="#" className="text-gray-400 hover:text-mira-red transition-colors">
              <Instagram size={24} />
            </a>
            <a href="#" className="text-gray-400 hover:text-mira-red transition-colors">
              <Linkedin size={24} />
            </a>
            <a href="#" className="text-gray-400 hover:text-mira-red transition-colors">
              <Facebook size={24} />
            </a>
          </div>

          {/* Contact Info & Hidden Admin */}
          <div className="flex flex-col items-center md:items-end gap-2">
            <div className="text-xs text-gray-500 text-right hidden md:block">
                <p>{contactInfo.email}</p>
                <p>{contactInfo.address}</p>
            </div>
            {/* Admin Gear Only */}
            <Link to="/admin" className="text-zinc-800 hover:text-zinc-600 transition-colors mt-2 md:mt-0 p-2" aria-label="Admin Panel">
              <Settings size={14} />
            </Link>
          </div>
        </div>
        
        <div className="mt-8 text-center text-gray-500 text-xs border-t border-white/10 pt-8">
          &copy; {new Date().getFullYear()} Mira Media. Todos los derechos reservados.
        </div>
      </div>
    </footer>
  );
};
