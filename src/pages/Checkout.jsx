import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaCheckCircle, FaTrashAlt, FaLock, FaWhatsapp, FaInfoCircle, FaCalendarAlt } from 'react-icons/fa';
import { useCart } from '../hooks/useCart';
import { orderService } from '../services/orderService';
import { Button } from '../components/ui/Button';
import { formatCurrency } from '../utils/formatCurrency';
import { motionVariants } from '../styles/theme';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { couponService } from '../services/couponService';
import { supabase } from '../lib/supabase';
import { calculateDiscounts } from '../utils/discountCalculator';

export default function Checkout() {
  const navigate = useNavigate();
  const { cart, cartSubtotal, cartCount, clearCart } = useCart();
  const { user, profile } = useAuth();

  // Redirigir al carrito si está vacío
  useEffect(() => {
    if (cart.length === 0) {
      navigate('/carrito');
    }
  }, [cart, navigate]);

  // Estados del Formulario
  const [form, setForm] = useState({
    nombreCompleto: "",
    whatsapp: "",
    correo: "",
    fechaEntrega: "",
    franjaHoraria: "",
    metodoEntrega: "",
    provincia: "",
    canton: "",
    distrito: "",
    direccionExacta: "",
    observaciones: ""
  });

  // Precargar automáticamente datos desde el perfil del usuario autenticado
  useEffect(() => {
    if (profile) {
      setForm(prev => ({
        ...prev,
        nombreCompleto: prev.nombreCompleto || `${profile.nombre || ''} ${profile.apellido || ''}`.trim() || user?.user_metadata?.full_name || "",
        whatsapp: prev.whatsapp || profile.telefono || "",
        correo: prev.correo || profile.email || user?.email || "",
        provincia: prev.provincia || profile.provincia || "",
        canton: prev.canton || profile.canton || "",
        distrito: prev.distrito || profile.distrito || "",
        direccionExacta: prev.direccionExacta || profile.direccion || ""
      }));
    } else if (user) {
      setForm(prev => ({
        ...prev,
        correo: prev.correo || user.email || ""
      }));
    }
  }, [profile, user]);

  const [couponCode, setCouponCode] = useState("");
  const [shippingCost, setShippingCost] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Estados de Cupones y Descuentos
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [validationMessage, setValidationMessage] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  const [availableCoupons, setAvailableCoupons] = useState([]);
  const [couponsEnabled, setCouponsEnabled] = useState(true);

  // Opciones de franjas horarias obligatorias
  const TIME_SLOTS = [
    "8:00 AM - 10:00 AM",
    "10:00 AM - 12:00 PM",
    "1:00 PM - 3:00 PM",
    "3:00 PM - 5:00 PM"
  ];

  // Opciones de entrega oficiales
  const DELIVERY_METHODS = [
    { value: "retiro", label: "Retiro en Punto Acordado (Sin costo)", cost: 0 },
    { value: "canas", label: "Entrega en Cañas (₡1.500)", cost: 1500 },
    { value: "tilaran", label: "Entrega en Tilarán (₡1.500)", cost: 1500 },
    { value: "liberia", label: "Entrega en Liberia (₡1.500)", cost: 1500 },
    { value: "correos", label: "Correos de Costa Rica (₡3.000)", cost: 3000 }
  ];

  // Cargar cupones activos sugeridos al montar
  useEffect(() => {
    const fetchAvailableCoupons = async () => {
      try {
        const { data, error } = await supabase
          .from('cupones')
          .select('codigo, descripcion, tipo_descuento, valor_descuento, monto_minimo, fecha_inicio, fecha_fin, activo')
          .eq('activo', true)
          .eq('eliminado', false);
        
        if (error) {
          console.warn("La tabla de cupones no está disponible:", error.message);
          setCouponsEnabled(false);
          return;
        }

        const today = new Date().toISOString().split('T')[0];
        const activeAndUnexpired = (data || []).filter(c => {
          return today >= c.fecha_inicio && today <= c.fecha_fin;
        });

        setAvailableCoupons(activeAndUnexpired);
      } catch (err) {
        console.warn("Error al cargar cupones sugeridos:", err);
        setCouponsEnabled(false);
      }
    };
    fetchAvailableCoupons();
  }, []);

  // Validación de cupones en tiempo real con 500ms de de-bounce
  const hasWelcomeDiscount = profile ? !!profile.descuento_bienvenida : false;

  useEffect(() => {
    if (!couponCode.trim()) {
      setAppliedCoupon(null);
      setValidationMessage("");
      return;
    }

    setIsValidating(true);
    setValidationMessage("");

    const delayDebounceFn = setTimeout(async () => {
      try {
        const cleanCode = couponCode.trim().toUpperCase();
        const coupon = await couponService.getCouponByCode(cleanCode);

        if (!coupon) {
          setAppliedCoupon(null);
          setValidationMessage("El cupón ingresado no existe.");
          setIsValidating(false);
          return;
        }

        if (!coupon.activo) {
          setAppliedCoupon(null);
          setValidationMessage("El cupón promocional no está activo.");
          setIsValidating(false);
          return;
        }

        const today = new Date().toISOString().split('T')[0];
        if (today < coupon.fecha_inicio || today > coupon.fecha_fin) {
          setAppliedCoupon(null);
          setValidationMessage("El cupón ingresado ha expirado.");
          setIsValidating(false);
          return;
        }

        if (coupon.monto_minimo > 0 && cartSubtotal < coupon.monto_minimo) {
          setAppliedCoupon(null);
          setValidationMessage(`Este cupón requiere una compra mínima de ₡${Number(coupon.monto_minimo).toLocaleString('es-CR')}.`);
          setIsValidating(false);
          return;
        }

        if (coupon.solo_registrados && !user) {
          setAppliedCoupon(null);
          setValidationMessage("Inicia sesión para utilizar este cupón.");
          setIsValidating(false);
          return;
        }

        if (coupon.una_vez_por_cliente && user) {
          const alreadyUsed = await couponService.checkCouponUsage(user.id, coupon.codigo);
          if (alreadyUsed) {
            setAppliedCoupon(null);
            setValidationMessage("No puedes volver a utilizar este cupón.");
            setIsValidating(false);
            return;
          }
        }

        // Cupón válido
        setAppliedCoupon(coupon);

        // Evaluar si se aplicaría o no por ser menor que el descuento de bienvenida
        const testDiscounts = calculateDiscounts(cartSubtotal, hasWelcomeDiscount, coupon);
        if (hasWelcomeDiscount && testDiscounts.appliedWelcome) {
          setValidationMessage("✓ Cupón válido (Se aplica descuento de bienvenida por ser mayor)");
        } else {
          setValidationMessage("✓ Cupón válido");
        }
      } catch (err) {
        console.error("Error al validar cupón:", err);
        setAppliedCoupon(null);
        setValidationMessage("No fue posible validar el cupón en este momento.");
      } finally {
        setIsValidating(false);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [couponCode, cartSubtotal, user, profile]);

  // Escuchar cambio en método de entrega para actualizar costo de envío
  useEffect(() => {
    const matchedMethod = DELIVERY_METHODS.find(m => m.value === form.metodoEntrega);
    setShippingCost(matchedMethod ? matchedMethod.cost : 0);
  }, [form.metodoEntrega]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    // 1. Validaciones obligatorias generales
    if (!form.nombreCompleto || !form.whatsapp || !form.correo || !form.fechaEntrega || !form.franjaHoraria || !form.metodoEntrega) {
      toast.error("Por favor, completa todos los campos del formulario", {
        style: { fontFamily: 'Poppins, sans-serif' }
      });
      return;
    }

    // Validación formato WhatsApp (mínimo 8 dígitos)
    const phoneDigits = form.whatsapp.replace(/\D/g, '');
    if (phoneDigits.length < 8) {
      toast.error("El número de WhatsApp debe tener al menos 8 dígitos", {
        style: { fontFamily: 'Poppins, sans-serif' }
      });
      return;
    }

    // Validación formato correo
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.correo)) {
      toast.error("Por favor, escribe un correo electrónico válido", {
        style: { fontFamily: 'Poppins, sans-serif' }
      });
      return;
    }

    // Validación condicional si elige Correos de Costa Rica
    if (form.metodoEntrega === "correos") {
      if (!form.provincia || !form.canton || !form.distrito || !form.direccionExacta) {
        toast.error("Por favor, completa los campos de dirección para el envío por Correos", {
          style: { fontFamily: 'Poppins, sans-serif' }
        });
        return;
      }
    }

    // 2. Ejecución asíncrona simulada de registro
    setIsSubmitting(true);
    try {
      const selectedMethodLabel = DELIVERY_METHODS.find(m => m.value === form.metodoEntrega)?.label || "";
      const addressData = form.metodoEntrega === "correos" ? {
        provincia: form.provincia,
        canton: form.canton,
        distrito: form.distrito,
        exacta: form.direccionExacta
      } : null;

      const discounts = calculateDiscounts(cartSubtotal, hasWelcomeDiscount, appliedCoupon);

      const orderData = {
        usuario_id: user?.id || null,
        customerName: form.nombreCompleto,
        phone: form.whatsapp,
        email: form.correo,
        deliveryDate: form.fechaEntrega,
        deliverySlot: form.franjaHoraria,
        deliveryMethod: selectedMethodLabel,
        address: addressData,
        notes: form.observaciones,
        items: cart.map(item => ({
          id: item.product.id,
          nombre: item.product.nombre,
          precio: item.priceUnit,
          cantidad: item.quantity,
          detallesPersonalizacion: item.customDetails || null
        })),
        subtotal: cartSubtotal,
        discount: discounts.totalDiscount,
        shipping: shippingCost,
        total: Math.max(0, cartSubtotal + shippingCost - discounts.totalDiscount),
        couponCode: appliedCoupon ? appliedCoupon.codigo : null
      };

      const response = await orderService.createOrder(orderData);

      if (response.success) {
        toast.success("¡Pedido procesado con éxito!", {
          style: {
            background: '#FFE7F0',
            color: '#FF4F8B',
            border: '1px solid #F7C6D8',
            fontFamily: 'Poppins, sans-serif',
          }
        });

        // Limpiar el carrito de compras
        clearCart();

        // Redirigir a la página de éxito pasando el ID del pedido
        navigate(`/checkout/success?orderId=${response.orderId}`);
      } else {
        toast.error(response.error || "Hubo un problema al registrar tu pedido. Inténtalo nuevamente.");
      }
    } catch (err) {
      console.error("Error en checkout:", err);
      toast.error(err.message || "No se pudo registrar el pedido en este momento.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const discounts = calculateDiscounts(cartSubtotal, hasWelcomeDiscount, appliedCoupon);
  const finalTotal = Math.max(0, cartSubtotal + shippingCost - discounts.totalDiscount);

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={motionVariants.fadeIn}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
    >
      <h1 className="text-3xl md:text-4xl text-[#4A4A4A] font-serif font-bold mb-10 text-center">
        Finalizar Pedido
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 items-start">

        {/* Columna Izquierda: Formulario (3 de 5) */}
        <form onSubmit={handleFormSubmit} className="lg:col-span-3 bg-white border border-[#FFE7F0] p-6 md:p-10 rounded-3xl shadow-sm space-y-6">

          <h2 className="text-xl font-serif font-bold text-[#4A4A4A] border-b border-[#FFE7F0] pb-2 mb-4">
            Información del Cliente
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Nombre Completo */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-sans font-bold uppercase tracking-wider text-gray-400 mb-2">
                Nombre Completo *
              </label>
              <input
                type="text"
                name="nombreCompleto"
                placeholder="Escribe tu nombre y apellidos"
                value={form.nombreCompleto}
                onChange={handleChange}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:ring-1 focus:ring-[#FF4F8B] focus:outline-none text-sm font-sans"
              />
            </div>

            {/* WhatsApp */}
            <div>
              <label className="block text-xs font-sans font-bold uppercase tracking-wider text-gray-400 mb-2">
                Número de WhatsApp *
              </label>
              <input
                type="tel"
                name="whatsapp"
                placeholder="Ej. 8888-8888 o +506..."
                value={form.whatsapp}
                onChange={handleChange}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:ring-1 focus:ring-[#FF4F8B] focus:outline-none text-sm font-sans"
              />
            </div>

            {/* Correo Electrónico */}
            <div>
              <label className="block text-xs font-sans font-bold uppercase tracking-wider text-gray-400 mb-2">
                Correo Electrónico *
              </label>
              <input
                type="email"
                name="correo"
                placeholder="ejemplo@correo.com"
                value={form.correo}
                onChange={handleChange}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:ring-1 focus:ring-[#FF4F8B] focus:outline-none text-sm font-sans"
              />
            </div>
          </div>

          <h2 className="text-xl font-serif font-bold text-[#4A4A4A] border-b border-[#FFE7F0] pb-2 pt-6 mb-4">
            Coordinación de Entrega
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Fecha Deseada */}
            <div>
              <label className="block text-xs font-sans font-bold uppercase tracking-wider text-gray-400 mb-2 flex items-center gap-1">
                <FaCalendarAlt className="text-[10px] text-gray-400" />
                <span>Fecha Deseada de Entrega *</span>
              </label>
              <input
                type="date"
                name="fechaEntrega"
                value={form.fechaEntrega}
                onChange={handleChange}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:ring-1 focus:ring-[#FF4F8B] focus:outline-none text-sm font-sans"
              />
            </div>

            {/* Franja Horaria */}
            <div>
              <label className="block text-xs font-sans font-bold uppercase tracking-wider text-gray-400 mb-2">
                Franja Horaria Preferida *
              </label>
              <select
                name="franjaHoraria"
                value={form.franjaHoraria}
                onChange={handleChange}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:ring-1 focus:ring-[#FF4F8B] focus:outline-none text-sm font-sans bg-white"
              >
                <option value="">Seleccionar franja...</option>
                {TIME_SLOTS.map(slot => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
            </div>

            {/* Método de Entrega */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-sans font-bold uppercase tracking-wider text-gray-400 mb-2">
                Método de Entrega *
              </label>
              <select
                name="metodoEntrega"
                value={form.metodoEntrega}
                onChange={handleChange}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:ring-1 focus:ring-[#FF4F8B] focus:outline-none text-sm font-sans bg-white"
              >
                <option value="">Seleccionar método...</option>
                {DELIVERY_METHODS.map(method => (
                  <option key={method.value} value={method.value}>
                    {method.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Dirección Condicional (Correos de Costa Rica) */}
          {form.metodoEntrega === "correos" && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="bg-[#FFE7F0]/10 border border-[#F7C6D8] p-5 rounded-2xl space-y-4 pt-4 mt-2"
            >
              <h3 className="font-serif font-bold text-base text-[#4A4A4A] border-b border-[#FFE7F0] pb-2">
                Dirección Postal de Envío (Correos de CR)
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Provincia */}
                <div>
                  <label className="block text-[10px] font-sans font-bold uppercase text-gray-400 mb-1">
                    Provincia *
                  </label>
                  <input
                    type="text"
                    name="provincia"
                    placeholder="Ej. Guanacaste"
                    value={form.provincia}
                    onChange={handleChange}
                    required={form.metodoEntrega === "correos"}
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-xs font-sans"
                  />
                </div>

                {/* Cantón */}
                <div>
                  <label className="block text-[10px] font-sans font-bold uppercase text-gray-400 mb-1">
                    Cantón *
                  </label>
                  <input
                    type="text"
                    name="canton"
                    placeholder="Ej. Cañas"
                    value={form.canton}
                    onChange={handleChange}
                    required={form.metodoEntrega === "correos"}
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-xs font-sans"
                  />
                </div>

                {/* Distrito */}
                <div>
                  <label className="block text-[10px] font-sans font-bold uppercase text-gray-400 mb-1">
                    Distrito *
                  </label>
                  <input
                    type="text"
                    name="distrito"
                    placeholder="Ej. Cañas"
                    value={form.distrito}
                    onChange={handleChange}
                    required={form.metodoEntrega === "correos"}
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-xs font-sans"
                  />
                </div>
              </div>

              {/* Dirección Exacta */}
              <div>
                <label className="block text-[10px] font-sans font-bold uppercase text-gray-400 mb-1">
                  Dirección Exacta (Señas, N° Casa, Calle...) *
                </label>
                <textarea
                  name="direccionExacta"
                  placeholder="Escribe la dirección lo más detallada posible para evitar contratiempos con el mensajero..."
                  rows="3"
                  value={form.direccionExacta}
                  onChange={handleChange}
                  required={form.metodoEntrega === "correos"}
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-xs font-sans resize-none"
                />
              </div>
            </motion.div>
          )}

          {/* Observaciones */}
          <div>
            <label className="block text-xs font-sans font-bold uppercase tracking-wider text-gray-400 mb-2">
              Observaciones / Notas del Pedido (Opcional)
            </label>
            <textarea
              name="observaciones"
              placeholder="Indícanos si tienes alguna preferencia con respecto al empaque, si deseas una dedicatoria o algún otro detalle..."
              rows="3"
              value={form.observaciones}
              onChange={handleChange}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:ring-1 focus:ring-[#FF4F8B] focus:outline-none text-sm font-sans resize-none font-sans"
            />
          </div>

          <div className="flex items-center gap-2 text-xs font-sans bg-gray-50 p-4 rounded-xl text-[#6B6B6B]">
            <FaInfoCircle className="text-gray-400" />
            <span>Al procesar el pedido, nuestro taller recibirá tu información y te contactará para formalizar los detalles del pago.</span>
          </div>

        </form>

        {/* Columna Derecha: Resumen del Pedido (2 de 5) */}
        <div className="lg:col-span-2 space-y-6">

          {/* Tarjeta de Beneficio de Bienvenida */}
          <AnimatePresence>
            {hasWelcomeDiscount && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-gradient-to-r from-[#FFE7F0]/50 to-[#FFE7F0]/30 border border-[#F7C6D8] p-5 rounded-3xl shadow-sm text-center"
              >
                <div className="text-2xl mb-2">🎉</div>
                <h3 className="font-serif font-bold text-base text-[#FF4F8B] mb-1">
                  Beneficio de Bienvenida
                </h3>
                <p className="text-xs text-gray-500 font-sans leading-relaxed">
                  Como nuevo cliente recibes un <strong>10% de descuento</strong> automático en tu primera compra.
                </p>
                {appliedCoupon && discounts.appliedCouponActive && (
                  <p className="text-[10px] text-gray-400 font-sans mt-2 italic">
                    (Se ha aplicado un cupón de mayor beneficio en su lugar. ¡Conservas tu descuento de bienvenida para la próxima compra!)
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Card Resumen */}
          <div className="bg-white border border-[#FFE7F0] p-6 md:p-8 rounded-3xl shadow-sm">
            <h2 className="font-serif font-bold text-xl text-[#4A4A4A] mb-6 border-b border-[#FFE7F0] pb-2">
              Resumen del Pedido
            </h2>

            {/* Listado de Artículos Corto */}
            <div className="max-h-60 overflow-y-auto pr-2 space-y-3 mb-6">
              {cart.map((item) => (
                <div key={item.cartItemId} className="flex gap-3 justify-between items-center text-xs font-sans text-gray-600">
                  <div className="flex items-center gap-2 max-w-[70%]">
                    <span className="font-bold text-[#FF4F8B] shrink-0">x{item.quantity}</span>
                    <span className="truncate">{item.product.nombre}</span>
                  </div>
                  <span className="font-semibold shrink-0">
                    {formatCurrency(item.priceUnit * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Cupones */}
            <div className="border-t border-b border-[#FFE7F0] py-4 mb-6">
              <label className="block text-[10px] font-sans font-bold uppercase tracking-wider text-gray-400 mb-2">
                ¿Tienes un código promocional?
              </label>
              {couponsEnabled ? (
                <>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Código de cupón"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-xs font-sans uppercase"
                    />
                    {isValidating && (
                      <span className="absolute right-3 top-3 text-[10px] text-gray-400 animate-pulse font-sans">
                        Validando...
                      </span>
                    )}
                  </div>
                  {validationMessage && (
                    <p className={`text-xs font-semibold mt-2 ${
                      validationMessage.startsWith("✓") ? "text-emerald-500" : "text-rose-500"
                    }`}>
                      {validationMessage}
                    </p>
                  )}
                  {availableCoupons.length > 0 && (
                    <div className="mt-3">
                      <span className="block text-[9px] text-gray-400 font-bold mb-1.5 uppercase">
                        Cupones sugeridos:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {availableCoupons.map((c) => (
                          <button
                            key={c.codigo}
                            type="button"
                            onClick={() => setCouponCode(c.codigo)}
                            className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border transition-all cursor-pointer ${
                              couponCode.trim().toUpperCase() === c.codigo
                                ? 'bg-[#FF4F8B] text-white border-[#FF4F8B]'
                                : 'bg-[#FFE7F0]/30 hover:bg-[#FFE7F0] text-[#FF4F8B] border-[#F7C6D8]'
                            }`}
                          >
                            {c.codigo} ({c.tipo_descuento === 'porcentaje' ? `${Number(c.valor_descuento)}%` : `₡${Number(c.valor_descuento).toLocaleString('es-CR')}`})
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-[10px] text-gray-400 italic">
                  Funcionalidad de descuentos no disponible
                </p>
              )}
            </div>

            {/* Cuentas */}
            <div className="space-y-3 text-xs font-sans text-[#6B6B6B] mb-6">
              <div className="flex justify-between">
                <span>Subtotal ({cartCount} artículos)</span>
                <span className="font-semibold">{formatCurrency(cartSubtotal)}</span>
              </div>
              
              <AnimatePresence>
                {discounts.welcomeDiscount > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex justify-between text-[#FF4F8B] font-semibold overflow-hidden"
                  >
                    <span>Descuento Bienvenida (-10%)</span>
                    <span>-{formatCurrency(discounts.welcomeDiscount)}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {discounts.couponDiscount > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex justify-between text-[#FF4F8B] font-semibold overflow-hidden"
                  >
                    <span>Descuento Cupón ({appliedCoupon?.codigo})</span>
                    <span>-{formatCurrency(discounts.couponDiscount)}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex justify-between border-b border-[#FFE7F0] pb-3">
                <span>Costo de entrega</span>
                <span className="font-semibold">
                  {shippingCost > 0 ? formatCurrency(shippingCost) : "Sin costo"}
                </span>
              </div>

              <div className="flex justify-between text-sm font-bold text-[#4A4A4A] pt-1">
                <span>Total del Pedido</span>
                <span className="text-[#FF4F8B] text-lg">{formatCurrency(finalTotal)}</span>
              </div>
            </div>

            {discounts.welcomeDiscount > 0 && (
              <div className="mt-4 p-3 bg-[#FFE7F0]/40 border border-[#F7C6D8] rounded-2xl text-center text-xs font-semibold text-[#FF4F8B] flex items-center justify-center gap-2">
                <span>🎉 Descuento de bienvenida aplicado automáticamente</span>
              </div>
            )}

            {/* Botón de Enviar Formulario */}
            <Button
              variant="accent"
              onClick={handleFormSubmit}
              disabled={isSubmitting}
              className="w-full py-3.5 text-sm uppercase tracking-wider font-bold"
            >
              {isSubmitting ? (
                <span>Procesando...</span>
              ) : (
                <>
                  <FaLock className="text-xs" />
                  <span>Realizar Pedido</span>
                </>
              )}
            </Button>

            <div className="text-center mt-3">
              <Link to="/carrito" className="text-[10px] font-sans text-gray-400 hover:text-[#FF4F8B] font-semibold">
                &larr; Modificar artículos
              </Link>
            </div>

          </div>

        </div>

      </div>

    </motion.div>
  );
}
