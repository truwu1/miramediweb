
import React, { useEffect, useRef } from 'react';
import { ArrowRight, ShoppingBag, Users, PlayCircle, Zap, ChevronRight, ChevronLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Project, SiteConfig } from '../types';
import { SHOP_ITEMS } from '../constants';

interface HomeProps {
  featuredProjects: Project[];
  config: SiteConfig['home'];
  contactInfo: SiteConfig['contact'];
  isShopEnabled: boolean;
}

export const Home: React.FC<HomeProps> = ({ featuredProjects, config, contactInfo, isShopEnabled }) => {
  const observerRef = useRef<IntersectionObserver | null>(null);
  const shopSliderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    observerRef.current = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-fade-in-up');
          entry.target.classList.remove('opacity-0');
          observerRef.current?.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal').forEach((el) => {
      el.classList.add('opacity-0');
      observerRef.current?.observe(el);
    });

    return () => observerRef.current?.disconnect();
  }, []);

  const scrollShop = (direction: 'left' | 'right') => {
    if (shopSliderRef.current) {
      const scrollAmount = 320; // Width of card + gap
      const currentScroll = shopSliderRef.current.scrollLeft;
      shopSliderRef.current.scrollTo({
        left: direction === 'left' ? currentScroll - scrollAmount : currentScroll + scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  // Structured Data for Local Business (SEO)
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "AudiovisualProductionCompany", // Specific type if available, otherwise ProfessionalService or Organization
    "name": "Mira Media",
    "url": window.location.href,
    "description": config.seoDescription,
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Almería",
      "addressCountry": "ES"
    },
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": contactInfo.phone,
      "contactType": "customer service",
      "email": contactInfo.email
    },
    "sameAs": [
      "https://instagram.com",
      "https://linkedin.com",
      "https://facebook.com"
    ]
  };

  return (
    <div className="min-h-screen bg-black overflow-x-hidden">
      {/* SEO Meta Tags */}
      <Helmet>
        <title>{config.seoTitle}</title>
        <meta name="description" content={config.seoDescription} />
        <meta name="keywords" content={config.seoKeywords} />
        
        {/* Open Graph / Facebook / LinkedIn */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content={config.seoTitle} />
        <meta property="og:description" content={config.seoDescription} />
        <meta property="og:url" content={window.location.href} />
        <meta property="og:image" content={featuredProjects[0]?.imageUrl} />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={config.seoTitle} />
        <meta name="twitter:description" content={config.seoDescription} />
        <meta name="twitter:image" content={featuredProjects[0]?.imageUrl} />

        {/* Structured Data Script */}
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      </Helmet>

      {/* Hero Section with Video */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <video 
            autoPlay 
            loop 
            muted 
            playsInline 
            className="w-full h-full object-cover opacity-60"
            src={config.videoUrl}
          >
          </video>
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
        </div>

        <div className="relative z-10 text-center px-4 w-full max-w-7xl mx-auto flex flex-col items-center">
            {/* Semantic Header Grouping for SEO */}
            <hgroup className="mb-8">
                <h1 className="font-display font-black text-6xl md:text-8xl lg:text-9xl tracking-tighter text-white uppercase leading-[0.85] mix-blend-overlay opacity-80">
                {config.heroTitle1}
                </h1>
                <h2 className="font-display font-black text-6xl md:text-8xl lg:text-9xl tracking-tighter uppercase leading-[0.85] text-outline hover:text-white transition-colors duration-700 cursor-default">
                {config.heroTitle2}
                </h2>
            </hgroup>

            <p className="font-sans text-lg md:text-xl text-gray-300 mb-12 max-w-xl mx-auto font-light tracking-wide animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
              {config.subtext}
            </p>

            <div className="flex flex-col sm:flex-row gap-6 animate-fade-in-up" style={{ animationDelay: '0.8s' }}>
               <Link to="/portfolio" className="group relative px-8 py-3 overflow-hidden rounded-full bg-white text-black font-bold uppercase tracking-widest transition-all hover:bg-gray-200">
                  <span className="relative z-10 flex items-center gap-2">Ver Reel <PlayCircle size={18}/></span>
               </Link>
            </div>
        </div>
        
        <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 animate-bounce text-white/50">
            <div className="w-[1px] h-16 bg-gradient-to-b from-transparent via-white to-transparent"></div>
        </div>
      </section>

      {/* Philosophy / About Teaser */}
      <section className="py-32 bg-black relative border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                <div className="reveal space-y-8">
                    <span className="text-mira-red font-bold tracking-[0.3em] text-xs uppercase">Filosofía</span>
                    <h2 className="font-display font-bold text-4xl md:text-6xl text-white leading-tight">
                        Creamos lo que <br/>
                        <span className="text-gray-500 italic">otros imaginan.</span>
                    </h2>
                    <p className="text-gray-400 text-lg leading-relaxed font-light">
                        En Mira Media, entendemos el lenguaje de la luz y el movimiento. 
                        Somos un colectivo de creativos obsesionados con la perfección técnica 
                        y la narrativa emocional. No buscamos clientes, buscamos cómplices 
                        para crear obras maestras.
                    </p>
                    <Link to="/about" className="inline-flex items-center text-white border-b border-mira-red pb-1 hover:text-mira-red transition-colors mt-4">
                        Conoce al equipo <ArrowRight size={16} className="ml-2" />
                    </Link>
                </div>
                <div className="reveal relative">
                    <div className="absolute -inset-4 bg-gradient-to-r from-mira-red to-purple-900 rounded-lg opacity-20 blur-2xl animate-pulse-slow"></div>
                    <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-gray-900">
                        <img 
                            src="https://picsum.photos/id/1005/800/1000" 
                            alt="Filmmaker trabajando en set de rodaje" 
                            loading="lazy"
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-700 grayscale hover:grayscale-0"
                        />
                         <div className="absolute bottom-0 left-0 p-8">
                            <Users size={48} className="text-white mb-4" />
                            <h3 className="text-2xl font-bold text-white">El Colectivo</h3>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </section>

      {/* Featured Works - Visual Stream */}
      <section className="py-24 bg-zinc-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 reveal">
            <div>
              <span className="font-display font-black text-5xl md:text-7xl text-white/5 uppercase absolute -translate-y-12 translate-x-4 select-none pointer-events-none">Work</span>
              <h2 className="font-display font-bold text-4xl mt-2 relative z-10 text-white">Últimos Proyectos</h2>
            </div>
            <Link to="/portfolio" className="hidden md:flex items-center px-6 py-2 border border-white/20 rounded-full hover:bg-white hover:text-black transition-all duration-300 mt-4 md:mt-0 text-white">
              Portfolio Completo <ArrowRight size={16} className="ml-2" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-1">
            {featuredProjects.slice(0, 3).map((project, idx) => (
              <div key={project.id} className={`reveal group relative aspect-[9/16] md:aspect-[3/4] overflow-hidden cursor-pointer border-r border-black/50 ${idx === 1 ? 'md:translate-y-12' : ''}`}>
                <img 
                  src={project.imageUrl} 
                  alt={`${project.category} - ${project.title}`} 
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-center items-center text-center p-6 backdrop-blur-sm">
                  <span className="text-mira-red text-xs font-bold uppercase tracking-widest mb-2">{project.category}</span>
                  <h3 className="font-display text-2xl font-bold text-white mb-4">{project.title}</h3>
                  <Link to="/portfolio" className="inline-block p-3 rounded-full border border-white/30 text-white hover:bg-white hover:text-black transition-colors">
                      <ArrowRight size={20} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Optimized Compact Shop Slider - CONDITIONAL RENDERING */}
      {isShopEnabled && (
        <section className="py-20 bg-black relative border-t border-white/5">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-end mb-10 reveal">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-mira-red/20 rounded-lg">
                            <Zap className="text-mira-red" size={20} />
                        </div>
                        <div>
                        <h2 className="font-display font-bold text-2xl text-white">Tools & Merch</h2>
                        <p className="text-xs text-gray-500 font-mono mt-1">EDICIÓN LIMITADA</p>
                        </div>
                    </div>
                    
                    {/* Desktop Navigation Controls */}
                    <div className="hidden md:flex gap-2">
                        <button onClick={() => scrollShop('left')} className="p-2 rounded-full border border-white/10 hover:bg-white hover:text-black text-white transition-all" aria-label="Anterior">
                            <ChevronLeft size={20} />
                        </button>
                        <button onClick={() => scrollShop('right')} className="p-2 rounded-full border border-white/10 hover:bg-white hover:text-black text-white transition-all" aria-label="Siguiente">
                            <ChevronRight size={20} />
                        </button>
                    </div>
                </div>

                {/* Slider Container */}
                <div className="relative group reveal">
                    {/* Mobile Navigation Overlays (visible on touch when needed, but usually hidden for clean look) */}
                    <button 
                    onClick={() => scrollShop('left')}
                    className="md:hidden absolute left-0 top-1/2 -translate-y-1/2 z-10 p-2 bg-black/50 backdrop-blur-sm rounded-r-lg border-y border-r border-white/10 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label="Anterior"
                    >
                    <ChevronLeft size={20} />
                    </button>
                    <button 
                    onClick={() => scrollShop('right')}
                    className="md:hidden absolute right-0 top-1/2 -translate-y-1/2 z-10 p-2 bg-black/50 backdrop-blur-sm rounded-l-lg border-y border-l border-white/10 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label="Siguiente"
                    >
                    <ChevronRight size={20} />
                    </button>

                    <div 
                        ref={shopSliderRef}
                        className="flex overflow-x-auto gap-4 snap-x snap-mandatory pb-4"
                        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }} // Hide scrollbar
                    >
                        {/* Hide Webkit Scrollbar */}
                        <style>{`
                            .no-scrollbar::-webkit-scrollbar { display: none; }
                        `}</style>

                        {SHOP_ITEMS.map((item) => (
                            <div key={item.id} className="min-w-[260px] md:min-w-[300px] snap-center bg-zinc-900/30 rounded-lg overflow-hidden border border-white/5 hover:border-mira-red/40 transition-all group/card">
                                <div className="aspect-square overflow-hidden relative">
                                    <img 
                                        src={item.imageUrl} 
                                        alt={item.title} 
                                        loading="lazy"
                                        className="w-full h-full object-cover opacity-80 group-hover/card:opacity-100 group-hover/card:scale-105 transition-all duration-500"
                                    />
                                    <div className="absolute top-3 right-3 bg-black/80 backdrop-blur-sm text-[10px] font-bold px-2 py-1 rounded border border-white/10 text-white uppercase tracking-wider">
                                        {item.type}
                                    </div>
                                </div>
                                <div className="p-4">
                                    <h3 className="font-bold text-white text-sm leading-tight mb-2 truncate">{item.title}</h3>
                                    <div className="flex justify-between items-center">
                                        <span className="text-mira-red font-mono font-bold text-sm">{item.price}€</span>
                                        <Link to="/shop" className="text-[10px] font-bold uppercase tracking-widest text-gray-500 hover:text-white flex items-center gap-1 transition-colors">
                                            Ver <ArrowRight size={10} />
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                        
                        {/* View All Card - Integrated into flow */}
                        <Link to="/shop" className="min-w-[150px] md:min-w-[200px] snap-center flex flex-col items-center justify-center bg-zinc-900/10 rounded-lg border border-white/5 hover:bg-zinc-900/30 hover:border-white/20 transition-all cursor-pointer">
                            <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/50 mb-2 group-hover:bg-mira-red group-hover:text-white transition-colors">
                                <ArrowRight size={20} />
                            </div>
                            <span className="text-gray-500 text-xs font-bold uppercase tracking-widest">Ver Tienda</span>
                        </Link>
                    </div>
                </div>
            </div>
        </section>
      )}

      {/* Final CTA */}
      <section className="py-32 relative overflow-hidden bg-zinc-950">
        <div className="max-w-5xl mx-auto px-4 relative z-10 text-center reveal">
            <h2 className="font-display font-black text-5xl md:text-7xl text-white mb-8">
                ¿LISTO PARA <br/> <span className="text-transparent bg-clip-text bg-gradient-to-r from-mira-red to-orange-500">RODAR?</span>
            </h2>
            <Link 
              to="/contact" 
              className="inline-block px-10 py-5 bg-white text-black font-bold text-lg rounded-sm hover:bg-gray-200 transition-transform transform hover:scale-105 shadow-2xl"
            >
              Iniciar Proyecto
            </Link>
        </div>
      </section>
    </div>
  );
};
