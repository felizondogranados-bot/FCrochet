import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaCalendarAlt, FaPalette, FaPlus, FaChevronDown, 
  FaChevronUp, FaInfoCircle, FaSpinner, FaWhatsapp, FaClock, FaCheckCircle, FaTools, FaGift
} from 'react-icons/fa';
import { useAuth } from '../hooks/useAuth';
import { customOrderService } from '../services/customOrderService';
import { formatCurrency } from '../utils/formatCurrency';
import { motionVariants } from '../styles/theme';
import toast from 'react-hot-toast';

const STATUS_STEPS = ["Pendiente", "Cotizado", "En Producción", "Listo", "Entregado"];

const getStatusColor = (status) => {
  switch (status) {
    case 'Pendiente': return 'bg-gray-100 text-gray-600 border-gray-200';
    case 'Cotizado': return 'bg-blue-50 text-blue-600 border-blue-100';
    case 'En Producción': return 'bg-amber-50 text-amber-600 border-amber-100';
    case 'Listo': return 'bg-green-50 text-green-600 border-green-100';
    case 'Entregado': return 'bg-teal-50 text-teal-600 border-teal-100';
    case 'Cancelado': return 'bg-red-50 text-red-600 border-red-100';
    default: return 'bg-gray-50 text-gray-500 border-gray-100';
  }
};

const getStatusStepIndex = (status) => {
  return STATUS_STEPS.indexOf(status);
};

