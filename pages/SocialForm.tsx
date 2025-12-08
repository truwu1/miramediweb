
import React, { useState, useEffect } from 'react';
import { Logo } from '../components/Logo';
import { SocialFormConfig, SocialFormResponse } from '../types';
import { Camera, Lightbulb, Wand2, Globe, Send, CheckCircle2, Loader2 } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';

interface SocialFormProps {
  config: SocialFormConfig;
  onSubmit: (response: SocialFormResponse) => void;
}

export const SocialForm: React.FC<SocialFormProps> = ({ config, onSubmit }) => {
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success'>('idle');
  const navigate = useNavigate();

  const icons = {
    Camera: <Camera size={32} className="text-mira-red" />,
    Lightbulb: <Lightbulb size={32} className="text-mira-red" />,
    Wand2: <Wand2 size={32} className="text-mira-red" />,
    Globe: <Globe size={32} className="text-mira-red" />
  };

  useEffect(() => {
    if (status === 'success') {
        const timer = setTimeout(() => {
            navigate('/');
        }, 5000); // 5 second redirect
        return () => clearTimeout(timer);
    }
  }, [status, navigate]);

  const handleInputChange = (id: string, value: string) => {
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');

    // Simulate Network Delay and create response object
    setTimeout(() => {
        const response: SocialFormResponse = {
            id: Date.now().toString(),
            date: new Date().toLocaleString(),
            answers: {}
        };

        // Map question labels to answers for easier reading in admin
        config.questions.forEach(q => {
            response.answers[q.label] = formData[q.id] || '';
        });

        onSubmit(response);
        setStatus('success');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 1500);
  };

  if (status === 'success') {
      return (
          <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4 text-center">
              <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center border border-green-500/50 mb-6 animate-fade-in-up">
                  <CheckCircle2 size={40} className="text-green-500" />
              </div>
              <h1 className="font-display font-bold text-4xl text-white mb-4">¡Solicitud Recibida!</h1>
              <p className="text-gray-400 max-w-lg mb-8">
                  Hemos recibido tus datos correctamente. Analizaremos tu perfil y tu nicho para contactarte con una propuesta a medida.
              </p>
              
              <div className="flex flex-col items-center gap-4">
                  <button 
                    onClick={() => navigate('/')} 
                    className="px-8 py-3 bg-white text-black font-bold uppercase tracking-widest rounded-full hover:bg-gray-200 transition-colors"
                  >
                      Volver al Inicio
                  </button>
                  <span className="text-xs text-gray-600 flex items-center gap-2">
                      <Loader2 size={12} className="animate-spin" /> Redirigiendo automáticamente en unos segundos...
                  </span>
              </div>
          </div>
      );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <Helmet>
        <title>Estrategia Social Media | Mira Media</title>
      </Helmet>

      {/* Hero Header */}
      <div className="relative pt-32 pb-20 bg-zinc-950 border-b border-white/5 overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-full bg-mira-red/5 blur-[100px] pointer-events-none"></div>
        
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
            <div className="flex justify-center mb-8">
                <Logo className="h-12 scale-110" />
            </div>
            <h1 className="font-display font-black text-4xl md:text-6xl text-white mb-6 uppercase leading-tight">
                Estrategia & <br/> <span className="text-transparent bg-clip-text bg-gradient-to-r from-mira-red to-purple-500">Creación de Contenido</span>
            </h1>
            <p className="text-xl text-gray-400 font-light max-w-2xl mx-auto">
                Transformamos tu presencia digital. De la idea a la pantalla, sin fricción.
            </p>
        </div>
      </div>

      {/* Selling Points Grid */}
      <div className="max-w-6xl mx-auto px-4 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {config.sellingPoints.map((point, idx) => (
                  <div key={idx} className="bg-zinc-900/30 border border-white/5 p-8 rounded-2xl hover:border-mira-red/30 transition-all duration-300 hover:bg-zinc-900/50 group">
                      <div className="mb-6 p-4 bg-black rounded-xl w-fit border border-white/10 group-hover:border-mira-red/50 transition-colors">
                          {icons[point.iconName] || <Camera className="text-mira-red" />}
                      </div>
                      <h3 className="font-display font-bold text-xl text-white mb-3">{point.title}</h3>
                      <p className="text-gray-400 leading-relaxed text-sm">
                          {point.description}
                      </p>
                  </div>
              ))}
          </div>
      </div>

      {/* Form Section */}
      <div className="max-w-3xl mx-auto px-4 pb-24">
          <div className="bg-zinc-900 border border-white/10 rounded-2xl p-8 md:p-12 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-mira-red via-purple-500 to-mira-red"></div>
              
              <h2 className="font-display font-bold text-3xl mb-8 text-center">Formulario de Aplicación</h2>
              
              <form onSubmit={handleSubmit} className="space-y-8">
                  {config.questions.map((q) => (
                      <div key={q.id} className="group">
                          <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-3 group-focus-within:text-mira-red transition-colors">
                              {q.label} {q.required && <span className="text-mira-red">*</span>}
                          </label>
                          
                          {q.type === 'textarea' ? (
                              <textarea 
                                  required={q.required}
                                  placeholder={q.placeholder}
                                  rows={4}
                                  className="w-full bg-black/50 border border-white/10 rounded-lg p-4 text-white focus:outline-none focus:border-mira-red transition-colors resize-none placeholder-gray-600"
                                  value={formData[q.id] || ''}
                                  onChange={(e) => handleInputChange(q.id, e.target.value)}
                              />
                          ) : q.type === 'select' ? (
                              <div className="relative">
                                <select 
                                    required={q.required}
                                    className="w-full bg-black/50 border border-white/10 rounded-lg p-4 text-white focus:outline-none focus:border-mira-red transition-colors appearance-none cursor-pointer"
                                    value={formData[q.id] || ''}
                                    onChange={(e) => handleInputChange(q.id, e.target.value)}
                                >
                                    <option value="" disabled>Selecciona una opción</option>
                                    {q.options?.map((opt, i) => (
                                        <option key={i} value={opt} className="bg-zinc-900">{opt}</option>
                                    ))}
                                </select>
                                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">▼</div>
                              </div>
                          ) : q.type === 'radio' ? (
                              <div className="space-y-3">
                                  {q.options?.map((opt, i) => (
                                      <label key={i} className="flex items-center gap-3 cursor-pointer p-3 rounded-lg border border-white/5 hover:bg-white/5 transition-colors">
                                          <input 
                                            type="radio" 
                                            name={q.id}
                                            value={opt}
                                            required={q.required}
                                            checked={formData[q.id] === opt}
                                            onChange={(e) => handleInputChange(q.id, e.target.value)}
                                            className="accent-mira-red w-5 h-5"
                                          />
                                          <span className="text-gray-300">{opt}</span>
                                      </label>
                                  ))}
                              </div>
                          ) : (
                              <input 
                                  type={q.type}
                                  required={q.required}
                                  placeholder={q.placeholder}
                                  className="w-full bg-black/50 border border-white/10 rounded-lg p-4 text-white focus:outline-none focus:border-mira-red transition-colors placeholder-gray-600"
                                  value={formData[q.id] || ''}
                                  onChange={(e) => handleInputChange(q.id, e.target.value)}
                              />
                          )}
                      </div>
                  ))}

                  <div className="pt-8">
                      <button 
                        type="submit" 
                        disabled={status === 'submitting'}
                        className="w-full bg-white hover:bg-gray-200 disabled:bg-gray-600 disabled:text-gray-400 text-black font-bold py-4 rounded-lg uppercase tracking-widest transition-all transform hover:-translate-y-1 shadow-lg shadow-white/10 flex justify-center items-center text-lg gap-3"
                      >
                        {status === 'submitting' ? (
                            'Enviando...'
                        ) : (
                            <>Enviar Aplicación <Send size={20} /></>
                        )}
                      </button>
                      <p className="text-center text-xs text-gray-600 mt-4">
                          Al enviar este formulario aceptas nuestra política de privacidad y tratamiento de datos.
                      </p>
                  </div>
              </form>
          </div>
      </div>
    </div>
  );
};
