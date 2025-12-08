
import React, { useState, useEffect } from 'react';
import { Cookie } from 'lucide-react';
import { Link } from 'react-router-dom';

export const CookieBanner: React.FC = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('cookie-consent');
    if (!consent) {
      setTimeout(() => setShow(true), 2000);
    }
  }, []);

  const accept = () => {
    localStorage.setItem('cookie-consent', 'true');
    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[100] bg-zinc-900 border-t border-mira-red/20 p-4 md:p-6 animate-fade-in-up shadow-[0_-10px_40px_rgba(0,0,0,0.8)]">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-mira-red/10 rounded-full hidden sm:block">
            <Cookie className="text-mira-red" size={24} />
          </div>
          <div>
            <h3 className="font-bold text-white text-sm mb-1">Valoramos tu privacidad</h3>
            <p className="text-gray-400 text-xs md:text-sm leading-relaxed max-w-2xl">
              Utilizamos cookies propias y de terceros para mejorar tu experiencia y analizar el tráfico. 
              Al continuar navegando, aceptas nuestra <Link to="/legal" className="text-mira-red hover:underline">política de privacidad</Link>.
            </p>
          </div>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <button 
            onClick={() => setShow(false)}
            className="flex-1 md:flex-none px-6 py-3 bg-transparent border border-white/10 hover:bg-white/5 text-white text-xs font-bold uppercase tracking-widest rounded transition-colors"
          >
            Rechazar
          </button>
          <button 
            onClick={accept}
            className="flex-1 md:flex-none px-8 py-3 bg-mira-red hover:bg-red-600 text-white text-xs font-bold uppercase tracking-widest rounded transition-colors shadow-lg shadow-mira-red/20"
          >
            Aceptar
          </button>
        </div>
      </div>
    </div>
  );
};
