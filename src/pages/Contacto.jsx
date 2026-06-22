import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaInstagram, FaWhatsapp, FaEnvelope, FaMapMarkerAlt, FaPaperPlane, FaClock } from 'react-icons/fa';
import { Button } from '../components/ui/Button';
import { appConfig } from '../config/appConfig';
import { motionVariants } from '../styles/theme';
import toast from 'react-hot-toast';

export default function Contacto() {
  const [form, setForm] = useState({
    nombre: "",
    correo: "",
    asunto: "",
    mensaje: ""
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validaciones básicas
    if (!form.nombre || !form.correo || !form.asunto || !form.mensaje) {
      toast.error("Por favor, completa todos los campos del formulario", {
        style: { fontFamily: 'Poppins, sans-serif' }
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.correo)) {
      toast.error("Por favor, escribe un correo electrónico válido", {
        style: { fontFamily: 'Poppins, sans-serif' }
      });
      return;
    }

    // Éxito
    toast.success("¡Mensaje recibido! Nos contactaremos contigo muy pronto.", {
      style: {
        background: '#FFE7F0',
        color: '#FF4F8B',
        border: '1px solid #F7C6D8',
        fontFamily: 'Poppins, sans-serif',
      }
    });

    setForm({
      nombre: "",
      correo: "",
      asunto: "",
      mensaje: ""
    });
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={motionVariants.fadeIn}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20"
    >
      <h1 className="text-3xl md:text-4xl text-[#4A4A4A] font-serif font-bold mb-4 text-center">
        Ponte en Contacto
      </h1>
      <p className="text-sm text-[#6B6B6B] font-sans max-w-lg mx-auto text-center mb-16 leading-relaxed">
        ¿Tienes dudas sobre un producto o deseas una cotización para un evento especial? Escríbenos y con gusto te ayudaremos.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 items-start">
        
        {/* Columna Izquierda: Información de Contacto (2 de 5) */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-2xl font-serif font-bold text-[#4A4A4A] mb-6">
            Datos de contacto
          </h2>

          {/* Horario de Atención (Nuevo) */}
          <div className="flex items-center gap-4 p-5 bg-[#FFE7F0]/30 border border-[#F7C6D8] rounded-2xl shadow-xs">
            <div className="w-12 h-12 bg-white text-[#FF4F8B] rounded-full flex items-center justify-center text-xl shrink-0 border border-[#F7C6D8] shadow-xs animate-pulse">
              <FaClock />
            </div>
            <div className="font-sans">
              <p className="font-bold text-[#FF4F8B] text-sm">Horario de Atención</p>
              <p className="text-[#4A4A4A] text-xs font-semibold mt-0.5">{appConfig.schedule}</p>
            </div>
          </div>

          {/* WhatsApp */}
          <a 
            href={`https://wa.me/${appConfig.whatsapp.replace(/[^0-9+]/g, '')}`} 
            target="_blank" 
            rel="noreferrer"
            className="flex items-center gap-4 p-5 bg-white border border-[#FFE7F0] rounded-2xl shadow-xs hover:border-[#FF4F8B] hover:shadow-sm transition-all duration-300 block"
          >
            <div className="w-12 h-12 bg-[#FFE7F0] text-[#FF4F8B] rounded-full flex items-center justify-center text-xl shrink-0">
              <FaWhatsapp />
            </div>
            <div className="font-sans">
              <p className="font-bold text-[#4A4A4A] text-sm">WhatsApp</p>
              <p className="text-[#6B6B6B] text-xs">{appConfig.whatsappDisplay}</p>
              <p className="text-[10px] text-[#FF4F8B] font-semibold mt-1">Escríbenos directamente &rarr;</p>
            </div>
          </a>

          {/* Instagram */}
          <a 
            href={appConfig.instagramUrl} 
            target="_blank" 
            rel="noreferrer"
            className="flex items-center gap-4 p-5 bg-white border border-[#FFE7F0] rounded-2xl shadow-xs hover:border-[#FF4F8B] hover:shadow-sm transition-all duration-300 block"
          >
            <div className="w-12 h-12 bg-[#FFE7F0] text-[#FF4F8B] rounded-full flex items-center justify-center text-xl shrink-0">
              <FaInstagram />
            </div>
            <div className="font-sans">
              <p className="font-bold text-[#4A4A4A] text-sm">Instagram</p>
              <p className="text-[#6B6B6B] text-xs">{appConfig.instagram}</p>
              <p className="text-[10px] text-[#FF4F8B] font-semibold mt-1">Síguenos en redes &rarr;</p>
            </div>
          </a>

          {/* Correo Electrónico */}
          <a 
            href={`mailto:${appConfig.email}`}
            className="flex items-center gap-4 p-5 bg-white border border-[#FFE7F0] rounded-2xl shadow-xs hover:border-[#FF4F8B] hover:shadow-sm transition-all duration-300 block"
          >
            <div className="w-12 h-12 bg-[#FFE7F0] text-[#FF4F8B] rounded-full flex items-center justify-center text-xl shrink-0">
              <FaEnvelope />
            </div>
            <div className="font-sans">
              <p className="font-bold text-[#4A4A4A] text-sm">Correo Electrónico</p>
              <p className="text-[#6B6B6B] text-xs">{appConfig.email}</p>
              <p className="text-[10px] text-[#FF4F8B] font-semibold mt-1">Envíanos un mensaje &rarr;</p>
            </div>
          </a>

          {/* Ubicación */}
          <div className="flex items-center gap-4 p-5 bg-[#FFE7F0]/10 border border-[#FFE7F0] rounded-2xl">
            <div className="w-12 h-12 bg-[#FFE7F0] text-[#FF4F8B] rounded-full flex items-center justify-center text-xl shrink-0">
              <FaMapMarkerAlt />
            </div>
            <div className="font-sans">
              <p className="font-bold text-[#4A4A4A] text-sm">Ubicación física</p>
              <p className="text-[#6B6B6B] text-xs leading-relaxed">{appConfig.address}</p>
            </div>
          </div>
        </div>

        {/* Columna Derecha: Formulario (3 de 5) */}
        <div className="lg:col-span-3 bg-white border border-[#FFE7F0] p-6 md:p-10 rounded-3xl shadow-sm relative">
          <div className="absolute right-0 bottom-0 w-24 h-24 opacity-5 pointer-events-none">
            <img src="/images/flor-rosa-claro.png" alt="Decoración" className="w-full h-full object-contain" />
          </div>

          <h2 className="text-2xl font-serif font-bold text-[#4A4A4A] mb-8">
            Envíanos un mensaje
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5 font-sans">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                  Nombre Completo *
                </label>
                <input
                  type="text"
                  name="nombre"
                  placeholder="Tu nombre completo"
                  value={form.nombre}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                  Correo Electrónico *
                </label>
                <input
                  type="email"
                  name="correo"
                  placeholder="ejemplo@correo.com"
                  value={form.correo}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                Asunto *
              </label>
              <input
                type="text"
                name="asunto"
                placeholder="Ej. Cotización ramo de novios, duda de envío..."
                value={form.asunto}
                onChange={handleChange}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                Mensaje *
              </label>
              <textarea
                name="mensaje"
                placeholder="Cuéntanos con detalle en qué podemos ayudarte..."
                rows="5"
                value={form.mensaje}
                onChange={handleChange}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm resize-none"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              className="w-full sm:w-auto py-3.5 px-8"
            >
              <FaPaperPlane className="text-xs" />
              <span>Enviar Mensaje</span>
            </Button>
          </form>
        </div>

      </div>

    </motion.div>
  );
}
