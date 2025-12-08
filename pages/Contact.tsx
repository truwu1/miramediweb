import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, ArrowUpRight, ArrowRight, Loader2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { SiteConfig } from '../types';
import { supabase } from '../src/integrations/supabase/client'; // Corrected import path

interface ContactProps {
  config: SiteConfig['contact'];
}

export const Contact: React.FC<ContactProps> = ({ config }) => {
  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [subject, setSubject] = useState('Presupuesto General');
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const navigate = useNavigate();

  const isSocialStrategy = subject === 'Estrategia de Contenidos / RRSS';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSocialStrategy) {
        navigate('/social-strategy');
        return;
    }

    setFormStatus('submitting');
    
    // Save to Supabase 'messages' table
    const { error } = await supabase.from('messages').insert({
        name: formData.name,
        email: formData.email,
        message: formData.message,
        subject: subject,
        created_at: new Date().toISOString()
    });

    if (error) {
        console.error('Error sending message:', error);
        setFormStatus('error');
    } else {
        setFormStatus('success');
    }
  };

  return (
    <div className="min-h-screen bg-black text-white pt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
          
          {/* Info Side */}
          <div className="space-y-12">
            <div>
              <h1 className="font-display font-black text-6xl md:text-8xl mb-8 leading-none">
                LET'S <br/> <span className="text-outline">TALK</span>
              </h1>
              <p className="text-gray-300 text-xl font-light leading-relaxed max-w-md">
                ¿Tienes un guion, una idea o simplemente una visión? Nosotros ponemos las cámaras, las luces y la acción.
              </p>
            </div>

            <div className="space-y-8 border-t border-white/10 pt-8">
              <a href={`mailto:${config.email}`} className="flex items-center justify-between group p-4 border border-white/5 rounded-lg hover:bg-white/5 transition-colors">
                <div className="flex items-center gap-4">
                    <Mail className="text-mira-red" />
                    <span className="text-lg font-bold">{config.email}</span>
                </div>
                <ArrowUpRight className="opacity-0 group-hover:opacity-100 transition-opacity" />
              </a>
              
              <a href={`tel:${config.phone.replace(/\s/g,'')}`} className="flex items-center justify-between group p-4 border border-white/5 rounded-lg hover:bg-white/5 transition-colors">
                 <div className="flex items-center gap-4">
                    <Phone className="text-mira-red" />
                    <span className="text-lg font-bold">{config.phone}</span>
                 </div>
                 <ArrowUpRight className="opacity-0 group-hover:opacity-100 transition-opacity" />
              </a>

              <div className="flex items-center justify-between p-4 border border-white/5 rounded-lg">
                 <div className="flex items-center gap-4">
                    <MapPin className="text-mira-red" />
                    <span className="text-lg font-bold">{config.address}</span>
                 </div>
              </div>
            </div>
          </div>

          {/* Form Side */}
          <div className="bg-zinc-900/30 backdrop-blur-sm p-8 md:p-12 rounded-2xl border border-white/5">
            {formStatus === 'success' ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 animate-fade-in-up">
                <div className="w-20 h-20 bg-green-500/10 border border-green-500/50 rounded-full flex items-center justify-center mb-6">
                  <Send className="text-green-500" size={32} />
                </div>
                <h3 className="text-3xl font-display font-bold text-white mb-4">¡Recibido!</h3>
                <p className="text-gray-400 text-lg mb-8">Gracias por contactarnos. Nuestro equipo revisará tu propuesta y te responderá en breve.</p>
                <button 
                  onClick={() => {
                      setFormStatus('idle');
                      setFormData({name: '', email: '', message: ''});
                  }}
                  className="px-8 py-3 bg-white text-black font-bold uppercase tracking-widest rounded-full hover:bg-gray-200 transition-colors"
                >
                  Enviar otro mensaje
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="space-y-6">
                    <div className="group">
                        <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2 group-focus-within:text-mira-red transition-colors">Asunto</label>
                        <select 
                            className="w-full bg-transparent border-b border-white/20 py-3 text-white text-xl focus:outline-none focus:border-mira-red transition-colors [&>option]:bg-black cursor-pointer"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                        >
                            <option>Presupuesto General</option>
                            <option>Videoclip</option>
                            <option>Sesión Fotográfica</option>
                            <option>Cobertura de Evento</option>
                            <option className="font-bold text-mira-red">Estrategia de Contenidos / RRSS</option>
                        </select>
                    </div>

                    {/* Conditional Rendering based on Subject */}
                    {isSocialStrategy ? (
                        <div className="animate-fade-in-up bg-mira-red/10 border border-mira-red/30 p-6 rounded-lg text-center">
                            <p className="text-white mb-4">
                                Para estrategias de redes sociales, necesitamos conocer más detalles sobre tu proyecto para darte una valoración precisa.
                            </p>
                            <p className="text-sm text-gray-400 mb-0">
                                Por favor, utiliza nuestro formulario especializado.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="group animate-fade-in-up">
                                <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2 group-focus-within:text-mira-red transition-colors">Nombre</label>
                                <input 
                                type="text" 
                                required 
                                value={formData.name}
                                onChange={e => setFormData({...formData, name: e.target.value})}
                                className="w-full bg-transparent border-b border-white/20 py-3 text-white text-xl focus:outline-none focus:border-mira-red transition-colors placeholder-white/10"
                                placeholder="John Doe"
                                />
                            </div>
                            <div className="group animate-fade-in-up">
                                <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2 group-focus-within:text-mira-red transition-colors">Email</label>
                                <input 
                                type="email" 
                                required 
                                value={formData.email}
                                onChange={e => setFormData({...formData, email: e.target.value})}
                                className="w-full bg-transparent border-b border-white/20 py-3 text-white text-xl focus:outline-none focus:border-mira-red transition-colors placeholder-white/10"
                                placeholder="john@example.com"
                                />
                            </div>
                            <div className="group animate-fade-in-up">
                                <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2 group-focus-within:text-mira-red transition-colors">Mensaje</label>
                                <textarea 
                                rows={4} 
                                required 
                                value={formData.message}
                                onChange={e => setFormData({...formData, message: e.target.value})}
                                className="w-full bg-transparent border-b border-white/20 py-3 text-white text-xl focus:outline-none focus:border-mira-red transition-colors placeholder-white/10 resize-none"
                                placeholder="Cuéntanos tu historia..."
                                ></textarea>
                            </div>
                        </>
                    )}
                </div>

                {formStatus === 'error' && <p className="text-red-500 text-sm">Error al enviar. Inténtalo de nuevo.</p>}

                <button 
                  type="submit" 
                  disabled={formStatus === 'submitting'}
                  className={`w-full font-bold py-5 rounded-sm uppercase tracking-widest transition-all transform hover:-translate-y-1 shadow-lg shadow-white/10 flex justify-center items-center text-lg ${isSocialStrategy ? 'bg-mira-red hover:bg-red-600 text-white' : 'bg-white hover:bg-gray-200 text-black'}`}
                >
                  {isSocialStrategy ? (
                      <>Ir al Formulario Especializado <ArrowRight size={20} className="ml-3" /></>
                  ) : (
                      formStatus === 'submitting' ? (
                        <span className="flex items-center gap-2 text-gray-500"><Loader2 className="animate-spin" /> Enviando...</span>
                      ) : (
                        <>Enviar Mensaje <Send size={20} className="ml-3" /></>
                      )
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};