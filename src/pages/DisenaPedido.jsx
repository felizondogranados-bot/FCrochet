import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaChevronRight, FaChevronLeft, FaShoppingCart, FaInfoCircle, FaPalette,
  FaCalendarAlt, FaUser, FaEnvelope, FaPhone, FaCheckCircle, FaWhatsapp, FaSpinner, FaCommentDots
} from 'react-icons/fa';
import { Button } from '../components/ui/Button';
import { PRODUCT_BASE_PRICES, PRICES } from '../constants/prices';
import { useCart } from '../hooks/useCart';
import { formatCurrency } from '../utils/formatCurrency';
import { motionVariants } from '../styles/theme';
import { useAuth } from '../hooks/useAuth';
import { customOrderService } from '../services/customOrderService';
import { whatsappService } from '../services/whatsappService';
import toast from 'react-hot-toast';

const EXTRAS_LIST = [
  { id: "empaque", label: "Empaque de Regalo Premium", value: "Empaque de Regalo" },
  { id: "tarjeta", label: "Tarjeta de Dedicatoria Impresa", value: "Tarjeta con Dedicatoria" },
  { id: "hojas", label: "Hojas Verdes Adicionales", value: "Hojas Adicionales" },
  { id: "lazo", label: "Lazo de Cinta Decorativo", value: "Lazo Decorativo" }
];

const SUGGESTED_COLORS = [
  "Rosa Pastel", "Rosado Fucsia", "Blanco Crema", "Rojo Pasión", "Celeste Cielo", "Amarillo Sol", "Naranja Suave", "Lila Claro"
];

