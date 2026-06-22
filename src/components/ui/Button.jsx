import React from 'react';
import { motion } from 'framer-motion';

/**
 * Botón premium reutilizable con animaciones sutiles.
 */
export const Button = ({
  children,
  onClick,
  type = 'button',
  variant = 'primary', // 'primary', 'secondary', 'accent', 'outline'
  className = '',
  disabled = false,
  ...props
}) => {
  const baseStyle = "px-6 py-3 rounded-full font-sans font-semibold transition-all duration-300 focus:outline-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none text-center inline-flex items-center justify-center gap-2";

  const variants = {
    primary: "bg-[#FF4F8B] text-white hover:bg-[#e53f76] shadow-sm shadow-[#FF4F8B]/20 hover:shadow-md hover:shadow-[#FF4F8B]/30",
    secondary: "bg-[#FFE7F0] text-[#FF4F8B] hover:bg-[#F7C6D8] border border-[#F7C6D8]",
    accent: "bg-[#FF8A3D] text-white hover:bg-[#e0752e] shadow-sm shadow-[#FF8A3D]/20 hover:shadow-md",
    outline: "border-2 border-[#FF4F8B] text-[#FF4F8B] bg-transparent hover:bg-[#FFE7F0]"
  };

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      whileHover={disabled ? {} : { scale: 1.02 }}
      whileTap={disabled ? {} : { scale: 0.98 }}
      className={`${baseStyle} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
};