export default function MisPedidosPersonalizados() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  // Redirigir si no hay sesión
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [user, authLoading, navigate]);

  // Cargar pedidos personalizados
  useEffect(() => {
    async function fetchOrders() {
      if (!user) return;
      try {
        setLoading(true);
        const data = await customOrderService.getUserCustomOrders(user.id);
        setOrders(data || []);
      } catch (err) {
        console.error("Error al obtener pedidos personalizados:", err);
        toast.error("No pudimos cargar tus pedidos personalizados.");
      } finally {
        setLoading(false);
      }
    }

    if (user && !authLoading) {
      fetchOrders();
    }
  }, [user, authLoading]);

  const toggleExpand = (id) => {
    setExpandedOrderId(expandedOrderId === id ? null : id);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      const d = new Date(dateString);
      return d.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
    } catch (e) {
      return dateString;
    }
  };

  if (authLoading || loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 animate-pulse space-y-6">
        <div className="h-10 bg-gray-200 rounded-xl w-1/3"></div>
        <div className="h-6 bg-gray-100 rounded-lg w-1/2"></div>
        <div className="space-y-4 pt-6">
          <div className="h-32 bg-gray-50 rounded-2xl border border-gray-100"></div>
          <div className="h-32 bg-gray-50 rounded-2xl border border-gray-100"></div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={motionVariants.fadeIn}
      className="max-w-4xl mx-auto px-4 py-10 md:py-16 font-sans"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#4A4A4A] mb-2">
            Mis Diseños Personalizados
          </h1>
          <p className="text-sm text-[#6B6B6B]">
            Historial y seguimiento en tiempo real de tus pedidos tejidos a la medida.
          </p>
        </div>
        <Link to="/disena-pedido">
          <button className="px-5 py-3 rounded-xl bg-[#FF4F8B] text-white hover:bg-[#FF3377] transition-all flex items-center gap-2 font-semibold text-sm cursor-pointer self-start sm:self-center shadow-xs">
            <FaPlus className="text-xs" />
            <span>Diseñar Nuevo</span>
          </button>
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white border border-[#FFE7F0] p-12 rounded-3xl text-center shadow-sm space-y-4">
          <FaTools className="w-12 h-12 text-[#F7C6D8] mx-auto animate-bounce" />
          <h3 className="text-lg font-serif font-bold text-[#4A4A4A]">No tienes diseños personalizados</h3>
          <p className="text-sm text-[#6B6B6B] max-w-sm mx-auto">
            ¿Quieres flores de colores específicos o tamaños diferentes? Prueba nuestro creador paso a paso.
          </p>
          <div className="pt-2">
            <Link to="/disena-pedido">
              <button className="px-6 py-2.5 bg-[#FF4F8B] text-white font-semibold rounded-xl text-sm hover:bg-[#FF3377] transition-colors cursor-pointer">
                Comenzar a diseñar
              </button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const isExpanded = expandedOrderId === order.id;
            const statusIndex = getStatusStepIndex(order.estado);
            const isCancelled = order.estado === 'Cancelado';

            return (
              <div 
                key={order.id}
                className="bg-white border border-[#FFE7F0] rounded-3xl p-5 md:p-6 shadow-xs overflow-hidden transition-all duration-300 hover:shadow-sm"
              >
                {/* Cabecera Tarjeta */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#FFE7F0]/40">
                  <div className="space-y-1">
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                      Pedido Personalizado
                    </p>
                    <h3 className="font-serif font-bold text-lg text-gray-800">
                      {order.tipo_producto}
                    </h3>
                    <p className="text-xs text-gray-400">
                      Creado el {formatDate(order.created_at)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Cotización Estimada</p>
                      <p className="text-base font-bold text-[#FF4F8B]">{formatCurrency(order.precio_estimado)}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(order.estado)}`}>
                      {order.estado}
                    </span>
                  </div>
                </div>

                {/* Barra de Progreso (solo si no está Cancelado) */}
                {!isCancelled && (
                  <div className="py-6 px-2 md:px-8 border-b border-[#FFE7F0]/20">
                    <div className="relative flex justify-between items-center w-full">
                      {/* Línea de fondo */}
                      <div className="absolute top-1/2 left-0 right-0 h-1 bg-gray-100 -translate-y-1/2 z-0 rounded-full"></div>
                      
                      {/* Línea activa */}
                      <div 
                        className="absolute top-1/2 left-0 h-1 bg-[#FF4F8B] -translate-y-1/2 z-0 rounded-full transition-all duration-500"
                        style={{ width: `${statusIndex >= 0 ? (statusIndex / (STATUS_STEPS.length - 1)) * 100 : 0}%` }}
                      ></div>

                      {/* Pasos */}
                      {STATUS_STEPS.map((stepName, idx) => {
                        const isCompleted = idx <= statusIndex;
                        const isActive = idx === statusIndex;
                        
                        return (
                          <div key={stepName} className="flex flex-col items-center relative z-10">
                            <div 
                              className={`w-5 h-5 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                                isCompleted 
                                  ? "bg-white border-[#FF4F8B] text-[#FF4F8B] scale-110"
                                  : "bg-gray-50 border-gray-200 text-gray-300"
                              }`}
                            >
                              {isCompleted && (
                                <div className="w-2.5 h-2.5 rounded-full bg-[#FF4F8B]"></div>
                              )}
                            </div>
                            <span 
                              className={`text-[9px] md:text-[10px] mt-2 font-sans font-bold whitespace-nowrap hidden sm:block ${
                                isActive ? "text-[#FF4F8B] font-extrabold" : isCompleted ? "text-gray-600" : "text-gray-400"
                              }`}
                            >
                              {stepName}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    
                    {/* Texto del estado en móviles */}
                    <div className="text-center mt-3 sm:hidden text-xs text-gray-500 font-semibold">
                      Estado actual: <span className="text-[#FF4F8B]">{order.estado}</span>
                    </div>
                  </div>
                )}

                {/* Cancelado Alert */}
                {isCancelled && (
                  <div className="py-4 my-2 px-4 bg-red-50 border border-red-100 rounded-xl text-xs text-red-700 flex items-center gap-2">
                    <FaInfoCircle />
                    <span>Este diseño personalizado fue cancelado. Comunícate por WhatsApp si tienes alguna consulta.</span>
                  </div>
                )}

                {/* Acordeón de Detalle */}
                <div className="pt-4 flex justify-between items-center text-xs">
                  <button 
                    onClick={() => toggleExpand(order.id)}
                    className="flex items-center gap-1.5 text-gray-500 hover:text-[#FF4F8B] cursor-pointer font-semibold"
                  >
                    <span>{isExpanded ? "Ocultar Detalles" : "Ver Detalles Completos"}</span>
                    {isExpanded ? <FaChevronUp /> : <FaChevronDown />}
                  </button>

                  <a 
                    href={`https://wa.me/${order.telefono}`}
                    onClick={(e) => {
                      e.preventDefault();
                      // Crear mensaje de contacto
                      const text = `Hola Flowers Crochet, consulto sobre mi pedido personalizado ID: ${order.id.substring(0, 8)} (${order.tipo_producto}).`;
                      whatsappService.abrirWhatsApp(text);
                    }}
                    className="inline-flex items-center gap-1 text-[#FF8A3D] font-bold hover:underline"
                  >
                    <FaWhatsapp className="text-sm" />
                    <span>Preguntar por WhatsApp</span>
                  </a>
                </div>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="mt-4 pt-4 border-t border-[#FFE7F0]/40 text-xs text-gray-600 space-y-4"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <p className="font-bold text-gray-400 uppercase tracking-wider text-[10px] mb-1">Colores del tejido</p>
                          <p className="bg-gray-50 p-2.5 border border-gray-100 rounded-lg text-gray-700 font-medium">
                            {order.colores || "No especificado"}
                          </p>
                        </div>
                        <div>
                          <p className="font-bold text-gray-400 uppercase tracking-wider text-[10px] mb-1">Extras Adicionales</p>
                          <p className="bg-gray-50 p-2.5 border border-gray-100 rounded-lg text-gray-700 font-medium flex items-center gap-1.5">
                            <FaGift className="text-orange-400 shrink-0" />
                            <span>{order.extras || "Ninguno"}</span>
                          </p>
                        </div>
                      </div>

                      {order.descripcion && (
                        <div>
                          <p className="font-bold text-gray-400 uppercase tracking-wider text-[10px] mb-1">Instrucciones de diseño</p>
                          <p className="bg-gray-50 p-3 border border-gray-100 rounded-lg text-gray-750 font-sans leading-relaxed">
                            {order.descripcion}
                          </p>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-dashed border-[#FFE7F0]/30 pt-4">
                        <div>
                          <p className="font-bold text-gray-400 uppercase tracking-wider text-[10px] mb-1">Fecha de Entrega Deseada</p>
                          <p className="text-gray-700 font-semibold flex items-center gap-1.5">
                            <FaCalendarAlt className="text-gray-400" />
                            <span>{formatDate(order.fecha_entrega)}</span>
                          </p>
                        </div>

                        {order.observaciones_admin && (
                          <div>
                            <p className="font-bold text-red-400 uppercase tracking-wider text-[10px] mb-1 flex items-center gap-1">
                              <FaClock className="text-red-400" />
                              <span>Nota de la Administración</span>
                            </p>
                            <p className="bg-red-50/50 p-3 border border-red-100 text-red-800 rounded-lg font-medium leading-relaxed">
                              {order.observaciones_admin}
                            </p>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
