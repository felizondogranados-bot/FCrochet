import React from 'react';

/**
 * Título de sección premium y decorado al estilo boutique.
 */
export const SectionTitle = ({ title, subtitle, center = true, decoration = true }) => {
  return (
    <div className={`mb-12 flex flex-col ${center ? 'items-center text-center' : 'items-start text-left'} px-4`}>
      {subtitle && (
        <span className="text-[#FF4F8B] font-sans font-semibold text-sm tracking-widest uppercase mb-2 block">
          {subtitle}
        </span>
      )}
      <div className="relative inline-block pb-4">
        <h2 className="text-3xl md:text-4xl text-[#4A4A4A] font-serif font-bold">
          {title}
        </h2>
        
        {decoration && (
          <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-3">
            <span className="h-[1px] w-8 bg-[#F7C6D8] block"></span>
            <img 
              src="/images/flor-rosa-claro.png" 
              alt="Flor decorativa" 
              className="w-5 h-5 object-contain"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
            <span className="h-[1px] w-8 bg-[#F7C6D8] block"></span>
          </div>
        )}
      </div>
    </div>
  );
};
