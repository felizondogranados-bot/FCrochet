import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '../components/ui/Button';
import { SectionTitle } from '../components/ui/SectionTitle';
import { ProductCard } from '../components/ui/ProductCard';
import { CategoryCard } from '../components/ui/CategoryCard';
import { BenefitCard } from '../components/ui/BenefitCard';
import { TestimonialCard } from '../components/ui/TestimonialCard';
import { CardSkeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { FAQSection } from '../components/ui/FAQSection';
import { productService } from '../services/productService';
import { beneficios } from '../data/beneficios';
import { testimonios } from '../data/testimonios';
import { motionVariants } from '../styles/theme';

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchFeatured = () => {
    setLoading(true);
    setError(null);
    productService.getFeaturedProducts(4)
      .then((data) => {
        setFeaturedProducts(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || 'Error al cargar los productos destacados');
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchFeatured();
  }, []);

  const categoryList = [
    { name: "Flores", desc: "Ramos eternos y macetas decorativas que nunca se marchitan.", image: "/images/flor-rosada.png" },
    { name: "Amigurumis", desc: "Tiernos personajes tejidos a crochet con hilos hipoalergénicos.", image: "/images/logo.jpg" },
    { name: "Llaveros", desc: "Detalles pequeños y originales ideales para bolsos y llaves.", image: "/images/flor-naranja.png" },
    { name: "Accesorios", desc: "Prendas de vestir, bolsos y coleteros tejidos con estilo boho.", image: "/images/flor-rosa-claro.png" }
  ];

  // Avatares realistas simulados para testimonios
  const testAvatars = [
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120&h=120",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120&h=120",
    "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=120&h=120",
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120&h=120",
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=120&h=120",
    "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=120&h=120"
  ];

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={motionVariants.fadeIn}
      className="relative min-h-screen"
    >
      
      {/* 1. Hero Principal Emocional */}
      <section className="relative bg-[#FFE7F0]/40 overflow-hidden py-24 md:py-32 px-4 sm:px-6 lg:px-8">
        
        {/* Fondo floral decorativo suave */}
        <div className="absolute inset-0 z-0 opacity-15">
          <img 
            src="/images/fondo-floral.png" 
            alt="Fondo floral" 
            className="w-full h-full object-cover"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        </div>

        {/* Flores decorativas flotantes sutiles con animaciones Framer Motion */}
        <motion.div 
          animate={{ 
            y: [0, -12, 0],
            rotate: [0, 5, 0]
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute top-10 left-10 w-16 h-16 opacity-25 hidden md:block"
        >
          <img src="/images/flor-rosada.png" alt="Decoración" className="w-full h-full object-contain" />
        </motion.div>
        
        <motion.div 
          animate={{ 
            y: [0, 10, 0],
            rotate: [0, -6, 0]
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.5
          }}
          className="absolute bottom-16 right-12 w-20 h-20 opacity-20 hidden md:block"
        >
          <img src="/images/flor-naranja.png" alt="Decoración" className="w-full h-full object-contain" />
        </motion.div>

        <div className="max-w-7xl mx-auto text-center relative z-10">
          
          {/* Badge: Hecho a mano en Costa Rica */}
          <motion.div
            variants={motionVariants.slideUp}
            className="inline-flex items-center gap-2 bg-[#FFE7F0] border border-[#F7C6D8] px-4 py-1.5 rounded-full text-xs font-sans font-bold text-[#FF4F8B] uppercase tracking-wider mb-6"
          >
            <span>🇨🇷</span>
            <span>Hecho a mano en Costa Rica</span>
          </motion.div>

          {/* Título Principal */}
          <motion.h1 
            variants={motionVariants.slideUp}
            className="text-5xl md:text-7xl text-[#4A4A4A] font-serif font-black tracking-tight mb-6"
          >
            Flowers <span className="text-[#FF4F8B]">Crochet</span>
          </motion.h1>
          
          {/* Subtítulo */}
          <motion.p 
            variants={motionVariants.slideUp}
            className="text-base md:text-xl text-[#6B6B6B] font-sans font-semibold mb-10 max-w-2xl mx-auto leading-relaxed"
          >
            Detalles tejidos a mano que convierten momentos especiales en recuerdos inolvidables.
          </motion.p>

          {/* Botones */}
          <motion.div 
            variants={motionVariants.slideUp}
            className="flex flex-col sm:flex-row justify-center gap-4 px-4"
          >
            <Link to="/catalogo">
              <Button variant="primary" className="w-full sm:w-auto px-8 py-3.5">
                Ver Catálogo
              </Button>
            </Link>
            <Link to="/disena-pedido">
              <Button variant="outline" className="w-full sm:w-auto px-8 py-3.5">
                Diseña tu Pedido
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* 2. Sección de Categorías */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle 
          title="Explora nuestras colecciones" 
          subtitle="Categorías" 
        />
        <motion.div 
          variants={motionVariants.staggerContainer}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
        >
          {categoryList.map((cat, i) => (
            <CategoryCard 
              key={i}
              name={cat.name}
              description={cat.desc}
              image={cat.image}
            />
          ))}
        </motion.div>
      </section>

      {/* 3. Productos Destacados */}
      <section className="py-20 bg-[#FFE7F0]/10 relative">
        <div className="absolute right-0 bottom-0 w-24 h-24 opacity-10 pointer-events-none">
          <img src="/images/flor-rosada.png" alt="Flor decorativa" className="w-full h-full object-contain" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle 
            title="Detalles que enamoran" 
            subtitle="Destacados" 
          />

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[...Array(4)].map((_, i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          ) : error ? (
            <ErrorState 
              title="Error al cargar destacados" 
              message={error}
              onRetry={fetchFeatured}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          <div className="text-center mt-12">
            <Link to="/catalogo">
              <Button variant="secondary">
                Ver todos los productos
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Beneficios */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="absolute left-4 top-4 w-12 h-12 opacity-10 rotate-45 pointer-events-none">
          <img src="/images/flor-naranja.png" alt="Decoración" className="w-full h-full object-contain" />
        </div>

        <SectionTitle 
          title="¿Por qué elegir Flowers Crochet?" 
          subtitle="Nuestros Valores" 
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {beneficios.map((val) => (
            <BenefitCard 
              key={val.id} 
              title={val.titulo} 
              description={val.descripcion} 
              iconName={val.iconName}
            />
          ))}
        </div>
      </section>

      {/* 5. Testimonios Mejorados con Avatares */}
      <section className="py-20 bg-[#FFE7F0]/15 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle 
            title="Lo que opinan nuestros clientes" 
            subtitle="Testimonios" 
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonios.slice(0, 3).map((item, idx) => (
              <div key={item.id} className="relative group">
                <TestimonialCard 
                  name={item.nombre}
                  comment={item.comentario}
                  rating={item.rating}
                  date={item.fecha}
                />
                
                {/* Avatar del cliente posicionado en la esquina inferior */}
                <div className="absolute bottom-3 left-4 z-10 w-8 h-8 rounded-full overflow-hidden border border-[#FFE7F0] shadow-xs">
                  <img 
                    src={testAvatars[idx]} 
                    alt={item.nombre} 
                    className="w-full h-full object-cover" 
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Sección FAQ (Preguntas Frecuentes) */}
      <section className="py-20 bg-white">
        <SectionTitle 
          title="Resolvemos tus dudas" 
          subtitle="Preguntas Frecuentes" 
        />
        <FAQSection />
      </section>

      {/* 7. CTA Final */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 text-center bg-[#FFE7F0]/30 relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-15">
          <img 
            src="/images/fondo-floral.png" 
            alt="Fondo floral" 
            className="w-full h-full object-cover"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        </div>
        
        <div className="max-w-4xl mx-auto relative z-10">
          <h2 className="text-3xl md:text-5xl text-[#4A4A4A] font-serif font-bold mb-6">
            Convierte una idea en un regalo inolvidable
          </h2>
          <p className="text-base md:text-lg text-[#6B6B6B] font-sans mb-8 max-w-xl mx-auto leading-relaxed">
            Elige colores, formas, detalles y dedicatorias especiales. Diseña tu propio detalle a crochet y déjanos tejerlo con amor.
          </p>
          <Link to="/disena-pedido">
            <Button variant="accent" className="px-8 py-4 text-sm font-bold uppercase tracking-wider">
              Diseña tu Pedido
            </Button>
          </Link>
        </div>
      </section>

    </motion.div>
  );
}