export default function DisenaPedido() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [submittedId, setSubmittedId] = useState(null);

  // Estado local del configurador
  const [formData, setFormData] = useState(() => {
    const local = localStorage.getItem('fc_temp_custom_order');
    return local ? JSON.parse(local) : {
      tipoProducto: "",
      colorBase: "",
      colorDetalles: "",
      dedicatoria: "",
      extras: [],
      cantidad: 1,
      precioTotal: 0,
      nombreCliente: "",
      telefono: "",
      email: "",
      fechaEntrega: "",
      descripcion: ""
    };
  });

  // Guardar en localStorage
  useEffect(() => {
    localStorage.setItem('fc_temp_custom_order', JSON.stringify(formData));
  }, [formData]);

  // Precargar automáticamente datos desde el perfil del usuario autenticado
  useEffect(() => {
    if (profile) {
      setFormData(prev => ({
        ...prev,
        nombreCliente: prev.nombreCliente || `${profile.nombre || ''} ${profile.apellido || ''}`.trim() || user?.user_metadata?.full_name || "",
        telefono: prev.telefono || profile.telefono || "",
        email: prev.email || profile.email || user?.email || ""
      }));
    } else if (user) {
      setFormData(prev => ({
        ...prev,
        email: prev.email || user.email || ""
      }));
    }
  }, [profile, user]);

  // Recalcular precio total
  useEffect(() => {
    if (!formData.tipoProducto) {
      setFormData(prev => ({ ...prev, precioTotal: 0 }));
      return;
    }
    const basePrice = PRODUCT_BASE_PRICES[formData.tipoProducto] || 0;
    const extrasPrice = formData.extras.length * PRICES.extraItem;
    const total = (basePrice + extrasPrice) * formData.cantidad;
    setFormData(prev => ({ ...prev, precioTotal: total }));
  }, [formData.tipoProducto, formData.extras, formData.cantidad]);

  const nextStep = () => {
    if (step === 1 && !formData.tipoProducto) {
      toast.error("Por favor, selecciona un producto base.");
      return;
    }
    if (step === 2 && (!formData.colorBase.trim() || !formData.colorDetalles.trim())) {
      toast.error("Por favor, especifica los colores principales y de detalles.");
      return;
    }
    if (step === 4) {
      if (!formData.nombreCliente.trim() || !formData.email.trim() || !formData.fechaEntrega) {
        toast.error("Por favor, completa los campos requeridos de contacto y entrega.");
        return;
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email.trim())) {
        toast.error("Por favor, introduce un correo electrónico válido.");
        return;
      }
    }
    setStep(prev => prev + 1);
  };

  const prevStep = () => {
    setStep(prev => prev - 1);
  };

  const handleToggleExtra = (extraValue) => {
    setFormData(prev => {
      const isSelected = prev.extras.includes(extraValue);
      const newExtras = isSelected
        ? prev.extras.filter(e => e !== extraValue)
        : [...prev.extras, extraValue];
      return { ...prev, extras: newExtras };
    });
  };

  // Guardar en Supabase y abrir WhatsApp
  const handleSendOrder = async () => {
    setLoading(true);
    try {
      const orderPayload = {
        usuarioId: user?.id || null,
        nombreCliente: formData.nombreCliente.trim(),
        telefono: formData.telefono.trim(),
        email: formData.email.trim(),
        tipoProducto: formData.tipoProducto,
        descripcion: formData.descripcion.trim(),
        colores: `Principal: ${formData.colorBase.trim()} | Detalles: ${formData.colorDetalles.trim()}${formData.dedicatoria ? ` | Dedicatoria: ${formData.dedicatoria.trim()}` : ''}`,
        extras: formData.extras.length > 0 ? formData.extras.join(', ') : 'Ninguno',
        cantidad: formData.cantidad,
        precioEstimado: formData.precioTotal,
        fechaEntrega: formData.fechaEntrega
      };

      const result = await customOrderService.createCustomOrder(orderPayload);
      
      if (result && result.id) {
        toast.success("¡Pedido personalizado registrado correctamente!");
        setSubmittedId(result.id);
        
        // Generar mensaje para WhatsApp incluyendo el ID de Supabase
        const detailsForMsg = {
          ...formData,
          id: result.id
        };
        
        let msg = `🌸 *¡Hola Flowers Crochet!* 🌸\n\n`;
        msg += `He registrado un Pedido Personalizado con el *ID: ${result.id.substring(0, 8)}* en la web y me gustaría cotizarlo:\n\n`;
        msg += `------------------------------------------\n`;
        msg += `📌 *Producto:* ${detailsForMsg.tipoProducto}\n`;
        msg += `🎨 *Color Base:* ${detailsForMsg.colorBase}\n`;
        msg += `✨ *Detalles:* ${detailsForMsg.colorDetalles}\n`;
        if (detailsForMsg.dedicatoria) {
          msg += `📝 *Dedicatoria:* "${detailsForMsg.dedicatoria}"\n`;
        }
        if (detailsForMsg.extras.length > 0) {
          msg += `🌿 *Extras:* ${detailsForMsg.extras.join(', ')}\n`;
        }
        msg += `📦 *Cantidad:* ${detailsForMsg.cantidad}\n`;
        msg += `📅 *Fecha Entrega:* ${detailsForMsg.fechaEntrega}\n`;
        if (detailsForMsg.descripcion) {
          msg += `📝 *Detalles Extras:* ${detailsForMsg.descripcion}\n`;
        }
        msg += `👤 *Cliente:* ${detailsForMsg.nombreCliente}\n`;
        msg += `📞 *Teléfono:* ${detailsForMsg.telefono}\n`;
        msg += `------------------------------------------\n`;
        msg += `💰 *Precio estimado:* ${formatCurrency(detailsForMsg.precioTotal)}\n\n`;
        msg += `Quedo a la espera de su confirmación de colores y tiempo de entrega. ¡Gracias!`;

        // Intentar abrir WhatsApp
        whatsappService.abrirWhatsApp(msg);

        // Limpiar el localStorage temporal
        localStorage.removeItem('fc_temp_custom_order');
      } else {
        throw new Error("No se pudo obtener el ID del pedido registrado.");
      }
    } catch (err) {
      console.error("Error al registrar pedido personalizado:", err);
      toast.error("No fue posible guardar el pedido. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenWhatsAppManual = () => {
    if (!submittedId) return;
    
    let msg = `🌸 *¡Hola Flowers Crochet!* 🌸\n\n`;
    msg += `He registrado un Pedido Personalizado con el *ID: ${submittedId.substring(0, 8)}* en la web y me gustaría cotizarlo:\n\n`;
    msg += `------------------------------------------\n`;
    msg += `📌 *Producto:* ${formData.tipoProducto}\n`;
    msg += `🎨 *Color Base:* ${formData.colorBase}\n`;
    msg += `✨ *Detalles:* ${formData.colorDetalles}\n`;
    if (formData.dedicatoria) {
      msg += `📝 *Dedicatoria:* "${formData.dedicatoria}"\n`;
    }
    if (formData.extras.length > 0) {
      msg += `🌿 *Extras:* ${formData.extras.join(', ')}\n`;
    }
    msg += `📦 *Cantidad:* ${formData.cantidad}\n`;
    msg += `📅 *Fecha Entrega:* ${formData.fechaEntrega}\n`;
    if (formData.descripcion) {
      msg += `📝 *Detalles Extras:* ${formData.descripcion}\n`;
    }
    msg += `👤 *Cliente:* ${formData.nombreCliente}\n`;
    msg += `📞 *Teléfono:* ${formData.telefono}\n`;
    msg += `------------------------------------------\n`;
    msg += `💰 *Precio estimado:* ${formatCurrency(formData.precioTotal)}\n\n`;
    msg += `Quedo a la espera de su confirmación de colores y tiempo de entrega. ¡Gracias!`;

    whatsappService.abrirWhatsApp(msg);
  };

  const handleResetForm = () => {
    setFormData({
      tipoProducto: "",
      colorBase: "",
      colorDetalles: "",
      dedicatoria: "",
      extras: [],
      cantidad: 1,
      precioTotal: 0,
      nombreCliente: profile ? `${profile.nombre || ''} ${profile.apellido || ''}`.trim() : "",
      telefono: profile?.telefono || "",
      email: profile?.email || user?.email || "",
      fechaEntrega: "",
      descripcion: ""
    });
    setSubmittedId(null);
    setStep(1);
  };

  const progressPercent = ((step - 1) / 4) * 100;

  if (submittedId) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 md:py-24 font-sans text-center">
        <div className="bg-white border border-[#FFE7F0] p-8 rounded-3xl shadow-sm space-y-6 relative overflow-hidden">
          {/* Glow de fondo */}
          <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-[#FFE7F0] rounded-full blur-3xl opacity-60 pointer-events-none"></div>

          <FaCheckCircle className="w-16 h-16 text-green-500 mx-auto" />
          <h2 className="text-2xl font-serif font-bold text-[#4A4A4A]">✓ Pedido Registrado</h2>
          
          <div className="bg-gray-50 border border-gray-100 p-4 rounded-2xl max-w-sm mx-auto">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">ID del Pedido</p>
            <p className="text-sm font-mono font-bold text-[#FF4F8B]">{submittedId}</p>
          </div>

          <p className="text-sm text-[#6B6B6B] leading-relaxed">
            Hemos guardado exitosamente tu diseño personalizado en nuestro sistema. También hemos preparado tu mensaje para WhatsApp para coordinar el pago.
          </p>

          <div className="flex flex-col gap-3 pt-4">
            <Button variant="accent" onClick={handleOpenWhatsAppManual} className="py-3.5 flex items-center justify-center gap-2">
              <FaWhatsapp className="text-base" />
              <span>Enviar por WhatsApp</span>
            </Button>
            <button
              onClick={handleResetForm}
              className="text-xs text-[#FF4F8B] hover:underline font-semibold"
            >
              Diseñar otro pedido personalizado
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in font-sans">
      
      {/* Cabecera */}
      <div className="text-center mb-10">
        <h1 className="text-3xl md:text-4xl text-[#4A4A4A] font-serif font-bold mb-2">
          Diseña tu Pedido
        </h1>
        <p className="text-sm text-[#6B6B6B]">
          Personaliza formas, colores y extras a tu medida. Nosotros lo tejemos por ti.
        </p>
      </div>

      {/* Indicador de Progreso */}
      <div className="max-w-4xl mx-auto mb-10 px-4">
        <div className="flex justify-between items-center text-xs text-gray-400 mb-2 font-semibold uppercase tracking-wider">
          <span>Paso {step} de 5</span>
          <span>{progressPercent.toFixed(0)}% Completado</span>
        </div>
        <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.3 }}
            className="h-full bg-[#FF4F8B] rounded-full"
          />
        </div>
      </div>

      {/* Grid: Formulario (Izquierda) + Resumen Permanente (Derecha) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start max-w-6xl mx-auto">
        
        {/* Caja de Pasos (2 de 3 columnas) */}
        <div className="lg:col-span-2 bg-white border border-[#FFE7F0] p-6 md:p-10 rounded-3xl shadow-sm min-h-[400px] flex flex-col justify-between relative overflow-hidden">
          <div className="absolute right-0 top-0 w-24 h-24 opacity-5 pointer-events-none rotate-90">
            <img src="/images/flor-naranja.png" alt="Decoración" className="w-full h-full object-contain" />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              transition={{ duration: 0.25 }}
              className="flex-grow"
            >
              
              {/* PASO 1: PRODUCTO BASE */}
              {step === 1 && (
                <div>
                  <h2 className="text-xl md:text-2xl font-serif font-bold text-[#4A4A4A] mb-6 flex items-center gap-2">
                    <span className="text-[#FF4F8B]">01.</span> Selecciona el producto a personalizar
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {Object.entries(PRODUCT_BASE_PRICES).map(([name, price]) => (
                      <button
                        key={name}
                        onClick={() => setFormData(prev => ({ ...prev, tipoProducto: name }))}
                        className={`text-left p-5 rounded-2xl border transition-all cursor-pointer flex justify-between items-center ${
                          formData.tipoProducto === name
                            ? "border-[#FF4F8B] bg-[#FFE7F0]/20 shadow-xs"
                            : "border-gray-200 hover:border-[#FF4F8B]/40 hover:bg-gray-50/50"
                        }`}
                      >
                        <div>
                          <p className="font-bold text-gray-700 text-sm">{name}</p>
                          <p className="text-[10px] text-gray-400">Tejido artesanal premium</p>
                        </div>
                        <span className="text-[#FF4F8B] font-bold text-sm">
                          {formatCurrency(price)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* PASO 2: COLORES */}
              {step === 2 && (
                <div>
                  <h2 className="text-xl md:text-2xl font-serif font-bold text-[#4A4A4A] mb-6 flex items-center gap-2">
                    <span className="text-[#FF4F8B]">02.</span> Elige tus tonos favoritos
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                    {/* Color Base */}
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2 flex items-center gap-1.5">
                        <FaPalette className="text-gray-300" />
                        <span>Color Principal / Base *</span>
                      </label>
                      <input
                        type="text"
                        placeholder="Ej. Rosa pastel, Rojo pasión..."
                        value={formData.colorBase}
                        onChange={(e) => setFormData(prev => ({ ...prev, colorBase: e.target.value }))}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm bg-white font-sans"
                        disabled={loading}
                      />
                      <div className="flex flex-wrap gap-1 mt-2">
                        {SUGGESTED_COLORS.slice(0, 4).map(color => (
                          <button
                            key={color}
                            onClick={() => setFormData(prev => ({ ...prev, colorBase: color }))}
                            className="text-[9px] font-semibold border border-gray-200 px-2 py-1 rounded-full text-[#6B6B6B] hover:border-[#FF4F8B] hover:text-[#FF4F8B] cursor-pointer bg-white"
                          >
                            {color}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Color de Detalles */}
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2 flex items-center gap-1.5">
                        <FaPalette className="text-gray-300" />
                        <span>Color de Detalles *</span>
                      </label>
                      <input
                        type="text"
                        placeholder="Ej. Hojas verdes, Lazo lila..."
                        value={formData.colorDetalles}
                        onChange={(e) => setFormData(prev => ({ ...prev, colorDetalles: e.target.value }))}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm bg-white font-sans"
                        disabled={loading}
                      />
                      <div className="flex flex-wrap gap-1 mt-2">
                        {SUGGESTED_COLORS.slice(4).map(color => (
                          <button
                            key={color}
                            onClick={() => setFormData(prev => ({ ...prev, colorDetalles: color }))}
                            className="text-[9px] font-semibold border border-gray-200 px-2 py-1 rounded-full text-[#6B6B6B] hover:border-[#FF4F8B] hover:text-[#FF4F8B] cursor-pointer bg-white"
                          >
                            {color}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-[#FFE7F0]/40 pt-6">
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                      Dedicatoria / Nota para Regalo (Opcional)
                    </label>
                    <textarea
                      placeholder="Escribe aquí un mensaje especial que desees incluir en una tarjetita escrita a mano..."
                      rows="3"
                      value={formData.dedicatoria}
                      onChange={(e) => setFormData(prev => ({ ...prev, dedicatoria: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm bg-white font-sans resize-none"
                      disabled={loading}
                    />
                  </div>
                </div>
              )}

              {/* PASO 3: EXTRAS */}
              {step === 3 && (
                <div>
                  <h2 className="text-xl md:text-2xl font-serif font-bold text-[#4A4A4A] mb-6 flex items-center gap-2">
                    <span className="text-[#FF4F8B]">03.</span> Elige complementos adicionales
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                    {EXTRAS_LIST.map((extra) => {
                      const isSelected = formData.extras.includes(extra.value);
                      return (
                        <button
                          key={extra.id}
                          onClick={() => handleToggleExtra(extra.value)}
                          className={`text-left p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                            isSelected
                              ? "border-[#FF8A3D] bg-[#FFE7F0]/10"
                              : "border-gray-200 hover:bg-gray-50"
                          }`}
                        >
                          <span className="text-sm text-gray-700 font-semibold">
                            {extra.label}
                          </span>
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-gray-400">
                              +{formatCurrency(PRICES.extraItem)}
                            </span>
                            <span className={`w-5 h-5 rounded-full border flex items-center justify-center text-white text-xs ${
                              isSelected ? "bg-[#FF8A3D] border-[#FF8A3D]" : "border-gray-300"
                            }`}>
                              {isSelected && "✓"}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Selector de Cantidad */}
                  <div className="border-t border-[#FFE7F0]/40 pt-6 flex items-center justify-between max-w-sm">
                    <div>
                      <p className="font-bold text-sm text-[#4A4A4A]">¿Cuántas unidades deseas?</p>
                      <p className="text-[10px] text-gray-400">Multiplica este mismo diseño</p>
                    </div>
                    <div className="flex items-center border border-[#F7C6D8] rounded-full overflow-hidden bg-[#FFE7F0]/20 h-9 shrink-0">
                      <button
                        onClick={() => setFormData(prev => ({ ...prev, cantidad: Math.max(1, prev.cantidad - 1) }))}
                        className="px-3 text-[#FF4F8B] hover:bg-[#FFE7F0] h-full font-bold select-none cursor-pointer"
                      >
                        -
                      </button>
                      <span className="px-3 font-bold text-[#4A4A4A] w-8 text-center text-sm">
                        {formData.cantidad}
                      </span>
                      <button
                        onClick={() => setFormData(prev => ({ ...prev, cantidad: prev.cantidad + 1 }))}
                        className="px-3 text-[#FF4F8B] hover:bg-[#FFE7F0] h-full font-bold select-none cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* PASO 4: CONTACTO Y ENTREGA */}
              {step === 4 && (
                <div>
                  <h2 className="text-xl md:text-2xl font-serif font-bold text-[#4A4A4A] mb-6 flex items-center gap-2">
                    <span className="text-[#FF4F8B]">04.</span> Información de entrega y contacto
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-4">
                    {/* Nombre Cliente */}
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2 flex items-center gap-1">
                        <FaUser className="text-gray-300" />
                        <span>Nombre Completo *</span>
                      </label>
                      <input
                        type="text"
                        placeholder="Tu nombre y apellidos"
                        value={formData.nombreCliente}
                        onChange={(e) => setFormData(prev => ({ ...prev, nombreCliente: e.target.value }))}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm bg-white font-sans"
                        required
                        disabled={loading}
                      />
                    </div>

                    {/* Teléfono */}
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2 flex items-center gap-1">
                        <FaPhone className="text-gray-300" />
                        <span>Teléfono (WhatsApp) *</span>
                      </label>
                      <input
                        type="tel"
                        placeholder="Ej. 8888-8888"
                        value={formData.telefono}
                        onChange={(e) => setFormData(prev => ({ ...prev, telefono: e.target.value }))}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm bg-white font-sans"
                        required
                        disabled={loading}
                      />
                    </div>

                    {/* Correo */}
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2 flex items-center gap-1">
                        <FaEnvelope className="text-gray-300" />
                        <span>Correo Electrónico *</span>
                      </label>
                      <input
                        type="email"
                        placeholder="ejemplo@correo.com"
                        value={formData.email}
                        onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm bg-white font-sans"
                        required
                        disabled={loading}
                      />
                    </div>

                    {/* Fecha Entrega */}
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2 flex items-center gap-1">
                        <FaCalendarAlt className="text-gray-300" />
                        <span>Fecha Deseada de Entrega *</span>
                      </label>
                      <input
                        type="date"
                        value={formData.fechaEntrega}
                        onChange={(e) => setFormData(prev => ({ ...prev, fechaEntrega: e.target.value }))}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm bg-white font-sans"
                        required
                        disabled={loading}
                      />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#FFE7F0]/40">
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2 flex items-center gap-1">
                      <FaCommentDots className="text-gray-300" />
                      <span>Instrucciones Especiales / Detalles del Diseño (Opcional)</span>
                    </label>
                    <textarea
                      placeholder="Indica cualquier detalle extra que desees sobre la forma, colores o tamaño..."
                      rows="2.5"
                      value={formData.descripcion}
                      onChange={(e) => setFormData(prev => ({ ...prev, descripcion: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm bg-white font-sans resize-none"
                      disabled={loading}
                    />
                  </div>
                </div>
              )}

              {/* PASO 5: VISTA PREVIA / CONFIRMACIÓN */}
              {step === 5 && (
                <div>
                  <h2 className="text-xl md:text-2xl font-serif font-bold text-[#4A4A4A] mb-6 flex items-center gap-2">
                    <span className="text-[#FF4F8B]">05.</span> Confirma tu pedido personalizado
                  </h2>

                  <div className="bg-[#FFE7F0]/15 border border-[#FFE7F0] p-6 rounded-2xl mb-6">
                    <h3 className="font-serif font-bold text-base text-[#4A4A4A] border-b border-[#FFE7F0] pb-2 mb-4">
                      Especificaciones de tu Diseño
                    </h3>
                    
                    <ul className="space-y-3 text-sm text-[#6B6B6B]">
                      <li className="flex justify-between border-b border-gray-100 pb-2">
                        <span className="font-semibold text-gray-400">Producto Base:</span>
                        <strong className="text-gray-800">{formData.tipoProducto}</strong>
                      </li>
                      <li className="flex justify-between border-b border-gray-100 pb-2">
                        <span className="font-semibold text-gray-400">Color Principal:</span>
                        <strong className="text-gray-800">{formData.colorBase}</strong>
                      </li>
                      <li className="flex justify-between border-b border-gray-100 pb-2">
                        <span className="font-semibold text-gray-400">Color Detalles:</span>
                        <strong className="text-gray-800">{formData.colorDetalles}</strong>
                      </li>
                      {formData.dedicatoria && (
                        <li className="flex justify-between border-b border-gray-100 pb-2">
                          <span className="font-semibold text-gray-400">Dedicatoria:</span>
                          <span className="italic text-gray-600">"{formData.dedicatoria}"</span>
                        </li>
                      )}
                      <li className="flex justify-between border-b border-gray-100 pb-2">
                        <span className="font-semibold text-gray-400">Extras:</span>
                        <span>{formData.extras.length > 0 ? formData.extras.join(', ') : 'Ninguno'}</span>
                      </li>
                      <li className="flex justify-between border-b border-gray-100 pb-2">
                        <span className="font-semibold text-gray-400">Cantidad:</span>
                        <strong className="text-gray-800">x{formData.cantidad}</strong>
                      </li>
                      <li className="flex justify-between border-b border-gray-100 pb-2">
                        <span className="font-semibold text-gray-400">Cliente:</span>
                        <strong className="text-gray-800">{formData.nombreCliente}</strong>
                      </li>
                      <li className="flex justify-between border-b border-gray-100 pb-2">
                        <span className="font-semibold text-gray-400">Entrega Estimada:</span>
                        <strong className="text-gray-800">{formData.fechaEntrega}</strong>
                      </li>
                      {formData.descripcion && (
                        <li className="flex justify-between pb-2 flex-col text-left">
                          <span className="font-semibold text-gray-400 mb-1">Notas especiales:</span>
                          <span className="text-gray-700 bg-white p-2 border border-gray-100 rounded-lg text-xs leading-relaxed">{formData.descripcion}</span>
                        </li>
                      )}
                    </ul>
                  </div>

                  <div className="flex items-center gap-2 text-[#FF8A3D] text-xs mb-4 bg-[#FF8A3D]/5 p-3 rounded-lg border border-[#FF8A3D]/20">
                    <FaInfoCircle className="shrink-0 animate-pulse" />
                    <span>Tu pedido será guardado en el sistema y se abrirá WhatsApp para coordinar el inicio del tejido.</span>
                  </div>
                </div>
              )}

            </motion.div>
          </AnimatePresence>

          {/* Navegación y Precio Total */}
          <div className="border-t border-[#FFE7F0] pt-6 mt-8 flex justify-between items-center">
            
            {/* Total estimado */}
            <div>
              <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Total estimado</p>
              <p className="text-2xl font-bold text-[#FF4F8B]">
                {formatCurrency(formData.precioTotal)}
              </p>
            </div>

            {/* Botones */}
            <div className="flex gap-3">
              {step > 1 && (
                <Button variant="secondary" onClick={prevStep} className="py-2 px-4 text-xs" disabled={loading}>
                  <FaChevronLeft className="text-xs" />
                  <span>Atrás</span>
                </Button>
              )}
              {step < 5 ? (
                <Button variant="primary" onClick={nextStep} className="py-2 px-5 text-xs">
                  <span>Siguiente</span>
                  <FaChevronRight className="text-xs" />
                </Button>
              ) : (
                <Button 
                  variant="accent" 
                  onClick={handleSendOrder} 
                  className="py-2.5 px-6 text-xs flex items-center gap-2" 
                  disabled={loading}
                >
                  {loading ? <FaSpinner className="animate-spin text-xs" /> : <FaWhatsapp className="text-sm" />}
                  <span>{loading ? "Enviando Pedido..." : "Enviar Pedido"}</span>
                </Button>
              )}
            </div>

          </div>
        </div>

        {/* Resumen Lateral Permanente (1 de 3 columnas) */}
        <div>
          <div className="bg-white border border-[#FFE7F0] p-6 md:p-8 rounded-3xl shadow-sm sticky top-24">
            <h2 className="font-serif font-bold text-lg text-[#4A4A4A] mb-4 border-b border-[#FFE7F0] pb-2">
              Resumen del Diseño
            </h2>

            <ul className="space-y-3.5 text-xs text-[#6B6B6B] mb-6">
              <li>
                <span className="block text-gray-400 font-bold uppercase text-[9px] tracking-wider mb-0.5">Producto Base:</span>
                <span className="font-semibold text-gray-700">{formData.tipoProducto || "No seleccionado aún"}</span>
              </li>
              <li>
                <span className="block text-gray-400 font-bold uppercase text-[9px] tracking-wider mb-0.5">Color Base:</span>
                <span className="font-semibold text-gray-700">{formData.colorBase || "Pendiente"}</span>
              </li>
              <li>
                <span className="block text-gray-400 font-bold uppercase text-[9px] tracking-wider mb-0.5">Color Detalles:</span>
                <span className="font-semibold text-gray-700">{formData.colorDetalles || "Pendiente"}</span>
              </li>
              {formData.dedicatoria && (
                <li>
                  <span className="block text-gray-400 font-bold uppercase text-[9px] tracking-wider mb-0.5">Dedicatoria:</span>
                  <span className="font-medium text-gray-600 truncate block">"{formData.dedicatoria}"</span>
                </li>
              )}
              <li>
                <span className="block text-gray-400 font-bold uppercase text-[9px] tracking-wider mb-0.5">Extras ({formData.extras.length}):</span>
                <span className="font-semibold text-gray-700 text-[11px]">
                  {formData.extras.length > 0 ? formData.extras.join(', ') : "Ninguno"}
                </span>
              </li>
              {formData.fechaEntrega && (
                <li>
                  <span className="block text-gray-400 font-bold uppercase text-[9px] tracking-wider mb-0.5">Fecha Entrega:</span>
                  <span className="font-semibold text-gray-755">{formData.fechaEntrega}</span>
                </li>
              )}
              <li className="flex justify-between items-center pt-2 border-t border-gray-100">
                <span className="text-gray-400 font-bold uppercase text-[9px] tracking-wider">Cantidad:</span>
                <span className="font-bold text-gray-700">x{formData.cantidad}</span>
              </li>
            </ul>

            <div className="border-t border-[#FFE7F0]/40 pt-4 flex justify-between items-center text-xs">
              <span className="font-bold text-[#4A4A4A] uppercase">Total</span>
              <span className="text-[#FF4F8B] font-bold text-base">
                {formatCurrency(formData.precioTotal)}
              </span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
