import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaChevronDown } from 'react-icons/fa';

export const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = [
    {
      q: "¿Cuánto tarda un pedido personalizado?",
      a: "El tiempo de confección varía según la complejidad del diseño. Por lo general, los llaveros y flores individuales toman de 2 a 3 días hábiles, mientras que los ramos grandes y amigurumis detallados pueden tardar entre 5 y 10 días hábiles."
    },
    {
      q: "¿Realizan envíos?",
      a: "Sí, realizamos envíos a todo el territorio nacional de Costa Rica mediante Correos de Costa Rica (a domicilio o sucursal). También realizamos entregas personales coordinadas en los centros de Cañas, Tilarán y Liberia."
    },
    {
      q: "¿Puedo elegir colores?",
      a: "¡Por supuesto! Esa es la magia de Flowers Crochet. Puedes elegir las combinaciones de tonos que prefieras para pétalos, hojas, detalles y accesorios. En el asistente 'Diseña tu Pedido' puedes indicarnos tus preferencias exactas."
    },
    {
      q: "¿Cuánto tiempo antes debo realizar mi pedido?",
      a: "Recomendamos hacer tus pedidos con al menos 1 o 2 semanas de anticipación, especialmente si se trata de fechas festivas (Día de la Madre, San Valentín, Navidad) o si requieres varios artículos para eventos."
    },
    {
      q: "¿Los productos son de calidad?",
      a: "Sí, cada pieza es tejida 100% a mano con hilos de algodón y acrílicos premium de alta calidad. Son hipoalergénicos, suaves al tacto y cuentan con costuras reforzadas y ojos de seguridad para los amigurumis."
    }
  ];

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="max-w-3xl mx-auto px-4">
      <div className="space-y-4">
        {faqs.map((faq, index) => {
          const isOpen = openIndex === index;
          return (
            <div 
              key={index} 
              className="bg-white border border-[#FFE7F0] rounded-2xl overflow-hidden shadow-xs hover:border-[#FF4F8B]/30 transition-all duration-300"
            >
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full flex items-center justify-between p-5 text-left font-serif font-bold text-[#4A4A4A] text-base md:text-lg focus:outline-none cursor-pointer select-none"
              >
                <span>{faq.q}</span>
                <span className={`w-7 h-7 bg-[#FFE7F0] text-[#FF4F8B] rounded-full flex items-center justify-center transition-transform duration-300 ${
                  isOpen ? "rotate-180" : ""
                }`}>
                  <FaChevronDown className="text-xs" />
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: "easeInOut" }}
                  >
                    <div className="px-5 pb-5 pt-1 text-sm font-sans text-[#6B6B6B] leading-relaxed border-t border-[#FFE7F0]/40">
                      {faq.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
};
export default FAQSection;
