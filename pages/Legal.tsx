
import React from 'react';
import { Helmet } from 'react-helmet-async';

export const Legal: React.FC = () => {
  return (
    <div className="min-h-screen bg-black text-white pt-32 pb-20">
      <Helmet>
        <title>Legal | Mira Media</title>
      </Helmet>
      
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="font-display font-bold text-4xl md:text-5xl mb-12">Aviso Legal y Privacidad</h1>
        
        <div className="space-y-12 text-gray-300 font-light leading-relaxed">
            <section>
                <h2 className="text-2xl font-bold text-white mb-4">1. Identificación</h2>
                <p>
                    En cumplimiento con el deber de información recogido en artículo 10 de la Ley 34/2002, de 11 de julio, de Servicios de la Sociedad de la Información y del Comercio Electrónico, a continuación se reflejan los siguientes datos: la empresa titular de dominio web es <strong>Mira Media</strong> (en adelante Mira Media), con domicilio a estos efectos en Almería, España. Correo electrónico de contacto: info@miramedia.com.
                </p>
            </section>

            <section>
                <h2 className="text-2xl font-bold text-white mb-4">2. Protección de Datos</h2>
                <p className="mb-4">
                    Mira Media cumple con las directrices del Reglamento General de Protección de Datos (RGPD) y demás normativa vigente, y vela por garantizar un correcto uso y tratamiento de los datos personales del usuario.
                </p>
                <p>
                    Junto a cada formulario de recabo de datos de carácter personal, en los servicios que el usuario pueda solicitar a info@miramedia.com, hará saber al usuario de la existencia y aceptación de las condiciones particulares del tratamiento de sus datos en cada caso, informándole de la responsabilidad del fichero creado, la dirección del responsable, la posibilidad de ejercer sus derechos de acceso, rectificación, cancelación u oposición, la finalidad del tratamiento y las comunicaciones de datos a terceros en su caso.
                </p>
            </section>

            <section>
                <h2 className="text-2xl font-bold text-white mb-4">3. Propiedad Intelectual e Industrial</h2>
                <p>
                    Mira Media por sí o como cesionaria, es titular de todos los derechos de propiedad intelectual e industrial de su página web, así como de los elementos contenidos en la misma (a título enunciativo, imágenes, sonido, audio, vídeo, software o textos; marcas o logotipos, combinaciones de colores, estructura y diseño, selección de materiales usados, etc.), titularidad de Mira Media o bien de sus licenciantes. Todos los derechos reservados.
                </p>
            </section>

             <section>
                <h2 className="text-2xl font-bold text-white mb-4">4. Política de Cookies</h2>
                <p>
                   Esta web utiliza cookies propias y de terceros para conseguir que tengas una mejor experiencia de navegación, puedas compartir contenido en redes sociales y para obtener estadísticas de nuestros usuarios.
                </p>
            </section>
        </div>
      </div>
    </div>
  );
};
