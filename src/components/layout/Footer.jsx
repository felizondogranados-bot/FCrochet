import React from 'react';
import { Link } from 'react-router-dom';
import { FaInstagram, FaWhatsapp, FaEnvelope, FaMapMarkerAlt, FaHeart } from 'react-icons/fa';
import { appConfig } from '../../config/appConfig';

/**
 * Footer premium y femenino decorado discretamente con flores.
 */
export const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white border-t border-[#FFE7F0] pt-16 pb-8 relative overflow-hidden">
      
      {/* Flores decorativas discretas */}
      <div className="absolute -left-6 -bottom-6 w-24 h-24 opacity-15 pointer-events-none">
        <img src="/images/flor-rosada.png" alt="Decoración" className="w-full h-full object-contain" />
      </div>
      <div className="absolute -right-6 top-6 w-20 h-20 opacity-10 pointer-events-none rotate-45">
        <img src="/images/flor-rosa-claro.png" alt="Decoración" className="w-full h-full object-contain" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          
          {/* Columna 1: Información de marca */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left">
            <Link to="/" className="flex items-center gap-3 mb-4">
              <img 
                src="/images/logo.jpg" 
                alt="Logo" 
                className="w-10 h-10 rounded-full object-cover border border-[#F7C6D8]" 
                onError={(e) => { e.target.style.display = 'none'; }}
              />
              <span className="font-serif font-bold text-xl text-[#4A4A4A]">
                Flowers<span className="text-[#FF4F8B]">Crochet</span>
              </span>
            </Link>
            <p className="text-[#6B6B6B] text-sm font-sans leading-relaxed max-w-sm">
              Boutique artesanal premium dedicada a tejer momentos inolvidables. Creamos flores eternas y amigurumis personalizados llenos de amor y dedicación.
            </p>
          </div>

          {/* Columna 2: Enlaces Rápidos */}
          <div className="flex flex-col items-center text-center">
            <h3 className="font-serif font-semibold text-lg text-[#4A4A4A] mb-4">Enlaces Rápidos</h3>
            <ul className="space-y-2 text-sm font-sans">
              <li>
                <Link to="/catalogo" className="text-[#6B6B6B] hover:text-[#FF4F8B] transition-colors">
                  Catálogo
                </Link>
              </li>
              <li>
                <Link to="/disena-pedido" className="text-[#6B6B6B] hover:text-[#FF4F8B] transition-colors">
                  Diseña tu Pedido
                </Link>
              </li>
              <li>
                <Link to="/nosotros" className="text-[#6B6B6B] hover:text-[#FF4F8B] transition-colors">
                  Nuestra Historia
                </Link>
              </li>
              <li>
                <Link to="/contacto" className="text-[#6B6B6B] hover:text-[#FF4F8B] transition-colors">
                  Contacto
                </Link>
              </li>
            </ul>
          </div>

          {/* Columna 3: Contacto */}
          <div className="flex flex-col items-center md:items-end text-center md:text-right">
            <h3 className="font-serif font-semibold text-lg text-[#4A4A4A] mb-4">Contacto</h3>
            <ul className="space-y-3 text-sm font-sans text-[#6B6B6B]">
              <li className="flex items-center md:justify-end gap-2 justify-center">
                <FaMapMarkerAlt className="text-[#FF4F8B]" />
                <span>{appConfig.address}</span>
              </li>
              <li className="flex items-center md:justify-end gap-2 justify-center">
                <FaWhatsapp className="text-[#FF4F8B]" />
                <a href={`https://wa.me/${appConfig.whatsapp.replace(/[^0-9+]/g, '')}`} target="_blank" rel="noreferrer" className="hover:text-[#FF4F8B] transition-colors">
                  {appConfig.whatsappDisplay}
                </a>
              </li>
              <li className="flex items-center md:justify-end gap-2 justify-center">
                <FaEnvelope className="text-[#FF4F8B]" />
                <a href={`mailto:${appConfig.email}`} className="hover:text-[#FF4F8B] transition-colors">
                  {appConfig.email}
                </a>
              </li>
            </ul>

            {/* Redes sociales */}
            <div className="flex gap-4 mt-6 md:justify-end justify-center">
              <a 
                href={appConfig.instagramUrl} 
                target="_blank" 
                rel="noreferrer" 
                className="w-10 h-10 bg-[#FFE7F0] hover:bg-[#FF4F8B] text-[#FF4F8B] hover:text-white rounded-full flex items-center justify-center transition-colors duration-300"
                title="Instagram"
              >
                <FaInstagram className="w-5 h-5" />
              </a>
              <a 
                href={`https://wa.me/${appConfig.whatsapp.replace(/[^0-9+]/g, '')}`} 
                target="_blank" 
                rel="noreferrer" 
                className="w-10 h-10 bg-[#FFE7F0] hover:bg-[#FF4F8B] text-[#FF4F8B] hover:text-white rounded-full flex items-center justify-center transition-colors duration-300"
                title="WhatsApp"
              >
                <FaWhatsapp className="w-5 h-5" />
              </a>
            </div>
          </div>

        </div>

        {/* Derechos de autor */}
        <div className="border-t border-[#FFE7F0] pt-8 text-center text-xs text-[#6B6B6B] font-sans flex flex-col sm:flex-row sm:justify-between items-center gap-4">
          <p>&copy; {currentYear} {appConfig.appName}. Todos los derechos reservados.</p>
          <p className="flex items-center gap-1">
            Hecho a mano con <FaHeart className="text-[#FF4F8B] inline animate-pulse" /> en Costa Rica
          </p>
        </div>
      </div>
    </footer>
  );
};
