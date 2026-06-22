import React from 'react';
import { motion } from 'framer-motion';
import { SectionTitle } from '../components/ui/SectionTitle';
import { motionVariants } from '../styles/theme';
import { FaHeart, FaStar, FaHandSparkles, FaLeaf } from 'react-icons/fa';

export default function Nosotros() {
  const values = [
    { icon: <FaHeart />, name: "Amor en cada puntada", desc: "Creemos que lo hecho a mano tiene alma. Cada hilo es seleccionado y tejido pensando en la persona que lo recibirá." },
    { icon: <FaHandSparkles />, name: "Diseño Único", desc: "No hay dos piezas tejidas exactamente iguales. Tu pedido es una obra de arte única y personalizada para ti." },
    { icon: <FaLeaf />, name: "Calidad Premium", desc: "Utilizamos hilos suaves, resistentes y rellenos hipoalergénicos para garantizar que tus flores y amigurumis duren toda la vida." },
    { icon: <FaStar />, name: "Artesanía Eterna", desc: "A diferencia de las flores naturales, nuestras flores tejidas representan recuerdos eternos que nunca se marchitarán." }
  ];

  // Galería de fotos simulando el proceso creativo
  const processSteps = [
    { title: "1. Selección de Hilos", desc: "Escogemos hilos de algodón premium hipoalergénicos en una paleta cromática pastel armoniosa.", img: "/images/flor-rosa-claro.png" },
    { title: "2. Diseño y Boceto", desc: "Planificamos los puntos y proporciones de pétalos, tallos y extremidades para lograr acabados impecables.", img: "/images/logo.jpg" },
    { title: "3. Tejido a Mano", desc: "Tejemos punto a punto utilizando agujas de crochet ergonómicas con paciencia, esmero y dedicación.", img: "/images/flor-rosada.png" },
    { title: "4. Planchado y Armado", desc: "Ensamblamos las piezas rellenas de algodón siliconado y modelamos las flores para darles su forma final natural.", img: "/images/flor-naranja.png" }
  ];

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={motionVariants.fadeIn}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20"
    >
      
      {/* 1. Historia de la Marca */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-24">
        
        {/* Imagen del Taller / Collage decorativo */}
        <div className="relative aspect-video lg:aspect-square bg-gray-50 rounded-3xl overflow-hidden border border-[#FFE7F0] flex items-center justify-center p-6">
          {/* Fondo floral decorativo suave */}
          <div className="absolute inset-0 z-0 opacity-10">
            <img src="/images/fondo-floral.png" alt="Fondo" className="w-full h-full object-cover" />
          </div>
          
          <img 
            src="/images/logo.jpg" 
            alt="Logo Flowers Crochet" 
            className="relative z-10 w-2/3 h-2/3 max-w-sm rounded-full object-cover border border-[#F7C6D8] shadow-lg"
            onError={(e) => {
              e.target.src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'><rect width='100%' height='100%' fill='%23FFE7F0'/><text x='50%' y='50%' font-family='sans-serif' font-size='12' fill='%23FF4F8B' dominant-baseline='middle' text-anchor='middle'>Flowers Crochet</text></svg>";
            }}
          />
        </div>

        {/* Texto Emocional */}
        <div className="flex flex-col">
          <span className="text-[#FF4F8B] font-sans font-bold text-xs uppercase tracking-widest mb-2 block">
            Nuestra Historia
          </span>
          <h2 className="text-3xl md:text-5xl text-[#4A4A4A] font-serif font-black leading-tight mb-6">
            Tejiendo momentos, creando sonrisas
          </h2>
          <div className="space-y-4 font-sans text-sm text-[#6B6B6B] leading-relaxed">
            <p>
              <strong>Flowers Crochet</strong> nació del amor por la artesanía tradicional y el deseo de transformar simples hilos en detalles cargados de significado. Lo que comenzó como un pequeño pasatiempo en casa, tejiendo regalos para familiares, se convirtió en un taller creativo de diseño boutique enfocado en la personalización.
            </p>
            <p>
              Nos especializamos en revivir el arte del crochet clásico dándole un enfoque moderno, fresco y femenino. Diseñamos ramos de flores eternas, amigurumis que acompañan infancias y llaveros llenos de color que te acompañan a diario.
            </p>
            <p>
              Nuestra filosofía es sencilla: en un mundo masificado, creemos en la belleza de lo pausado, lo artesanal y lo único. Cuando regalas una de nuestras creaciones, no solo estás obsequiando un objeto, sino el tiempo, el diseño y las horas de dedicación de una artesana local.
            </p>
          </div>
        </div>

      </section>

      {/* 2. Misión y Visión */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-24 bg-[#FFE7F0]/20 p-8 md:p-12 rounded-3xl border border-[#FFE7F0]">
        {/* Misión */}
        <div className="flex flex-col">
          <div className="w-10 h-10 bg-[#FF4F8B] text-white rounded-full flex items-center justify-center text-lg mb-4 shadow-sm shadow-[#FF4F8B]/20">
            🌸
          </div>
          <h3 className="text-2xl font-serif font-bold text-[#4A4A4A] mb-3">Nuestra Misión</h3>
          <p className="text-sm font-sans text-[#6B6B6B] leading-relaxed">
            Ofrecer detalles tejidos a mano con materiales de la más alta calidad, brindando una experiencia personalizada y emocional. Queremos ser el puente que conecta tus sentimientos más sinceros con regalos eternos creados con dedicación y excelencia artesanal.
          </p>
        </div>

        {/* Visión */}
        <div className="flex flex-col border-t md:border-t-0 md:border-l border-[#FFE7F0] pt-6 md:pt-0 md:pl-8">
          <div className="w-10 h-10 bg-[#FF8A3D] text-white rounded-full flex items-center justify-center text-lg mb-4 shadow-sm shadow-[#FF8A3D]/20">
            ✨
          </div>
          <h3 className="text-2xl font-serif font-bold text-[#4A4A4A] mb-3">Nuestra Visión</h3>
          <p className="text-sm font-sans text-[#6B6B6B] leading-relaxed">
            Convertirnos en la boutique artesanal de referencia en el país, reconocida por la delicadeza de nuestros diseños, el valor emocional de cada creación y el apoyo a las técnicas de tejido tradicional, inspirando un consumo más consciente y humano.
          </p>
        </div>
      </section>

      {/* 3. Galería de Proceso Creativo */}
      <section className="mb-24">
        <SectionTitle 
          title="Nuestro Proceso Artesanal" 
          subtitle="Galería Creativa" 
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {processSteps.map((step, idx) => (
            <div 
              key={idx} 
              className="bg-white border border-[#FFE7F0] rounded-2xl overflow-hidden shadow-xs group hover:shadow-md transition-shadow duration-300 flex flex-col h-full"
            >
              {/* Imagen decorativa de la galería */}
              <div className="aspect-square bg-gray-50 flex items-center justify-center p-6 border-b border-[#FFE7F0]">
                <img 
                  src={step.img} 
                  alt={step.title} 
                  className="w-full h-full object-cover rounded-xl group-hover:scale-102 transition-transform duration-500" 
                  onError={(e) => {
                    e.target.src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'><rect width='100%' height='100%' fill='%23FFE7F0'/><text x='50%' y='50%' font-family='sans-serif' font-size='10' fill='%23FF4F8B' dominant-baseline='middle' text-anchor='middle'>Proceso</text></svg>";
                  }}
                />
              </div>

              {/* Textos */}
              <div className="p-5 flex flex-col flex-grow">
                <h4 className="font-serif font-semibold text-base text-[#4A4A4A] mb-2">{step.title}</h4>
                <p className="text-[#6B6B6B] text-xs font-sans leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Valores de la Marca */}
      <section>
        <SectionTitle 
          title="Lo que guía nuestro trabajo" 
          subtitle="Valores Esenciales" 
        />
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {values.map((v, i) => (
            <div 
              key={i} 
              className="bg-white border border-[#FFE7F0] p-6 rounded-2xl flex flex-col items-center text-center shadow-xs hover:shadow-md transition-shadow duration-300"
            >
              <div className="w-12 h-12 bg-[#FFE7F0] text-[#FF4F8B] rounded-full flex items-center justify-center text-xl mb-4 shrink-0">
                {v.icon}
              </div>
              <h4 className="font-serif font-semibold text-base text-[#4A4A4A] mb-2">{v.name}</h4>
              <p className="text-[#6B6B6B] text-xs font-sans leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

    </motion.div>
  );
}
