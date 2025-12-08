
import React, { useState, useEffect } from 'react';
import { Project, ProjectCategory } from '../types';
import { PlayCircle, Image, Video, Disc, Clock, X, Play, Share2, ChevronLeft, ChevronRight } from 'lucide-react';

interface PortfolioProps {
  projects: Project[];
}

export const Portfolio: React.FC<PortfolioProps> = ({ projects }) => {
  const [filter, setFilter] = useState<ProjectCategory | 'All'>('All');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);

  // Reset slide when project changes
  useEffect(() => {
    setCurrentSlide(0);
  }, [selectedProject]);

  // Keyboard Navigation Handler
  useEffect(() => {
    if (!selectedProject) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Close on Escape
      if (e.key === 'Escape') {
        setSelectedProject(null);
      }

      // Slider Navigation
      if (selectedProject.galleryUrls && selectedProject.galleryUrls.length > 1) {
        if (e.key === 'ArrowRight') {
           setCurrentSlide((prev) => 
             prev === selectedProject.galleryUrls!.length - 1 ? 0 : prev + 1
           );
        }
        if (e.key === 'ArrowLeft') {
           setCurrentSlide((prev) => 
             prev === 0 ? selectedProject.galleryUrls!.length - 1 : prev - 1
           );
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    // Disable body scroll when modal is open
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [selectedProject]);

  // Icons map
  const categoryIcons = {
    [ProjectCategory.VIDEOCLIPS]: <Disc size={18} />,
    [ProjectCategory.PHOTOGRAPHY]: <Image size={18} />,
    [ProjectCategory.VIDEO]: <Video size={18} />,
    [ProjectCategory.DRONE]: <div className="w-4 h-4 border-2 border-current rounded-sm rotate-45"></div>, 
    [ProjectCategory.WIP]: <Clock size={18} />
  };

  const filteredProjects = filter === 'All' 
    ? projects 
    : projects.filter(p => p.category === filter);

  const nextSlide = () => {
    if (!selectedProject?.galleryUrls) return;
    setCurrentSlide((prev) => (prev === selectedProject.galleryUrls!.length - 1 ? 0 : prev + 1));
  };

  const prevSlide = () => {
    if (!selectedProject?.galleryUrls) return;
    setCurrentSlide((prev) => (prev === 0 ? selectedProject.galleryUrls!.length - 1 : prev - 1));
  };

  return (
    <div className="min-h-screen bg-black">
      
      {/* Header */}
      <div className="pt-32 pb-16 bg-gradient-to-b from-zinc-900 to-black relative overflow-hidden">
        <div className="absolute top-0 right-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h1 className="font-display font-black text-6xl md:text-8xl text-outline tracking-tighter mb-4 uppercase">
            Portfolio
          </h1>
          <p className="text-gray-400 max-w-2xl mx-auto text-lg font-light">
            Explora nuestra colección de narrativas visuales. Cada frame cuenta una historia.
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="sticky top-20 md:top-24 z-30 bg-black/80 backdrop-blur-md border-b border-white/10 overflow-x-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex md:justify-center space-x-2 md:space-x-4 min-w-max">
            <button
              onClick={() => setFilter('All')}
              className={`px-6 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all ${
                filter === 'All' 
                  ? 'bg-white text-black' 
                  : 'bg-zinc-900 text-gray-500 hover:text-white border border-white/10'
              }`}
            >
              Todos
            </button>
            {Object.values(ProjectCategory).map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`flex items-center gap-2 px-6 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all ${
                  filter === cat 
                    ? 'bg-white text-black' 
                    : 'bg-zinc-900 text-gray-500 hover:text-white border border-white/10'
                }`}
              >
                {categoryIcons[cat]} {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-1">
          {filteredProjects.map((project) => (
            <div 
                key={project.id} 
                className="group relative cursor-pointer aspect-video overflow-hidden bg-zinc-900"
                onClick={() => setSelectedProject(project)}
            >
                 {/* Image */}
                <img 
                  src={project.imageUrl} 
                  alt={project.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-90 group-hover:opacity-100"
                />
                
                {/* Overlay Gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80"></div>

                {/* Hover Effect: Subtle Red Glow & Border */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-all duration-500 pointer-events-none z-10">
                    {/* Inner delicate border */}
                    <div className="absolute inset-0 border border-mira-red/40"></div>
                    {/* Slight red glow at the bottom */}
                    <div className="absolute bottom-0 left-0 right-0 h-2/3 bg-gradient-to-t from-mira-red/20 to-transparent mix-blend-overlay"></div>
                </div>

                {/* CENTRAL PLAY/VIEW ICON LOGIC */}
                <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
                  {project.videoUrl ? (
                    // Video: Prominent Play Button (Always visible, animates on hover)
                    <div className="w-16 h-16 rounded-full bg-black/40 backdrop-blur-sm border border-white/30 flex items-center justify-center transition-all duration-500 group-hover:scale-110 group-hover:bg-mira-red group-hover:border-mira-red shadow-2xl">
                      <Play className="w-8 h-8 text-white fill-white ml-1" />
                    </div>
                  ) : (
                    // Photography: Icon only on hover
                    <div className="w-16 h-16 rounded-full bg-black/40 backdrop-blur-sm border border-white/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-4 group-hover:translate-y-0">
                        <Image className="w-6 h-6 text-white" />
                    </div>
                  )}
                </div>

                {/* Content (Text Info) */}
                <div className="absolute inset-0 p-6 flex flex-col justify-end transform transition-transform z-20">
                   <span className="text-mira-red text-[10px] font-bold uppercase tracking-[0.2em] mb-2 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                      {project.category}
                   </span>
                   <h3 className="text-2xl font-display font-bold text-white mb-1 group-hover:text-white transition-colors">
                      {project.title}
                   </h3>
                   <div className="h-[1px] w-0 group-hover:w-full bg-white transition-all duration-500 mb-2"></div>
                   <p className="text-gray-400 text-xs truncate opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100">
                      {project.client || 'Mira Media Original'} • {project.year}
                   </p>
                </div>
                
                {/* Multi-image indicator (for galleries) */}
                {project.galleryUrls && project.galleryUrls.length > 0 && !project.videoUrl && (
                   <div className="absolute top-4 right-4 bg-black/60 px-2 py-1 rounded text-[10px] font-bold text-white flex items-center gap-1 z-20">
                      <Image size={10} /> 1/{project.galleryUrls.length}
                   </div>
                )}
            </div>
          ))}
        </div>
      </div>

      {/* Detail View Overlay */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-xl animate-fade-in-up">
            {/* Enhanced Close Button */}
            <button 
                onClick={() => setSelectedProject(null)}
                className="absolute top-6 right-6 z-50 group flex items-center gap-2 px-4 py-2 bg-black/50 hover:bg-white/10 backdrop-blur-md border border-white/10 rounded-full transition-all duration-300"
                title="Cerrar (Esc)"
            >
                <span className="text-xs font-bold text-white/50 group-hover:text-white hidden sm:block">ESC</span>
                <X size={24} className="text-white group-hover:scale-110 transition-transform" />
            </button>
            
            <div className="w-full h-full overflow-y-auto">
                <div className="max-w-6xl mx-auto px-4 py-20 lg:py-32">
                    
                    {/* Media Display Area */}
                    <div className="aspect-video w-full bg-black border border-white/10 rounded-xl overflow-hidden shadow-2xl mb-12 relative group">
                        
                        {/* Case 1: Video */}
                        {selectedProject.videoUrl ? (
                            <video 
                                src={selectedProject.videoUrl} 
                                controls 
                                autoPlay 
                                className="w-full h-full object-cover"
                            />
                        ) : selectedProject.galleryUrls && selectedProject.galleryUrls.length > 0 ? (
                        /* Case 2: Image Gallery Slider */
                            <div className="w-full h-full relative group">
                                <img 
                                    src={selectedProject.galleryUrls[currentSlide]} 
                                    alt={`${selectedProject.title} slide ${currentSlide}`} 
                                    className="w-full h-full object-contain bg-zinc-900"
                                />
                                
                                {/* Controls with Keyboard Hint */}
                                <button 
                                    onClick={prevSlide}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-black/50 hover:bg-mira-red border border-white/10 rounded-full text-white transition-all transform hover:scale-110"
                                    title="Anterior (Flecha Izquierda)"
                                >
                                    <ChevronLeft size={24} />
                                </button>
                                <button 
                                    onClick={nextSlide}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-black/50 hover:bg-mira-red border border-white/10 rounded-full text-white transition-all transform hover:scale-110"
                                    title="Siguiente (Flecha Derecha)"
                                >
                                    <ChevronRight size={24} />
                                </button>

                                {/* Dots */}
                                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 p-2 bg-black/20 rounded-full backdrop-blur-sm">
                                    {selectedProject.galleryUrls.map((_, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => setCurrentSlide(idx)}
                                            className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                                currentSlide === idx ? 'bg-mira-red w-6' : 'bg-white/50 hover:bg-white'
                                            }`}
                                        />
                                    ))}
                                </div>
                            </div>
                        ) : (
                        /* Case 3: Single Image */
                             <img 
                                src={selectedProject.imageUrl} 
                                alt={selectedProject.title} 
                                className="w-full h-full object-cover"
                            />
                        )}
                    </div>

                    {/* Project Info */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                        <div className="lg:col-span-2">
                            <span className="text-mira-red text-sm font-bold uppercase tracking-[0.2em] mb-2 block">
                                {selectedProject.category}
                            </span>
                            <h2 className="font-display font-bold text-4xl md:text-5xl text-white mb-6">
                                {selectedProject.title}
                            </h2>
                            <p className="text-gray-300 text-lg leading-relaxed font-light mb-8">
                                {selectedProject.description}
                            </p>
                            <div className="flex gap-4">
                                {selectedProject.videoUrl && (
                                    <button className="px-6 py-3 bg-white text-black font-bold uppercase text-sm tracking-wider rounded-sm hover:bg-gray-200 transition-colors">
                                        Ver en YouTube
                                    </button>
                                )}
                                <button className="px-6 py-3 border border-white/20 text-white font-bold uppercase text-sm tracking-wider rounded-sm hover:bg-white/10 transition-colors flex items-center gap-2">
                                    <Share2 size={16} /> Compartir
                                </button>
                            </div>
                        </div>

                        <div className="bg-zinc-900/50 p-8 rounded-xl border border-white/5 h-fit">
                            <h3 className="font-display font-bold text-xl text-white mb-6 border-b border-white/10 pb-4">Detalles del Proyecto</h3>
                            <ul className="space-y-4 text-sm">
                                <li className="flex justify-between">
                                    <span className="text-gray-500">Cliente</span>
                                    <span className="text-white font-medium">{selectedProject.client || 'N/A'}</span>
                                </li>
                                <li className="flex justify-between">
                                    <span className="text-gray-500">Año</span>
                                    <span className="text-white font-medium">{selectedProject.year || '2024'}</span>
                                </li>
                                <li className="flex justify-between">
                                    <span className="text-gray-500">Formato</span>
                                    <span className="text-white font-medium text-right">
                                        {selectedProject.videoUrl ? 'Video 4K' : 'Fotografía Digital'}
                                    </span>
                                </li>
                                <li className="flex justify-between">
                                    <span className="text-gray-500">Equipo</span>
                                    <span className="text-white font-medium">Mira Media Team</span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};
