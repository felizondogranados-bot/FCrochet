// Estilos visuales comunes y variantes de Framer Motion para Flowers Crochet

export const motionVariants = {
  // Transición suave de opacidad
  fadeIn: {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { duration: 0.6, ease: "easeOut" }
    }
  },
  
  // Transición suave de opacidad y desplazamiento vertical
  slideUp: {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" }
    }
  },
  
  // Staggering para elementos hijos en grids
  staggerContainer: {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  },
  
  // Efectos de escala suave al hacer hover
  scaleHover: {
    rest: { scale: 1 },
    hover: { 
      scale: 1.03,
      transition: { duration: 0.3, ease: "easeInOut" }
    }
  },
  
  // Transición suave de menú móvil
  mobileMenu: {
    hidden: { opacity: 0, height: 0 },
    visible: { 
      opacity: 1, 
      height: "auto",
      transition: { duration: 0.3, ease: "easeInOut" }
    }
  }
};
