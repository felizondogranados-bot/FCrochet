import React from 'react';
import * as FaIcons from 'react-icons/fa';

/**
 * Tarjeta para mostrar los beneficios del negocio.
 */
export const BenefitCard = ({ title, description, iconName }) => {
  // Resuelve el ícono dinámicamente desde react-icons/fa
  const IconComponent = FaIcons[iconName] || FaIcons.FaHeart;

  return (
    <div className="bg-white border border-[#FFE7F0] p-8 rounded-2xl flex flex-col items-center text-center shadow-sm hover:shadow-md transition-shadow duration-300">
      <div className="w-14 h-14 bg-[#FFE7F0] rounded-full flex items-center justify-center text-[#FF4F8B] text-2xl mb-4">
        <IconComponent />
      </div>
      <h3 className="text-xl font-serif font-semibold text-[#4A4A4A] mb-2">
        {title}
      </h3>
      <p className="text-[#6B6B6B] text-sm font-sans leading-relaxed">
        {description}
      </p>
    </div>
  );
};
