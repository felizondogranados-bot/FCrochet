import React from 'react';
import { FaStar } from 'react-icons/fa';
import { formatDate } from '../../utils/formatDate';

/**
 * Tarjeta premium para los testimonios de clientes.
 */
export const TestimonialCard = ({ name, comment, rating, date }) => {
  return (
    <div className="bg-[#FFE7F0]/20 border border-[#FFE7F0] p-6 rounded-2xl flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow duration-300 relative">
      {/* Comillas decorativas */}
      <span className="absolute top-4 right-6 text-[#F7C6D8] font-serif text-6xl select-none pointer-events-none opacity-30">
        “
      </span>

      <div>
        {/* Estrellas */}
        <div className="flex gap-1 text-[#FF8A3D] text-xs mb-3">
          {[...Array(5)].map((_, i) => (
            <FaStar key={i} className={i < rating ? "text-[#FF8A3D]" : "text-gray-200"} />
          ))}
        </div>

        {/* Comentario */}
        <p className="text-[#6B6B6B] font-sans text-sm italic leading-relaxed mb-6 relative z-10">
          "{comment}"
        </p>
      </div>

      {/* Datos del Cliente */}
      <div className="mt-auto pt-3 border-t border-[#FFE7F0] flex justify-between items-center text-xs">
        <span className="text-[#4A4A4A] font-sans font-bold">
          {name}
        </span>
        <span className="text-[#6B6B6B] font-sans">
          {formatDate(date)}
        </span>
      </div>
    </div>
  );
};
