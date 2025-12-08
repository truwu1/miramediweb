import React from 'react';
import { SiteConfig, TeamMember } from '../types';

interface AboutProps {
  config: SiteConfig['about'];
  team: TeamMember[];
}

export const About: React.FC<AboutProps> = ({ config, team }) => {
  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="pt-40 pb-20 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <h1 className="font-display font-black text-6xl md:text-9xl text-outline opacity-50 mb-4 select-none">
            NOSOTROS
          </h1>
          <h2 className="font-display font-bold text-3xl md:text-5xl -mt-8 md:-mt-12 text-white relative z-20">
            Los Creadores
          </h2>
          <p className="mt-8 text-xl text-gray-400 max-w-2xl mx-auto font-light leading-relaxed">
            Una hermandad visual. Pasión técnica. Narrativa emocional.
          </p>
        </div>
      </div>

      {/* Mission & Vision - Cinematic Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <div className="relative">
            <div className="absolute -inset-4 bg-mira-red/20 blur-3xl rounded-full opacity-50"></div>
            <img src="https://picsum.photos/id/450/600/800" alt="Filming" className="relative z-10 rounded-sm grayscale hover:grayscale-0 transition-all duration-700" />
          </div>

          <div className="space-y-16">
            <div>
              <span className="text-mira-red font-bold tracking-[0.2em] text-sm uppercase block mb-4">Nuestra Misión</span>
              <p className="text-2xl md:text-3xl font-display font-bold leading-tight text-white mb-4">
                {config.missionTitle}
              </p>
              <p className="text-gray-400 leading-relaxed font-light">
                {config.missionText}
              </p>
            </div>

            <div className="border-l-2 border-mira-red pl-8">
              <span className="text-mira-red font-bold tracking-[0.2em] text-sm uppercase block mb-4">La Visión</span>
              <p className="text-gray-300 text-lg leading-relaxed italic">
                {config.visionText}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Team - Dark Cards */}
      <div className="bg-zinc-950 py-32 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display font-black text-5xl md:text-7xl text-white/10 uppercase text-center mb-16">Equipo</h2>
          <div className={`grid gap-12 mx-auto ${team.length <= 2 ? 'grid-cols-1 md:grid-cols-2 max-w-4xl' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 max-w-7xl'}`}>
            {team.map((member) => (
              <div key={member.id} className="group relative h-[600px] w-full bg-zinc-900 overflow-hidden rounded-lg shadow-2xl">
                {/* Image Background */}
                <div className="absolute inset-0">
                  <img
                    src={member.imageUrl}
                    alt={member.name}
                    className="w-full h-full object-cover grayscale transition-all duration-700 ease-in-out group-hover:scale-110 group-hover:grayscale-0"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-80 group-hover:opacity-60 transition-opacity duration-500"></div>
                </div>

                {/* Content Overlay */}
                <div className="absolute bottom-0 left-0 w-full p-8 translate-y-4 group-hover:translate-y-0 transition-transform duration-500 ease-out">
                  {/* Decorative Red Line */}
                  <div className="h-1 w-12 bg-mira-red mb-6 transform origin-left transition-all duration-500 group-hover:w-full group-hover:shadow-[0_0_15px_rgba(229,41,76,0.6)]"></div>

                  <span className="text-white/80 font-mono text-sm tracking-[0.2em] uppercase mb-2 block">{member.role}</span>
                  <h3 className="font-display font-black text-4xl md:text-5xl text-white mb-4 leading-[0.9]">{member.name.split(' ').map((n, i) => <span key={i} className="block">{n}</span>)}</h3>

                  <div className="h-0 overflow-hidden group-hover:h-auto transition-all duration-500">
                    <p className="text-gray-300 text-base font-light leading-relaxed border-l border-white/20 pl-4 mt-2 mb-4">
                      {member.bio}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};