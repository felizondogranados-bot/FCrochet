import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { orderService } from '../services/orderService';
import { productos } from '../data/productos';
import { formatCurrency } from '../utils/formatCurrency';
import { Button } from '../components/ui/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { motionVariants } from '../styles/theme';
import { FaHistory, FaChevronDown, FaChevronUp, FaCalendarAlt, FaTruck, FaShoppingBag, FaArrowLeft, FaInfoCircle } from 'react-icons/fa';
import toast from 'react-hot-toast';

export default function MisPedidos() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user?.id) return;
      setLoading(true);
      try {
        const data = await orderService.getUserOrders(user.id);
        setOrders(data);
      } catch (err) {
        console.error("Error cargando pedidos del usuario:", err);
        toast.error("No se pudieron cargar tus pedidos.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user]);

  const toggleExpand = (orderId) => {
    setExpandedOrderId(prev => (prev === orderId ? null : orderId));
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success("Código de pedido copiado", {
      style: {
        background: '#FFE7F0',
        color: '#FF4F8B',
        border: '1px solid #F7C6D8',
        fontFamily: 'Poppins, sans-serif',
      }
    });
  };

  // Helper para los colores pastel de los estados de crochet
  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'Pendiente':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'En elaboración':
        return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'Listo para entrega':
        return 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200';
      case 'Entregado':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Cancelado':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 flex flex-col justify-center items-center font-sans">
        <div className="w-12 h-12 border-4 border-[#FFE7F0] border-t-[#FF4F8B] rounded-full animate-spin mb-4"></div>
        <p className="text-gray-400 text-sm">Cargando tus pedidos...</p>
      </div>
    );
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={motionVariants.fadeIn}
      className="max-w-4xl mx-auto px-4 py-12 md:py-20 font-sans"
    >
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 border-b border-[#FFE7F0] pb-6 mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#4A4A4A] mb-2 flex items-center gap-3 justify-center sm:justify-start">
            <FaHistory className="text-2xl text-[#FF4F8B]" />
            <span>Mis Pedidos</span>
          </h1>
          <p className="text-xs text-[#6B6B6B] text-center sm:text-left">
            Consulta el historial y estado de tus compras tejidas a mano.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={() => navigate('/catalogo')}
          className="text-xs py-2.5 px-5 flex items-center gap-2"
        >
          <FaArrowLeft className="text-[10px]" />
          <span>Volver al Catálogo</span>
        </Button>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white border border-[#FFE7F0] rounded-3xl p-10 text-center shadow-xs">
          <div className="w-16 h-16 bg-[#FFE7F0] text-[#FF4F8B] rounded-full flex items-center justify-center text-2xl mx-auto mb-6">
            <FaShoppingBag />
          </div>
          <h3 className="font-serif text-xl font-bold text-[#4A4A4A] mb-2">No tienes pedidos realizados</h3>
          <p className="text-xs text-[#6B6B6B] max-w-sm mx-auto mb-6 leading-relaxed">
            Explora nuestro hermoso catálogo de flores eternas, amigurumis y accesorios tejidos a mano.
          </p>
          <Button variant="primary" onClick={() => navigate('/catalogo')} className="text-xs">
            Ir al Catálogo
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const isExpanded = expandedOrderId === order.id;
            const statusStyle = getStatusBadgeStyle(order.estado);
            const shortId = `#...${order.id.slice(-6).toUpperCase()}`;

            return (
              <div
                key={order.id}
                className="bg-white border border-[#FFE7F0] rounded-2xl shadow-xs overflow-hidden transition-all duration-300 hover:border-[#FF4F8B]/40"
              >
                {/* Header del pedido */}
                <div
                  onClick={() => toggleExpand(order.id)}
                  className="p-5 sm:p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 cursor-pointer select-none"
                >
                  <div className="space-y-1.5 w-full md:w-auto">
                    <div className="flex items-center gap-2">
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          copyToClipboard(order.id);
                        }}
                        className="text-sm font-bold text-[#4A4A4A] hover:text-[#FF4F8B] transition-colors cursor-pointer flex items-center gap-1.5"
                        title="Haz clic para copiar el código de pedido completo"
                      >
                        Pedido: <strong className="text-[#FF4F8B]">{shortId}</strong>
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#6B6B6B]">
                      <span className="flex items-center gap-1">
                        <FaCalendarAlt className="text-[10px]" />
                        <span>Hecho el: {new Date(order.created_at).toLocaleDateString()}</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <FaTruck className="text-[10px]" />
                        <span>Entrega: {order.metodo_entrega}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between md:justify-end w-full md:w-auto gap-4 pt-2 md:pt-0 border-t border-gray-50 md:border-t-0">
                    <div className="text-left md:text-right">
                      <span className="block text-[10px] text-gray-400 font-bold uppercase tracking-wider">Total</span>
                      <span className="text-base font-bold text-[#FF4F8B]">{formatCurrency(order.total)}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusStyle}`}>
                        {order.estado}
                      </span>
                      {isExpanded ? (
                        <FaChevronUp className="text-gray-400 text-xs shrink-0" />
                      ) : (
                        <FaChevronDown className="text-gray-400 text-xs shrink-0" />
                      )}
                    </div>
                  </div>
                </div>

                {/* Detalle expandible */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="border-t border-[#FFE7F0]"
                    >
                      <div className="p-5 sm:p-6 bg-gray-50/40">
                        {/* Estado destacado superior */}
                        <div className="mb-6 bg-white border border-[#FFE7F0] p-4 rounded-xl flex items-center gap-3 shadow-2xs">
                          <div className="w-8 h-8 rounded-full bg-[#FFE7F0] text-[#FF4F8B] flex items-center justify-center text-sm shrink-0">
                            <FaInfoCircle />
                          </div>
                          <div>
                            <p className="text-xs text-gray-400 uppercase tracking-wider font-bold">Estado Actual</p>
                            <p className="text-sm font-semibold text-[#4A4A4A]">El pedido está marcado como: <strong className="text-[#FF4F8B]">{order.estado}</strong></p>
                          </div>
                        </div>

                        {/* Productos */}
                        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Productos Pedidos</h4>
                        <div className="space-y-3 bg-white border border-[#FFE7F0] p-4 rounded-xl shadow-2xs">
                          {order.detalle_pedido?.map((item) => {
                            const pLocal = productos.find(p => p.id === item.producto_id);
                            return (
                              <div key={item.id} className="flex gap-4 items-center justify-between text-xs py-2.5 border-b border-gray-50 last:border-b-0">
                                <div className="flex gap-3 items-center min-w-0">
                                  {pLocal?.imagenPrincipal ? (
                                    <img
                                      src={pLocal.imagenPrincipal}
                                      alt={pLocal.nombre}
                                      className="w-10 h-10 object-cover rounded-lg border border-gray-100 shrink-0"
                                    />
                                  ) : (
                                    <div className="w-10 h-10 bg-gray-100 text-gray-400 rounded-lg flex items-center justify-center shrink-0">
                                      <FaShoppingBag />
                                    </div>
                                  )}
                                  <div className="min-w-0">
                                    <p className="font-semibold text-gray-700 truncate">{pLocal?.nombre || `Producto #${item.producto_id}`}</p>
                                    <p className="text-gray-400 mt-0.5">x{item.cantidad} - {formatCurrency(item.precio_unitario)} c/u</p>
                                    {item.personalizacion && (
                                      <span className="inline-block bg-[#FFE7F0]/50 text-[#FF4F8B] text-[10px] px-2 py-0.5 rounded-full mt-1.5 font-medium">
                                        Personalización: {item.personalizacion}
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <span className="font-bold text-gray-700 shrink-0">{formatCurrency(item.subtotal)}</span>
                              </div>
                            );
                          })}
                        </div>

                        {/* Desglose de totales */}
                        <div className="mt-4 pt-3 flex flex-col items-end gap-1.5 text-xs text-[#6B6B6B] px-2">
                          <div className="flex justify-between w-full max-w-[240px]">
                            <span>Subtotal</span>
                            <span className="font-semibold">{formatCurrency(order.subtotal)}</span>
                          </div>
                          <div className="flex justify-between w-full max-w-[240px]">
                            <span>Envío</span>
                            <span className="font-semibold">{order.envio > 0 ? formatCurrency(order.envio) : "Gratis"}</span>
                          </div>
                          <div className="flex justify-between w-full max-w-[240px] border-t border-gray-100 pt-2 font-bold text-[#4A4A4A]">
                            <span>Total</span>
                            <span className="text-[#FF4F8B] text-sm">{formatCurrency(order.total)}</span>
                          </div>
                        </div>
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
