import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaChartBar,
  FaBoxes,
  FaClipboardList,
  FaUsers,
  FaLock,
  FaCalendarAlt,
  FaEdit,
  FaSave,
  FaUser,
  FaHistory,
  FaMoneyBillWave,
  FaChevronDown,
  FaChevronUp,
  FaCalendarCheck,
  FaShoppingBag,
  FaTrophy,
  FaStar,
  FaPlus,
  FaTrash,
  FaEye,
  FaEyeSlash,
  FaSearch,
  FaFilter,
  FaImage,
  FaSpinner,
  FaWhatsapp,
  FaPalette,
  FaSync,
  FaFileCsv,
  FaCrown,
  FaExclamationTriangle,
  FaTimesCircle,
  FaHeartbeat,
  FaInfoCircle,
  FaTicketAlt,
  FaGift,
  FaPercent
} from 'react-icons/fa';
import { Button } from '../components/ui/Button';
import { motionVariants } from '../styles/theme';
import { useAuth } from '../hooks/useAuth';
import { orderService } from '../services/orderService';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import { couponService } from '../services/couponService';
import { formatCurrency } from '../utils/formatCurrency';
import { getProductImage } from '../utils/storageHelpers';
import { productos as localProductos } from '../data/productos';
import toast from 'react-hot-toast';
import { customOrderService } from '../services/customOrderService';
import { whatsappService } from '../services/whatsappService';
import { supabase } from '../lib/supabase';

export default function Admin() {
  const { user, profile, isAdmin, logout } = useAuth();
  
  // --- ESTADOS DE DATOS ---
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [customOrders, setCustomOrders] = useState([]);
  const [registeredClients, setRegisteredClients] = useState([]);
  const [topProductsRawData, setTopProductsRawData] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [couponsEnabled, setCouponsEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [silentLoading, setSilentLoading] = useState(false);

  // --- ESTADOS DE ACCIÓN Y EDICIÓN ---
  const [editingStates, setEditingStates] = useState({}); // { [orderId]: selectedStatus }
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'orders' | 'products' | 'custom_orders' | 'clients' | 'coupons'

  // --- ESTADOS DE PAGINACIÓN (Módulo 14) ---
  const [currentPageOrders, setCurrentPageOrders] = useState(1);
  const [pageSizeOrders, setPageSizeOrders] = useState(10);

  const [currentPageCustom, setCurrentPageCustom] = useState(1);
  const [pageSizeCustom, setPageSizeCustom] = useState(10);

  const [currentPageProducts, setCurrentPageProducts] = useState(1);
  const [pageSizeProducts, setPageSizeProducts] = useState(10);

  const [currentPageClients, setCurrentPageClients] = useState(1);
  const [pageSizeClients, setPageSizeClients] = useState(10);

  const [currentPageCoupons, setCurrentPageCoupons] = useState(1);
  const [pageSizeCoupons, setPageSizeCoupons] = useState(10);

  // --- ESTADOS DE FILTRADO (Gestión de Pedidos) ---
  const [orderSearchQuery, setOrderSearchQuery] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('Todos');
  const [orderDateStart, setOrderDateStart] = useState('');
  const [orderDateEnd, setOrderDateEnd] = useState('');

  // --- ESTADOS DE FILTRADO (Gestión de Productos) ---
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCatFilter, setSelectedCatFilter] = useState('Todas');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('Todos');
  const [productsLoading, setProductsLoading] = useState(false);

  // --- ESTADOS DE FILTRADO (Pedidos Personalizados) ---
  const [customSearchQuery, setCustomSearchQuery] = useState('');
  const [customStatusFilter, setCustomStatusFilter] = useState('Todos');
  const [customDateFilter, setCustomDateFilter] = useState('');
  const [customOrdersLoading, setCustomOrdersLoading] = useState(false);
  const [selectedCustomOrder, setSelectedCustomOrder] = useState(null);
  const [adminNotesInput, setAdminNotesInput] = useState('');

  // --- ESTADOS DE FILTRADO (Clientes) ---
  const [clientSearchQuery, setClientSearchQuery] = useState('');

  // --- ESTADOS DE FILTRADO Y FORMULARIO DE CUPONES ---
  const [couponSearchQuery, setCouponSearchQuery] = useState('');
  const [couponStatusFilter, setCouponStatusFilter] = useState('Todos');
  const [showCouponModal, setShowCouponModal] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [couponFormValues, setCouponFormValues] = useState({
    codigo: '',
    descripcion: '',
    tipo_descuento: 'porcentaje',
    valor_descuento: '',
    monto_minimo: '0',
    una_vez_por_cliente: false,
    solo_registrados: false,
    fecha_inicio: '',
    fecha_fin: '',
    usos_maximos: '',
    activo: true
  });
  const [couponFormErrors, setCouponFormErrors] = useState({});
  const [savingCoupon, setSavingCoupon] = useState(false);

  // --- FORMULARIO DE PRODUCTOS ---
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formValues, setFormValues] = useState({
    nombre: '',
    descripcion: '',
    precio: '',
    stock: '10',
    categoria_id: '',
    imagen_principal: '',
    destacado: false,
    nuevo: true,
    personalizable: true,
    activo: true
  });
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);

  const adminName = profile ? `${profile.nombre} ${profile.apellido || ''}`.trim() : "Administrador";

  // --- FUNCIÓN RELATIVA DE TIEMPO (Módulo 8) ---
  const formatRelativeTime = (dateInput) => {
    if (!dateInput) return "Hace tiempo";
    const date = new Date(dateInput);
    const now = new Date();
    const diffMs = now - date;
    if (diffMs < 0) return "En un momento";
    
    const diffSec = Math.floor(diffMs / 1000);
    if (diffSec < 60) return "Hace unos momentos";
    
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `Hace ${diffMin} ${diffMin === 1 ? 'minuto' : 'minutos'}`;
    
    const diffHrs = Math.floor(diffMin / 60);
    if (diffHrs < 24) return `Hace ${diffHrs} ${diffHrs === 1 ? 'hora' : 'horas'}`;
    
    const diffDays = Math.floor(diffHrs / 24);
    if (diffDays < 30) return `Hace ${diffDays} ${diffDays === 1 ? 'día' : 'días'}`;
    
    const diffMonths = Math.floor(diffDays / 30);
    return `Hace ${diffMonths} ${diffMonths === 1 ? 'mes' : 'meses'}`;
  };

  // --- CARGA DE DATOS PRINCIPAL (Promise.all & Fallbacks Módulo 13 & 19) ---
  const loadAllData = async () => {
    setLoading(true);
    try {
      const [ordersData, productsData, categoriesData, customOrdersData, profilesData, topProductsData, couponsData] = await Promise.all([
        orderService.getAllOrders().catch((err) => {
          console.error("Error al cargar pedidos:", err);
          return [];
        }),
        productService.getAllProductsAdmin().catch((err) => {
          console.error("Error al cargar productos:", err);
          return [];
        }),
        categoryService.getCategories().catch((err) => {
          console.error("Error al cargar categorías:", err);
          return [];
        }),
        customOrderService.getAllCustomOrders().catch((err) => {
          console.error("Tabla 'pedidos_personalizados' no disponible:", err);
          return [];
        }),
        supabase
          .from('perfiles')
          .select('*')
          .eq('rol', 'cliente')
          .then(res => {
            if (res.error) throw res.error;
            return res.data || [];
          })
          .catch((err) => {
            console.error("No se pudo cargar la tabla 'perfiles':", err);
            return [];
          }),
        supabase
          .from('detalle_pedido')
          .select('producto_id, cantidad, subtotal, pedidos!inner(estado)')
          .neq('pedidos.estado', 'Cancelado')
          .then(res => {
            if (res.error) throw res.error;
            return res.data || [];
          })
          .catch((err) => {
            console.error("No se pudo cargar detalle_pedido para Top Productos (Módulo 19):", err);
            return [];
          }),
        couponService.getCoupons().catch((err) => {
          console.warn("Tabla 'cupones' no disponible o políticas bloqueadas:", err.message);
          setCouponsEnabled(false);
          return [];
        })
      ]);

      setOrders(ordersData);
      setProducts(productsData);
      setCategories(categoriesData);
      setCustomOrders(customOrdersData);
      setRegisteredClients(profilesData);
      setTopProductsRawData(topProductsData);
      setCoupons(couponsData);

      // Inicializar estados de edición locales
      const initialStates = {};
      ordersData.forEach(order => {
        initialStates[order.id] = order.estado;
      });
      setEditingStates(initialStates);

      // Inicializar categoría del formulario
      if (categoriesData.length > 0 && !formValues.categoria_id) {
        setFormValues(prev => ({ ...prev, categoria_id: String(categoriesData[0].id) }));
      }
    } catch (err) {
      console.error("Excepción cargando datos en Admin:", err);
      toast.error("Ocurrió un error al cargar la información del panel.");
    } finally {
      setLoading(false);
    }
  };

  // --- REFRESCO SILENCIOSO EN SEGUNDO PLANO (Módulo 12 & 17) ---
  const silentRefreshData = useCallback(async () => {
    setSilentLoading(true);
    try {
      const [ordersData, productsData, categoriesData, customOrdersData, profilesData, topProductsData, couponsData] = await Promise.all([
        orderService.getAllOrders().catch(() => []),
        productService.getAllProductsAdmin().catch(() => []),
        categoryService.getCategories().catch(() => []),
        customOrderService.getAllCustomOrders().catch(() => []),
        supabase
          .from('perfiles')
          .select('*')
          .eq('rol', 'cliente')
          .then(res => res.data || [])
          .catch(() => []),
        supabase
          .from('detalle_pedido')
          .select('producto_id, cantidad, subtotal, pedidos!inner(estado)')
          .neq('pedidos.estado', 'Cancelado')
          .then(res => res.data || [])
          .catch(() => []),
        couponService.getCoupons().catch(() => [])
      ]);

      setOrders(ordersData);
      setProducts(productsData);
      setCategories(categoriesData);
      setCustomOrders(customOrdersData);
      setRegisteredClients(profilesData);
      setTopProductsRawData(topProductsData);
      setCoupons(couponsData);

      const initialStates = {};
      ordersData.forEach(order => {
        initialStates[order.id] = order.estado;
      });
      setEditingStates(initialStates);
    } catch (err) {
      console.error("Error silencioso al refrescar panel:", err);
    } finally {
      setSilentLoading(false);
    }
  }, []);

  // --- EJECUCIÓN MANUAL DE ACTUALIZACIÓN CON TOAST (Módulo 12) ---
  const handleManualRefresh = useCallback(async () => {
    toast.promise(
      loadAllData(),
      {
        loading: 'Actualizando datos del panel...',
        success: 'Panel actualizado con éxito.',
        error: 'Error al actualizar el panel.',
      },
      {
        style: {
          background: '#FFE7F0',
          color: '#FF4F8B',
          border: '1px solid #F7C6D8',
          fontFamily: 'Poppins, sans-serif',
        }
      }
    );
  }, []);

  // --- DETECTAR VISIBILIDAD DE PESTAÑA PARA REFRESH AUTOMÁTICO (Módulo 17) ---
  useEffect(() => {
    let intervalId = null;

    const startInterval = () => {
      if (intervalId) clearInterval(intervalId);
      intervalId = setInterval(() => {
        if (document.visibilityState === 'visible') {
          console.log("Ejecutando refresco automático silencioso...");
          silentRefreshData();
        }
      }, 300000); // 5 minutos (300000ms)
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        console.log("Pestaña activa detectada. Refrescando datos de inmediato.");
        silentRefreshData();
        startInterval();
      } else {
        console.log("Pestaña inactiva. Refresco automático pausado.");
        if (intervalId) clearInterval(intervalId);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    startInterval();

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (intervalId) clearInterval(intervalId);
    };
  }, [silentRefreshData]);

  // Carga inicial
  useEffect(() => {
    loadAllData();
  }, []);

  // --- RECARGAS INDIVIDUALES ADICIONALES ---
  const fetchAllOrders = async () => {
    try {
      const data = await orderService.getAllOrders();
      setOrders(data || []);
      const initialStates = {};
      (data || []).forEach(order => {
        initialStates[order.id] = order.estado;
      });
      setEditingStates(initialStates);
    } catch (err) {
      console.error("Error recargando pedidos:", err);
    }
  };

  const fetchProductsAdmin = async () => {
    setProductsLoading(true);
    try {
      const data = await productService.getAllProductsAdmin();
      setProducts(data || []);
    } catch (err) {
      console.error("Error recargando catálogo:", err);
    } finally {
      setProductsLoading(false);
    }
  };

  const fetchAllCustomOrders = async () => {
    setCustomOrdersLoading(true);
    try {
      const data = await customOrderService.getAllCustomOrders();
      setCustomOrders(data || []);
    } catch (err) {
      console.error("Error recargando pedidos personalizados:", err);
      setCustomOrders([]);
    } finally {
      setCustomOrdersLoading(false);
    }
  };

  // --- CÁLCULO DE MÉTRICAS USANDO useMemo (Módulo 9, 16, 18, 20) ---
  const dashboardStats = useMemo(() => {
    const totalSales = orders
      .filter(o => o.estado !== 'Cancelado')
      .reduce((sum, o) => sum + o.total, 0);

    const activeCount = products.filter(p => p.activo).length;

    // Calcular Tasa de Recompra (Módulo 20):
    // Clientes con más de un pedido no cancelado en orders.
    const clientOrderCounts = {};
    orders.forEach(o => {
      if (o.estado === 'Cancelado') return;
      const key = o.usuario_id || o.email || o.nombre_cliente || 'Unidentified';
      if (key !== 'Unidentified') {
        clientOrderCounts[key] = (clientOrderCounts[key] || 0) + 1;
      }
    });
    const totalClientsWithOrders = Object.keys(clientOrderCounts).length;
    const recurringClientsCount = Object.values(clientOrderCounts).filter(c => c > 1).length;
    const repurchaseRate = totalClientsWithOrders > 0 
      ? Math.round((recurringClientsCount / totalClientsWithOrders) * 100) 
      : 0;

    return {
      sales: totalSales,
      orders: orders.length,
      customers: registeredClients.length,
      products: activeCount,
      coupons: 0, // Placeholder para futuras promociones
      categories: categories.length,
      recurringCustomers: repurchaseRate
    };
  }, [orders, products, registeredClients, categories]);

  const salesThisMonth = useMemo(() => {
    const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    return orders
      .filter(o => o.estado !== 'Cancelado' && new Date(o.created_at) >= startOfMonth)
      .reduce((sum, o) => sum + o.total, 0);
  }, [orders]);

  const ordersThisMonthCount = useMemo(() => {
    const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    return orders
      .filter(o => o.estado !== 'Cancelado' && new Date(o.created_at) >= startOfMonth).length;
  }, [orders]);

  const ticketPromedioMensual = useMemo(() => {
    return ordersThisMonthCount > 0 ? (salesThisMonth / ordersThisMonthCount) : 0;
  }, [salesThisMonth, ordersThisMonthCount]);

  const ticketPromedioGeneral = useMemo(() => {
    const validOrders = orders.filter(o => o.estado !== 'Cancelado');
    const total = validOrders.reduce((sum, o) => sum + o.total, 0);
    return validOrders.length > 0 ? (total / validOrders.length) : 0;
  }, [orders]);

  const businessHealth = useMemo(() => {
    const total = orders.length;
    if (total === 0) {
      return { 
        label: 'Excelente', 
        rate: 100, 
        color: 'text-emerald-600 bg-emerald-50 border-emerald-100', 
        dot: 'bg-emerald-500' 
      };
    }
    const delivered = orders.filter(o => o.estado === 'Entregado').length;
    const rate = Math.round((delivered / total) * 100);
    if (rate > 80) {
      return { 
        label: 'Excelente', 
        rate, 
        color: 'text-emerald-600 bg-emerald-50 border-emerald-100', 
        dot: 'bg-emerald-500' 
      };
    } else if (rate >= 50) {
      return { 
        label: 'Atención', 
        rate, 
        color: 'text-amber-600 bg-amber-50 border-amber-100', 
        dot: 'bg-amber-500' 
      };
    } else {
      return { 
        label: 'Revisar', 
        rate, 
        color: 'text-rose-600 bg-rose-50 border-rose-100', 
        dot: 'bg-rose-500' 
      };
    }
  }, [orders]);

  const pendingOrdersCount = useMemo(() => orders.filter(o => o.estado === 'Pendiente').length, [orders]);
  const deliveredOrdersCount = useMemo(() => orders.filter(o => o.estado === 'Entregado').length, [orders]);

  // --- TOP 5 PRODUCTOS MÁS VENDIDOS (useMemo) ---
  const topProducts = useMemo(() => {
    const productStats = {};
    topProductsRawData.forEach(d => {
      const prodId = d.producto_id;
      const qty = d.cantidad || 0;
      const subtotal = d.subtotal || 0;

      if (!productStats[prodId]) {
        const dbP = products.find(p => p.id === prodId);
        const locP = localProductos.find(p => p.id === prodId);
        productStats[prodId] = {
          name: dbP?.nombre || locP?.nombre || `Producto #${prodId}`,
          qty: 0,
          revenue: 0
        };
      }
      productStats[prodId].qty += qty;
      productStats[prodId].revenue += subtotal;
    });

    return Object.values(productStats)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);
  }, [topProductsRawData, products]);

  // --- PRODUCTO MÁS RENTABLE (useMemo Módulo 20) ---
  const mostProfitableProduct = useMemo(() => {
    const stats = {};
    topProductsRawData.forEach(d => {
      const prodId = d.producto_id;
      const qty = d.cantidad || 0;
      const subtotal = d.subtotal || 0;
      if (!stats[prodId]) {
        stats[prodId] = { qty: 0, revenue: 0 };
      }
      stats[prodId].qty += qty;
      stats[prodId].revenue += subtotal;
    });

    let maxRevenue = 0;
    let bestId = null;
    Object.entries(stats).forEach(([id, item]) => {
      if (item.revenue > maxRevenue) {
        maxRevenue = item.revenue;
        bestId = Number(id);
      }
    });

    if (bestId === null) return null;
    const dbP = products.find(p => p.id === bestId);
    const locP = localProductos.find(p => p.id === bestId);
    return {
      nombre: dbP?.nombre || locP?.nombre || `Producto #${bestId}`,
      cantidad: stats[bestId].qty,
      ingresos: stats[bestId].revenue
    };
  }, [topProductsRawData, products]);

  // --- CATEGORÍA MÁS VENDIDA (useMemo Módulo 20) ---
  const categorySales = useMemo(() => {
    const salesByCat = {};
    
    // Inicializar categorías existentes
    categories.forEach(c => {
      salesByCat[c.nombre] = 0;
    });

    topProductsRawData.forEach(d => {
      const prodId = d.producto_id;
      const revenue = d.subtotal || 0;
      const dbP = products.find(p => p.id === prodId);
      const catName = dbP?.categoria || 'Sin categoría';
      salesByCat[catName] = (salesByCat[catName] || 0) + revenue;
    });

    const list = Object.entries(salesByCat).map(([categoria, total]) => ({
      categoria,
      total
    })).sort((a, b) => b.total - a.total);

    const leader = list.length > 0 && list[0].total > 0 ? list[0].categoria : 'Ninguna';

    return { list, leader };
  }, [topProductsRawData, products, categories]);

  // --- CLIENTES NUEVOS DEL MES (useMemo Módulo 20) ---
  const newClientsThisMonth = useMemo(() => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    return registeredClients.filter(c => {
      if (!c.created_at) return false;
      const cDate = new Date(c.created_at);
      return cDate.getFullYear() === currentYear && cDate.getMonth() === currentMonth;
    }).length;
  }, [registeredClients]);

  // --- TOP 5 CLIENTES (useMemo Módulo 3) ---
  const topClients = useMemo(() => {
    const clientStats = {};
    orders.forEach(o => {
      if (o.estado === 'Cancelado') return;

      const profile = o.usuario_id ? registeredClients.find(c => c.id === o.usuario_id) : null;
      const name = profile && profile.nombre
        ? `${profile.nombre} ${profile.apellido || ''}`.trim()
        : (o.nombre_cliente || 'Cliente no identificado');

      const key = profile ? profile.id : (o.email || o.nombre_cliente || 'Unidentified');

      if (!clientStats[key]) {
        clientStats[key] = {
          name,
          count: 0,
          totalSpent: 0
        };
      }
      clientStats[key].count += 1;
      clientStats[key].totalSpent += o.total;
    });

    return Object.values(clientStats)
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, 5);
  }, [orders, registeredClients]);

  // --- TIMELINE DE ACTIVIDADES (useMemo Módulo 8 & 17) ---
  const timelineActivities = useMemo(() => {
    const activities = [];

    orders.forEach(o => {
      activities.push({
        id: `order_created_${o.id}`,
        type: 'order_created',
        title: 'Nuevo pedido recibido',
        message: `Pedido por ${formatCurrency(o.total)} de ${o.nombre_cliente || o.email || 'Cliente no identificado'}`,
        date: new Date(o.created_at),
        color: 'bg-blue-50 text-blue-500 border-blue-100'
      });

      if (o.estado === 'Entregado') {
        activities.push({
          id: `order_deliv_${o.id}`,
          type: 'order_delivered',
          title: 'Pedido entregado',
          message: `Pedido entregado con éxito a ${o.nombre_cliente || o.email || 'Cliente no identificado'}`,
          date: new Date(o.updated_at || o.created_at),
          color: 'bg-emerald-50 text-emerald-500 border-emerald-100'
        });
      }
    });

    customOrders.forEach(co => {
      activities.push({
        id: `custom_created_${co.id}`,
        type: 'custom_order_created',
        title: 'Pedido personalizado creado',
        message: `Diseño de ${co.tipo_producto} solicitado por ${co.nombre_cliente || co.email || 'Cliente no identificado'}`,
        date: new Date(co.created_at),
        color: 'bg-pink-50 text-[#FF4F8B] border-pink-100'
      });
    });

    products.forEach(p => {
      activities.push({
        id: `product_created_${p.id}`,
        type: 'product_created',
        title: 'Producto agregado',
        message: `Producto "${p.nombre}" añadido al catálogo público`,
        date: p.createdAt ? new Date(p.createdAt) : new Date(),
        color: 'bg-purple-50 text-purple-500 border-purple-100'
      });
      
      // Simulación de producto modificado si stock <= 3 para simular una alerta
      if (Number(p.stock) <= 3) {
        activities.push({
          id: `product_alert_${p.id}`,
          type: 'product_updated',
          title: 'Producto actualizado',
          message: `Stock de "${p.nombre}" ajustado a ${p.stock} unidades`,
          date: p.createdAt ? new Date(new Date(p.createdAt).getTime() + 60 * 60 * 1000) : new Date(),
          color: 'bg-amber-50 text-amber-500 border-amber-100'
        });
      }
    });

    return activities
      .sort((a, b) => b.date - a.date)
      .slice(0, 20); // Límite estricto de 20 eventos (Módulo 8)
  }, [orders, customOrders, products]);

  // --- ALERTAS DE STOCK (useMemo Módulo 7) ---
  const lowStockProducts = useMemo(() => {
    return products.filter(p => Number(p.stock) > 0 && Number(p.stock) <= 3);
  }, [products]);

  const exhaustedProducts = useMemo(() => {
    return products.filter(p => Number(p.stock) === 0);
  }, [products]);

  // --- FILTRADO DE COLECCIONES (Pedidos, Productos, Personalizados, Clientes) ---
  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const clientName = o.nombre_cliente || o.email || '';
      const matchesSearch = clientName.toLowerCase().includes(orderSearchQuery.toLowerCase()) ||
                            o.id.toLowerCase().includes(orderSearchQuery.toLowerCase());
      const matchesStatus = orderStatusFilter === 'Todos' || o.estado === orderStatusFilter;
      
      let matchesDate = true;
      if (orderDateStart) {
        matchesDate = matchesDate && new Date(o.created_at) >= new Date(orderDateStart + "T00:00:00");
      }
      if (orderDateEnd) {
        matchesDate = matchesDate && new Date(o.created_at) <= new Date(orderDateEnd + "T23:59:59");
      }
      
      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [orders, orderSearchQuery, orderStatusFilter, orderDateStart, orderDateEnd]);

  const filteredProducts = useMemo(() => {
    return products.filter(prod => {
      const matchesSearch = prod.nombre.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            prod.descripcion.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCat = selectedCatFilter === 'Todas' || prod.categoria === selectedCatFilter;
      const matchesStatus = selectedStatusFilter === 'Todos' || 
                            (selectedStatusFilter === 'Activo' && prod.activo) || 
                            (selectedStatusFilter === 'Oculto' && !prod.activo);
      return matchesSearch && matchesCat && matchesStatus;
    });
  }, [products, searchQuery, selectedCatFilter, selectedStatusFilter]);

  const filteredCustomOrders = useMemo(() => {
    return customOrders.filter(co => {
      const clientName = co.nombre_cliente || co.email || '';
      const matchesClient = clientName.toLowerCase().includes(customSearchQuery.toLowerCase()) || 
                            co.id.toLowerCase().includes(customSearchQuery.toLowerCase());
      const matchesStatus = customStatusFilter === 'Todos' || co.estado === customStatusFilter;
      const matchesDate = !customDateFilter || co.fecha_entrega === customDateFilter;
      return matchesClient && matchesStatus && matchesDate;
    });
  }, [customOrders, customSearchQuery, customStatusFilter, customDateFilter]);

  const filteredClients = useMemo(() => {
    return registeredClients.filter(c => {
      const name = `${c.nombre || ''} ${c.apellido || ''}`.toLowerCase();
      const email = (c.email || '').toLowerCase();
      const phone = (c.telefono || '').toLowerCase();
      const search = clientSearchQuery.toLowerCase();
      return name.includes(search) || email.includes(search) || phone.includes(search);
    });
  }, [registeredClients, clientSearchQuery]);

  // --- DIVISIONES DE PAGINACIÓN (Módulo 14) ---
  const paginatedOrders = useMemo(() => {
    const startIndex = (currentPageOrders - 1) * pageSizeOrders;
    return filteredOrders.slice(startIndex, startIndex + pageSizeOrders);
  }, [filteredOrders, currentPageOrders, pageSizeOrders]);

  const paginatedCustomOrders = useMemo(() => {
    const startIndex = (currentPageCustom - 1) * pageSizeCustom;
    return filteredCustomOrders.slice(startIndex, startIndex + pageSizeCustom);
  }, [filteredCustomOrders, currentPageCustom, pageSizeCustom]);

  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPageProducts - 1) * pageSizeProducts;
    return filteredProducts.slice(startIndex, startIndex + pageSizeProducts);
  }, [filteredProducts, currentPageProducts, pageSizeProducts]);

  const paginatedClients = useMemo(() => {
    const startIndex = (currentPageClients - 1) * pageSizeClients;
    return filteredClients.slice(startIndex, startIndex + pageSizeClients);
  }, [filteredClients, currentPageClients, pageSizeClients]);

  // --- EXPORTACIÓN DE CSV FILTRADO (Módulo 10 & 15 - useCallback) ---
  const exportToCSV = useCallback((data, filename) => {
    if (!data || data.length === 0) {
      toast.error("No hay registros filtrados para exportar.");
      return;
    }

    const csvContent = [];
    // Cabeceras
    csvContent.push(["Cliente", "Fecha", "Estado", "Total/Cotizacion"].join(","));

    data.forEach(item => {
      const client = `"${(item.nombre_cliente || item.email || 'Cliente no identificado').replace(/"/g, '""')}"`;
      const date = item.created_at ? new Date(item.created_at).toLocaleDateString() : 'N/A';
      const status = `"${(item.estado || '').replace(/"/g, '""')}"`;
      const total = item.total !== undefined ? item.total : (item.precio_estimado || 0);
      csvContent.push([client, date, status, total].join(","));
    });

    // Añadir BOM de UTF-8 para compatibilidad Excel
    const csvString = "\ufeff" + csvContent.join("\n");
    const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("CSV exportado exitosamente.");
  }, []);

  // --- RENDERIZADO DE CONTROLES DE PAGINACIÓN ---
  const renderPaginationControls = (currentPage, totalItems, pageSize, setPageSize, setCurrentPage) => {
    const totalPages = Math.ceil(totalItems / pageSize) || 1;
    
    return (
      <div className="px-6 py-4 border-t border-[#FFE7F0]/40 flex flex-col sm:flex-row justify-between items-center gap-4 bg-gray-50/20 text-xs font-semibold text-gray-500">
        <div className="flex items-center gap-2">
          <span>Mostrar</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="border border-gray-200 rounded-lg p-1.5 bg-white focus:outline-none focus:border-[#FF4F8B] cursor-pointer"
          >
            <option value={10}>10 registros</option>
            <option value={20}>20 registros</option>
            <option value={50}>50 registros</option>
          </select>
          <span>de {totalItems} registros</span>
        </div>
        
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="px-3 py-1.5 border border-gray-200 rounded-lg bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            Anterior
          </button>
          <span className="text-gray-400">Página {currentPage} de {totalPages}</span>
          <button
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="px-3 py-1.5 border border-gray-200 rounded-lg bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            Siguiente
          </button>
        </div>
      </div>
    );
  };

  // --- ACCIONES DE PEDIDO ---
  const handleUpdateOrder = async (orderId) => {
    const newStatus = editingStates[orderId];
    setUpdatingOrderId(orderId);
    try {
      const response = await orderService.updateOrderStatus(orderId, newStatus);
      if (response.success) {
        toast.success("Estado de pedido actualizado con éxito", {
          style: {
            background: '#FFE7F0',
            color: '#FF4F8B',
            border: '1px solid #F7C6D8',
            fontFamily: 'Poppins, sans-serif',
          }
        });
        await fetchAllOrders();
      } else {
        toast.error(`Error: ${response.error}`);
      }
    } catch (err) {
      console.error("Excepción actualizando pedido:", err);
      toast.error("Ocurrió un error inesperado al actualizar el pedido.");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // --- ACCIONES DE PRODUCTO ---
  const handleOpenCreateModal = () => {
    setFormValues({
      nombre: '',
      descripcion: '',
      precio: '',
      stock: '10',
      categoria_id: categories.length > 0 ? String(categories[0].id) : '',
      imagen_principal: '',
      destacado: false,
      nuevo: true,
      personalizable: true,
      activo: true
    });
    setFormErrors({});
    setEditingProduct(null);
    setShowFormModal(true);
  };

  const handleOpenEditModal = (product) => {
    setFormValues({
      nombre: product.nombre,
      descripcion: product.descripcion,
      precio: String(product.precio),
      stock: String(product.stock),
      categoria_id: String(product.categoriaId),
      imagen_principal: product.imagenPrincipal || '',
      destacado: !!product.destacado,
      nuevo: !!product.nuevo,
      personalizable: !!product.personalizable,
      activo: !!product.activo
    });
    setFormErrors({});
    setEditingProduct(product);
    setShowFormModal(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const data = await productService.uploadProductImage(file);
      setFormValues(prev => ({ ...prev, imagen_principal: data.path }));
      toast.success("Imagen cargada y validada con éxito.");
    } catch (err) {
      console.error("Error subiendo imagen:", err);
      toast.error(err.message || "Error al subir la imagen.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();

    const errors = {};
    if (!formValues.nombre.trim()) errors.nombre = "El nombre es obligatorio.";
    if (!formValues.precio || isNaN(Number(formValues.precio)) || Number(formValues.precio) <= 0) {
      errors.precio = "El precio debe ser un número mayor a 0.";
    }
    if (!formValues.categoria_id) errors.categoria_id = "La categoría es obligatoria.";
    if (!formValues.imagen_principal) errors.imagen_principal = "La imagen principal es obligatoria.";

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      toast.error("Por favor, completa correctamente los campos obligatorios.");
      return;
    }

    setSaving(true);
    try {
      if (editingProduct) {
        await productService.updateProduct(editingProduct.id, formValues);
        toast.success("Producto modificado correctamente.");
      } else {
        await productService.createProduct(formValues);
        toast.success("Producto agregado correctamente.");
      }
      setShowFormModal(false);
      fetchProductsAdmin();
    } catch (err) {
      console.error("Error al guardar producto:", err);
      toast.error(err.message || "Falla de red o error al guardar. Inténtalo de nuevo.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (product) => {
    const newStatus = !product.activo;
    try {
      await productService.toggleProductStatus(product.id, newStatus);
      toast.success(newStatus ? "Producto visible en catálogo." : "Producto ocultado del catálogo.");
      fetchProductsAdmin();
    } catch (err) {
      console.error("Error al cambiar visibilidad:", err);
      toast.error("Ocurrió un error al cambiar la visibilidad.");
    }
  };

  const handleDeleteLogical = async (productId) => {
    try {
      await productService.deleteProduct(productId);
      toast.success("El producto ha sido ocultado lógicamente.");
      setShowDeleteConfirm(null);
      fetchProductsAdmin();
    } catch (err) {
      console.error("Error al eliminar lógicamente:", err);
      toast.error("Ocurrió un error al eliminar el producto.");
    }
  };

  // --- ACCIONES DE PEDIDO PERSONALIZADO ---
  const handleUpdateCustomStatus = async (orderId, newStatus) => {
    const order = customOrders.find(co => co.id === orderId);
    const notes = order ? order.observaciones_admin : "";
    try {
      await customOrderService.updateCustomOrderStatus(orderId, newStatus, notes);
      toast.success("Estado actualizado con éxito.");
      await fetchAllCustomOrders();
    } catch (err) {
      console.error("Error al actualizar estado del pedido personalizado:", err);
      toast.error("No fue posible actualizar el estado del pedido.");
    }
  };

  const handleSaveAdminNotes = async () => {
    if (!selectedCustomOrder) return;
    try {
      await customOrderService.updateCustomOrderStatus(
        selectedCustomOrder.id, 
        selectedCustomOrder.estado, 
        adminNotesInput
      );
      toast.success("Observaciones actualizadas con éxito.");
      setSelectedCustomOrder(prev => ({ ...prev, observaciones_admin: adminNotesInput }));
      await fetchAllCustomOrders();
    } catch (err) {
      console.error("Error al actualizar observaciones administrativas:", err);
      toast.error("No fue posible guardar las observaciones.");
    }
  };

  const handleOpenDetailModal = (order) => {
    setSelectedCustomOrder(order);
    setAdminNotesInput(order.observaciones_admin || '');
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

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'Pendiente':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'En elaboración':
      case 'En Producción':
        return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'Listo para entrega':
      case 'Listo':
        return 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200';
      case 'Entregado':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Cancelado':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  // --- CÁLCULO DE MÉTRICAS DE CUPONES (useMemo) ---
  const couponStats = useMemo(() => {
    if (!couponsEnabled || coupons.length === 0) {
      return {
        activos: 0,
        utilizados: 0,
        masUtilizado: "Ninguno",
        descuentoTotal: 0
      };
    }
    const today = new Date().toISOString().split('T')[0];
    const activos = coupons.filter(c => c.activo && !c.eliminado && today >= c.fecha_inicio && today <= c.fecha_fin).length;
    const utilizados = coupons.reduce((sum, c) => sum + (c.usos_actuales || 0), 0);
    
    const sortedByUses = [...coupons]
      .filter(c => (c.usos_actuales || 0) > 0)
      .sort((a, b) => b.usos_actuales - a.usos_actuales);
    const masUtilizado = sortedByUses.length > 0 
      ? `${sortedByUses[0].codigo} (${sortedByUses[0].usos_actuales})` 
      : "Ninguno";

    const descuentoTotal = orders.reduce((sum, o) => sum + (Number(o.descuento) || 0), 0);

    return {
      activos,
      utilizados,
      masUtilizado,
      descuentoTotal
    };
  }, [coupons, couponsEnabled, orders]);

  // --- FILTRADO DE CUPONES ---
  const filteredCoupons = useMemo(() => {
    return coupons.filter(c => {
      const matchesSearch = c.codigo.toLowerCase().includes(couponSearchQuery.toLowerCase()) ||
                            (c.descripcion || '').toLowerCase().includes(couponSearchQuery.toLowerCase());
      
      const today = new Date().toISOString().split('T')[0];
      let matchesStatus = true;
      if (couponStatusFilter === 'Activos') {
        matchesStatus = c.activo && today >= c.fecha_inicio && today <= c.fecha_fin;
      } else if (couponStatusFilter === 'Inactivos') {
        matchesStatus = !c.activo;
      } else if (couponStatusFilter === 'Vencidos') {
        matchesStatus = today > c.fecha_fin;
      }

      return matchesSearch && matchesStatus;
    });
  }, [coupons, couponSearchQuery, couponStatusFilter]);

  const paginatedCoupons = useMemo(() => {
    const startIndex = (currentPageCoupons - 1) * pageSizeCoupons;
    return filteredCoupons.slice(startIndex, startIndex + pageSizeCoupons);
  }, [filteredCoupons, currentPageCoupons, pageSizeCoupons]);

  // --- ACCIONES DE CUPONES ---
  const fetchCouponsAdmin = async () => {
    try {
      const data = await couponService.getCoupons();
      setCoupons(data || []);
      setCouponsEnabled(true);
    } catch (err) {
      console.error("Error recargando cupones:", err);
    }
  };

  const handleOpenCreateCouponModal = () => {
    const today = new Date().toISOString().split('T')[0];
    const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    setCouponFormValues({
      codigo: '',
      descripcion: '',
      tipo_descuento: 'porcentaje',
      valor_descuento: '',
      monto_minimo: '0',
      una_vez_por_cliente: false,
      solo_registrados: false,
      fecha_inicio: today,
      fecha_fin: nextMonth,
      usos_maximos: '',
      activo: true
    });
    setCouponFormErrors({});
    setEditingCoupon(null);
    setShowCouponModal(true);
  };

  const handleOpenEditCouponModal = (coupon) => {
    setCouponFormValues({
      codigo: coupon.codigo,
      descripcion: coupon.descripcion || '',
      tipo_descuento: coupon.tipo_descuento,
      valor_descuento: String(coupon.valor_descuento),
      monto_minimo: String(coupon.monto_minimo || 0),
      una_vez_por_cliente: !!coupon.una_vez_por_cliente,
      solo_registrados: !!coupon.solo_registrados,
      fecha_inicio: coupon.fecha_inicio,
      fecha_fin: coupon.fecha_fin,
      usos_maximos: coupon.usos_maximos ? String(coupon.usos_maximos) : '',
      activo: !!coupon.activo
    });
    setCouponFormErrors({});
    setEditingCoupon(coupon);
    setShowCouponModal(true);
  };

  const handleSaveCoupon = async (e) => {
    e.preventDefault();
    
    const errors = {};
    if (!couponFormValues.codigo.trim()) errors.codigo = "El código es obligatorio.";
    if (!couponFormValues.tipo_descuento) errors.tipo_descuento = "El tipo de descuento es obligatorio.";
    if (!couponFormValues.valor_descuento || isNaN(Number(couponFormValues.valor_descuento)) || Number(couponFormValues.valor_descuento) <= 0) {
      errors.valor_descuento = "El valor del descuento debe ser mayor a 0.";
    }
    if (couponFormValues.tipo_descuento === 'porcentaje' && Number(couponFormValues.valor_descuento) > 100) {
      errors.valor_descuento = "El porcentaje de descuento no puede ser mayor a 100%.";
    }
    if (!couponFormValues.fecha_inicio) errors.fecha_inicio = "La fecha de inicio es obligatoria.";
    if (!couponFormValues.fecha_fin) errors.fecha_fin = "La fecha de fin es obligatoria.";
    if (couponFormValues.fecha_inicio && couponFormValues.fecha_fin && couponFormValues.fecha_inicio > couponFormValues.fecha_fin) {
      errors.fecha_fin = "La fecha de fin no puede ser anterior a la de inicio.";
    }

    if (Object.keys(errors).length > 0) {
      setCouponFormErrors(errors);
      toast.error("Por favor, completa correctamente los campos obligatorios.");
      return;
    }

    setSavingCoupon(true);
    try {
      if (editingCoupon) {
        await couponService.updateCoupon(editingCoupon.id, couponFormValues);
        toast.success("Cupón modificado correctamente.");
      } else {
        await couponService.createCoupon(couponFormValues);
        toast.success("Cupón creado correctamente.");
      }
      setShowCouponModal(false);
      await fetchCouponsAdmin();
    } catch (err) {
      console.error("Error al guardar cupón:", err);
      toast.error(err.message || "Falla de red o error al guardar. Inténtalo de nuevo.");
    } finally {
      setSavingCoupon(false);
    }
  };

  const handleToggleCouponStatus = async (coupon) => {
    const newStatus = !coupon.activo;
    try {
      await couponService.toggleCouponStatus(coupon.id, newStatus);
      toast.success(newStatus ? "Cupón activado con éxito." : "Cupón desactivado con éxito.");
      await fetchCouponsAdmin();
    } catch (err) {
      console.error("Error al cambiar estado del cupón:", err);
      toast.error("Ocurrió un error al cambiar el estado del cupón.");
    }
  };

  const handleDeleteCouponLogical = async (couponId) => {
    try {
      await couponService.deleteCoupon(couponId);
      toast.success("El cupón ha sido eliminado.");
      await fetchCouponsAdmin();
    } catch (err) {
      console.error("Error al eliminar cupón:", err);
      toast.error("Ocurrió un error al eliminar el cupón.");
    }
  };

  // --- SEGURIDAD: VERIFICACIÓN ROL ADMINISTRADOR (Módulo de Seguridad) ---
  if (!profile || (profile.rol !== 'administrador' && user?.email !== 'flowerscrochet@gmail.com')) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center font-sans">
        <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center text-xl mx-auto mb-4 border border-rose-100">
          <FaLock />
        </div>
        <h2 className="text-2xl font-serif font-bold text-gray-800 mb-2">Acceso Denegado</h2>
        <p className="text-sm text-gray-600 mb-6">No tienes privilegios de administrador para visualizar esta sección.</p>
        <Button variant="primary" onClick={logout} className="py-2.5 px-6">
          Cerrar Sesión
        </Button>
      </div>
    );
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={motionVariants.fadeIn}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 font-sans"
    >
      {/* Cabecera del Panel */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 border-b border-[#FFE7F0] pb-8 mb-8">
        <div className="text-center md:text-left">
          <h1 className="text-3xl md:text-4xl text-[#4A4A4A] font-serif font-bold mb-2">
            Panel de Control
          </h1>
          <p className="text-sm text-[#6B6B6B]">
            Bienvenido, <strong className="text-[#FF4F8B]">{adminName}</strong>. Centro ejecutivo y de gestión operativa.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 items-center justify-center">
          {silentLoading && (
            <span className="text-xs text-[#FF4F8B] font-semibold flex items-center gap-1.5 animate-pulse bg-[#FFE7F0] px-3 py-1.5 rounded-full">
              <FaSpinner className="animate-spin text-sm" />
              <span>Sincronizando...</span>
            </span>
          )}
          <button
            onClick={handleManualRefresh}
            className="flex items-center gap-1.5 border border-gray-200 hover:border-[#FF4F8B] text-gray-600 hover:text-[#FF4F8B] bg-white py-2.5 px-4 rounded-xl text-xs font-semibold cursor-pointer transition-all shadow-3xs"
            title="Refrescar Dashboard de Supabase"
          >
            <FaSync className={silentLoading ? 'animate-spin' : ''} />
            <span>Actualizar Dashboard</span>
          </button>
          <Button variant="outline" className="text-xs cursor-pointer py-2.5 px-5" onClick={logout}>
            Cerrar Sesión
          </Button>
        </div>
      </div>

      {/* Navegación por Pestañas */}
      <div className="flex border-b border-[#FFE7F0] mb-8 gap-2.5 overflow-x-auto whitespace-nowrap scrollbar-none">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`py-3 px-6 font-sans font-semibold text-sm cursor-pointer border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'dashboard'
              ? 'border-[#FF4F8B] text-[#FF4F8B]'
              : 'border-transparent text-gray-500 hover:text-[#FF4F8B]'
          }`}
        >
          <FaChartBar className="text-xs" />
          <span>Dashboard</span>
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`py-3 px-6 font-sans font-semibold text-sm cursor-pointer border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'orders'
              ? 'border-[#FF4F8B] text-[#FF4F8B]'
              : 'border-transparent text-gray-500 hover:text-[#FF4F8B]'
          }`}
        >
          <FaClipboardList className="text-xs" />
          <span>Gestión de Pedidos</span>
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={`py-3 px-6 font-sans font-semibold text-sm cursor-pointer border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'products'
              ? 'border-[#FF4F8B] text-[#FF4F8B]'
              : 'border-transparent text-gray-500 hover:text-[#FF4F8B]'
          }`}
        >
          <FaBoxes className="text-xs" />
          <span>Gestión de Productos</span>
        </button>
        <button
          onClick={() => setActiveTab('custom_orders')}
          className={`py-3 px-6 font-sans font-semibold text-sm cursor-pointer border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'custom_orders'
              ? 'border-[#FF4F8B] text-[#FF4F8B]'
              : 'border-transparent text-gray-500 hover:text-[#FF4F8B]'
          }`}
        >
          <FaPalette className="text-xs" />
          <span>Pedidos Personalizados</span>
        </button>
        <button
          onClick={() => setActiveTab('clients')}
          className={`py-3 px-6 font-sans font-semibold text-sm cursor-pointer border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'clients'
              ? 'border-[#FF4F8B] text-[#FF4F8B]'
              : 'border-transparent text-gray-500 hover:text-[#FF4F8B]'
          }`}
        >
          <FaUsers className="text-xs" />
          <span>Clientes Registrados</span>
        </button>
        <button
          onClick={() => setActiveTab('coupons')}
          className={`py-3 px-6 font-sans font-semibold text-sm cursor-pointer border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'coupons'
              ? 'border-[#FF4F8B] text-[#FF4F8B]'
              : 'border-transparent text-gray-500 hover:text-[#FF4F8B]'
          }`}
        >
          <FaTicketAlt className="text-xs" />
          <span>Cupones y Descuentos</span>
        </button>
      </div>

      {/* --- PESTAÑA 1: DASHBOARD EJECUTIVO (Módulo 1) --- */}
      {activeTab === 'dashboard' && (
        <div className="space-y-8 animate-fade-in">
          {loading ? (
            <div className="p-20 text-center text-gray-400 text-sm font-sans">
              <div className="w-12 h-12 border-4 border-[#FFE7F0] border-t-[#FF4F8B] rounded-full animate-spin mx-auto mb-4"></div>
              Cargando centro de control de Flowers Crochet...
            </div>
          ) : (
            <>
              {/* Grid de 9 KPI Cards (Responsivo 1 col en móvil, 2 en tablet, 4 en desktop) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* 1. Ventas Totales */}
                <div className="bg-white p-5 rounded-2xl shadow-3xs flex items-center gap-4 border border-[#FFE7F0]/60 hover:shadow-xs hover:-translate-y-0.5 transition-all duration-300">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center text-lg shrink-0 bg-blue-50 text-blue-600 border border-blue-100">
                    <FaMoneyBillWave />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider truncate">Ventas Totales</p>
                    <p className="text-lg font-bold text-[#4A4A4A] mt-0.5 truncate">{formatCurrency(dashboardStats.sales)}</p>
                  </div>
                </div>

                {/* 2. Ventas del Mes */}
                <div className="bg-white p-5 rounded-2xl shadow-3xs flex items-center gap-4 border border-[#FFE7F0]/60 hover:shadow-xs hover:-translate-y-0.5 transition-all duration-300">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center text-lg shrink-0 bg-emerald-50 text-emerald-600 border border-emerald-100">
                    <FaCalendarCheck />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider truncate">Ventas del Mes</p>
                    <p className="text-lg font-bold text-[#4A4A4A] mt-0.5 truncate">{formatCurrency(salesThisMonth)}</p>
                  </div>
                </div>

                {/* 3. Pedidos Totales */}
                <div className="bg-white p-5 rounded-2xl shadow-3xs flex items-center gap-4 border border-[#FFE7F0]/60 hover:shadow-xs hover:-translate-y-0.5 transition-all duration-300">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center text-lg shrink-0 bg-indigo-50 text-indigo-600 border border-indigo-100">
                    <FaClipboardList />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider truncate">Pedidos Totales</p>
                    <p className="text-lg font-bold text-[#4A4A4A] mt-0.5 truncate">{dashboardStats.orders}</p>
                  </div>
                </div>

                {/* 4. Pedidos Pendientes */}
                <div className="bg-white p-5 rounded-2xl shadow-3xs flex items-center gap-4 border border-[#FFE7F0]/60 hover:shadow-xs hover:-translate-y-0.5 transition-all duration-300">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-lg shrink-0 ${pendingOrdersCount > 0 ? 'bg-amber-50 text-amber-600 border border-amber-100' : 'bg-gray-50 text-gray-500'}`}>
                    <FaHistory />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider truncate">Pedidos Pendientes</p>
                    <p className="text-lg font-bold text-[#4A4A4A] mt-0.5 truncate flex items-center gap-1.5">
                      <span>{pendingOrdersCount}</span>
                      {pendingOrdersCount > 0 && <span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" title="Atención requerida" />}
                    </p>
                  </div>
                </div>

                {/* 5. Pedidos Entregados */}
                <div className="bg-white p-5 rounded-2xl shadow-3xs flex items-center gap-4 border border-[#FFE7F0]/60 hover:shadow-xs hover:-translate-y-0.5 transition-all duration-300">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center text-lg shrink-0 bg-green-50 text-green-600 border border-green-100">
                    <FaStar />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider truncate">Pedidos Entregados</p>
                    <p className="text-lg font-bold text-[#4A4A4A] mt-0.5 truncate">{deliveredOrdersCount}</p>
                  </div>
                </div>

                {/* 6. Pedidos Personalizados */}
                <div className="bg-white p-5 rounded-2xl shadow-3xs flex items-center gap-4 border border-[#FFE7F0]/60 hover:shadow-xs hover:-translate-y-0.5 transition-all duration-300">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center text-lg shrink-0 bg-pink-50 text-[#FF4F8B] border border-pink-100">
                    <FaPalette />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider truncate">Pedidos Personalizados</p>
                    <p className="text-lg font-bold text-[#4A4A4A] mt-0.5 truncate">{customOrders.length}</p>
                  </div>
                </div>

                {/* 7. Clientes Registrados */}
                <div className="bg-white p-5 rounded-2xl shadow-3xs flex items-center gap-4 border border-[#FFE7F0]/60 hover:shadow-xs hover:-translate-y-0.5 transition-all duration-300">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center text-lg shrink-0 bg-purple-50 text-purple-600 border border-purple-100">
                    <FaUsers />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider truncate">Clientes Registrados</p>
                    <p className="text-lg font-bold text-[#4A4A4A] mt-0.5 truncate">{dashboardStats.customers}</p>
                  </div>
                </div>

                {/* 8. Productos Activos */}
                <div className="bg-white p-5 rounded-2xl shadow-3xs flex items-center gap-4 border border-[#FFE7F0]/60 hover:shadow-xs hover:-translate-y-0.5 transition-all duration-300">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center text-lg shrink-0 bg-sky-50 text-sky-600 border border-sky-100">
                    <FaBoxes />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider truncate">Productos Activos</p>
                    <p className="text-lg font-bold text-[#4A4A4A] mt-0.5 truncate">{dashboardStats.products}</p>
                  </div>
                </div>

                {/* 9. Estado General del Negocio (Módulo 16 - Health Indicator Semáforo) */}
                <div className={`p-5 rounded-2xl shadow-3xs flex items-center gap-4 border hover:shadow-xs hover:-translate-y-0.5 transition-all duration-300 sm:col-span-2 lg:col-span-4 ${businessHealth.color}`}>
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0 bg-white border border-inherit`}>
                    <FaHeartbeat className={businessHealth.dot === 'bg-emerald-500' ? 'text-emerald-500' : businessHealth.dot === 'bg-amber-500' ? 'text-amber-500' : 'text-rose-500'} />
                  </div>
                  <div className="min-w-0 flex-grow">
                    <p className="text-[10px] font-bold uppercase tracking-wider opacity-85">Estado General del Negocio</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-lg font-bold">Tasa de Entrega: {businessHealth.rate}%</span>
                      <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-inherit shadow-3xs`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${businessHealth.dot} animate-ping`} />
                        <span>{businessHealth.label}</span>
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] font-semibold opacity-75 hidden md:block text-right">
                    {businessHealth.rate > 80 
                      ? 'Las entregas marchan a la perfección y no hay rezagos.' 
                      : businessHealth.rate >= 50 
                        ? 'Atención: Existen pedidos listos o pendientes que deben ser entregados.' 
                        : 'Acción Urgente: Tasa de entrega por debajo del 50%, resolver demoras.'
                    }
                  </p>
                </div>

              </div>

              {/* Contenido Secundario en Dos Columnas (2/3 principal, 1/3 lateral) */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Columna Principal Izquierda (Pedidos, Rankings) */}
                <div className="lg:col-span-2 space-y-8">
                  
                  {/* MÓDULO 4 - ÚLTIMOS 5 PEDIDOS */}
                  <div className="bg-white border border-[#FFE7F0] rounded-3xl overflow-hidden shadow-2xs">
                    <div className="px-6 py-5 border-b border-[#FFE7F0] flex justify-between items-center bg-gray-50/20">
                      <h3 className="font-serif font-bold text-base text-[#4A4A4A]">Últimos Pedidos</h3>
                      <button
                        onClick={() => setActiveTab('orders')}
                        className="text-xs text-[#FF4F8B] hover:underline font-semibold"
                      >
                        Ver todos
                      </button>
                    </div>

                    {orders.length === 0 ? (
                      <div className="p-8 text-center text-gray-400 text-xs font-sans">
                        Sin datos disponibles
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs font-sans">
                          <thead>
                            <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 font-bold uppercase text-[9px] tracking-wider">
                              <th className="py-3 px-6">Cliente</th>
                              <th className="py-3 px-6">Fecha</th>
                              <th className="py-3 px-6 text-right">Total</th>
                              <th className="py-3 px-6 text-center">Estado</th>
                              <th className="py-3 px-6 text-right">Acción</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100 text-gray-600">
                            {orders.slice(0, 5).map((order) => (
                              <tr key={order.id} className="hover:bg-gray-50/40">
                                <td className="py-3.5 px-6 font-semibold text-gray-700">
                                  {order.nombre_cliente || order.email || 'Cliente no identificado'}
                                </td>
                                <td className="py-3.5 px-6 text-gray-500">
                                  {new Date(order.created_at).toLocaleDateString()}
                                </td>
                                <td className="py-3.5 px-6 text-right font-bold text-[#FF4F8B]">
                                  {formatCurrency(order.total)}
                                </td>
                                <td className="py-3.5 px-6 text-center">
                                  <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold border ${getStatusBadgeStyle(order.estado)}`}>
                                    {order.estado}
                                  </span>
                                </td>
                                <td className="py-3.5 px-6 text-right">
                                  <button
                                    onClick={() => {
                                      setActiveTab('orders');
                                      setExpandedOrderId(order.id);
                                    }}
                                    className="text-[10px] text-[#FF4F8B] hover:underline font-bold bg-[#FFE7F0]/40 px-2.5 py-1.5 rounded-lg border border-[#FFE7F0]"
                                  >
                                    Ver Pedido
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* MÓDULO 2 & 20 - TOP 5 PRODUCTOS MÁS VENDIDOS */}
                  <div className="bg-white border border-[#FFE7F0] rounded-3xl overflow-hidden shadow-2xs">
                    <div className="px-6 py-5 border-b border-[#FFE7F0] flex justify-between items-center bg-gray-50/20">
                      <div>
                        <h3 className="font-serif font-bold text-base text-[#4A4A4A]">Top 5 Productos Más Vendidos</h3>
                        <p className="text-[10px] text-gray-400 mt-0.5">Calculado a partir de pedidos concretados.</p>
                      </div>
                      <span className="text-[10px] font-bold text-[#FF4F8B] bg-[#FFE7F0] px-2.5 py-1 rounded-full font-sans">
                        Tiempo Real
                      </span>
                    </div>

                    {topProducts.length === 0 ? (
                      <div className="p-8 text-center text-gray-400 text-xs font-sans">
                        Sin datos disponibles
                      </div>
                    ) : (
                      <div className="p-6 space-y-4">
                        {topProducts.map((p, idx) => {
                          const maxQty = topProducts[0]?.qty || 1;
                          const percent = Math.round((p.qty / maxQty) * 100);
                          return (
                            <div key={idx} className="flex flex-col gap-1.5">
                              <div className="flex justify-between items-center text-xs">
                                <div className="flex items-center gap-2">
                                  <span className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] ${idx === 0 ? 'bg-amber-100 text-amber-700 border border-amber-200' : 'bg-gray-100 text-gray-600'}`}>
                                    {idx === 0 ? <FaCrown className="text-[9px]" /> : `#${idx + 1}`}
                                  </span>
                                  <span className="font-semibold text-gray-700">{p.name}</span>
                                </div>
                                <div className="text-right text-gray-500 font-semibold">
                                  <span>{p.qty} vendidos</span>
                                  <span className="mx-1.5 text-gray-300">|</span>
                                  <span className="text-[#FF4F8B] font-bold">{formatCurrency(p.revenue)}</span>
                                </div>
                              </div>
                              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div 
                                  className={`h-full rounded-full transition-all duration-500 ${idx === 0 ? 'bg-[#FF4F8B]' : 'bg-[#FF4F8B]/60'}`}
                                  style={{ width: `${percent}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* MÓDULO 3 - TOP 5 CLIENTES */}
                  <div className="bg-white border border-[#FFE7F0] rounded-3xl overflow-hidden shadow-2xs">
                    <div className="px-6 py-5 border-b border-[#FFE7F0] bg-gray-50/20">
                      <h3 className="font-serif font-bold text-base text-[#4A4A4A]">Top 5 Clientes</h3>
                      <p className="text-[10px] text-gray-400 mt-0.5">Clasificados por el total comprado acumulado.</p>
                    </div>

                    {topClients.length === 0 ? (
                      <div className="p-8 text-center text-gray-400 text-xs font-sans">
                        Sin datos disponibles
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs font-sans">
                          <thead>
                            <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 font-bold uppercase text-[9px] tracking-wider">
                              <th className="py-3 px-6">Cliente</th>
                              <th className="py-3 px-6 text-center">Cantidad Pedidos</th>
                              <th className="py-3 px-6 text-right">Total Comprado</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100 text-gray-600">
                            {topClients.map((c, index) => (
                              <tr key={index} className="hover:bg-gray-50/40">
                                <td className="py-3 px-6 font-semibold text-gray-700 flex items-center gap-2">
                                  <span className="text-gray-300 font-bold">#{index + 1}</span>
                                  <span>{c.name}</span>
                                </td>
                                <td className="py-3 px-6 text-center font-bold text-gray-500">
                                  {c.count} compras
                                </td>
                                <td className="py-3 px-6 text-right font-bold text-[#FF4F8B]">
                                  {formatCurrency(c.totalSpent)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                </div>

                {/* Columna Lateral Derecha (Ventas del Mes, Alertas, Timeline) */}
                <div className="space-y-8">
                  
                  {/* MÓDULO 5 & 20 - VENTAS DEL MES & PRODUCTIVIDAD */}
                  <div className="bg-[#FFFDFD] border border-[#FFE7F0] rounded-3xl p-6 shadow-2xs space-y-4">
                    <h4 className="font-serif font-bold text-base text-[#4A4A4A] border-b border-[#FFE7F0] pb-2">Rendimiento Comercial</h4>
                    
                    <div className="space-y-3.5 text-xs">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-500 font-semibold">Ventas del Mes:</span>
                        <span className="font-bold text-[#4A4A4A]">{formatCurrency(salesThisMonth)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-500 font-semibold">Cantidad Pedidos:</span>
                        <span className="font-bold text-[#4A4A4A]">{ordersThisMonthCount}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-500 font-semibold">Ticket Prom. (Mes):</span>
                        <span className="font-bold text-[#FF4F8B]">{formatCurrency(ticketPromedioMensual)}</span>
                      </div>
                      <div className="border-t border-gray-100 pt-3 flex justify-between items-center">
                        <span className="text-gray-500 font-semibold">Ticket Prom. (General):</span>
                        <span className="font-bold text-[#FF4F8B]">{formatCurrency(ticketPromedioGeneral)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-500 font-semibold">Clientes Nuevos (Mes):</span>
                        <span className="font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">{newClientsThisMonth} nuevos</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-500 font-semibold">Tasa de Recompra:</span>
                        <span className="font-bold text-[#FF4F8B]">{dashboardStats.recurringCustomers}% de retorno</span>
                      </div>
                    </div>

                    {/* Producto más Rentable (Módulo 20) */}
                    {mostProfitableProduct && (
                      <div className="mt-4 pt-4 border-t border-[#FFE7F0] bg-pink-50/20 p-3 rounded-2xl border border-pink-100/50">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Producto Más Rentable</p>
                        <p className="text-xs font-bold text-gray-800 mt-1">{mostProfitableProduct.nombre}</p>
                        <p className="text-[11px] text-gray-500 mt-0.5">
                          Generado: <strong className="text-[#FF4F8B]">{formatCurrency(mostProfitableProduct.ingresos)}</strong> ({mostProfitableProduct.cantidad} uds)
                        </p>
                      </div>
                    )}
                  </div>

                  {/* MÓDULO 20 - CATEGORÍA MÁS VENDIDA */}
                  <div className="bg-white border border-[#FFE7F0] rounded-3xl p-6 shadow-2xs">
                    <h4 className="font-serif font-bold text-base text-[#4A4A4A] border-b border-[#FFE7F0] pb-2 mb-3">Ventas por Categoría</h4>
                    {categorySales.list.length === 0 ? (
                      <p className="text-xs text-gray-400 italic">Sin datos de categorías</p>
                    ) : (
                      <div className="space-y-3">
                        <div className="bg-emerald-50 text-emerald-700 p-2.5 rounded-xl border border-emerald-100 text-xs font-semibold flex justify-between items-center">
                          <span>Categoría Líder:</span>
                          <span className="bg-white text-emerald-600 border border-emerald-200 px-2 py-0.5 rounded font-bold uppercase text-[9px]">{categorySales.leader}</span>
                        </div>
                        <div className="divide-y divide-gray-50">
                          {categorySales.list.map((cat, i) => (
                            <div key={i} className="py-2 flex justify-between items-center text-xs">
                              <span className="text-gray-600 font-semibold">{cat.categoria}</span>
                              <span className="font-bold text-gray-700">{formatCurrency(cat.total)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* MÓDULO 6 - DISTRIBUCIÓN PEDIDOS PERSONALIZADOS */}
                  <div className="bg-white border border-[#FFE7F0] rounded-3xl p-6 shadow-2xs">
                    <h4 className="font-serif font-bold text-base text-[#4A4A4A] border-b border-[#FFE7F0] pb-2 mb-3.5">Pedidos Personalizados</h4>
                    <div className="grid grid-cols-2 gap-3 text-xs text-center">
                      <div className="bg-amber-50 p-2.5 rounded-xl border border-amber-100">
                        <p className="text-amber-700 font-bold">{customOrders.filter(co => co.estado === 'Pendiente').length}</p>
                        <p className="text-[10px] text-amber-500 font-semibold mt-0.5">Pendientes</p>
                      </div>
                      <div className="bg-sky-50 p-2.5 rounded-xl border border-sky-100">
                        <p className="text-sky-700 font-bold">{customOrders.filter(co => co.estado === 'Cotizado').length}</p>
                        <p className="text-[10px] text-sky-500 font-semibold mt-0.5">Cotizados</p>
                      </div>
                      <div className="bg-indigo-50 p-2.5 rounded-xl border border-indigo-100">
                        <p className="text-indigo-700 font-bold">{customOrders.filter(co => co.estado === 'En Producción').length}</p>
                        <p className="text-[10px] text-indigo-500 font-semibold mt-0.5">En Proceso</p>
                      </div>
                      <div className="bg-emerald-50 p-2.5 rounded-xl border border-emerald-100">
                        <p className="text-emerald-700 font-bold">{customOrders.filter(co => co.estado === 'Entregado').length}</p>
                        <p className="text-[10px] text-emerald-500 font-semibold mt-0.5">Entregados</p>
                      </div>
                    </div>
                  </div>

                  {/* MÓDULO 7 - ALERTAS DE STOCK (Colores Semáforo) */}
                  <div className="bg-white border border-[#FFE7F0] rounded-3xl p-6 shadow-2xs space-y-3.5">
                    <h4 className="font-serif font-bold text-base text-[#4A4A4A] border-b border-[#FFE7F0] pb-2">Alertas de Inventario</h4>
                    
                    {lowStockProducts.length === 0 && exhaustedProducts.length === 0 ? (
                      <div className="text-xs text-emerald-600 bg-emerald-50/50 p-3 rounded-2xl border border-emerald-100/50 font-semibold flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block animate-pulse" />
                        <span>Inventario saludable. Sin alertas de stock.</span>
                      </div>
                    ) : (
                      <div className="space-y-2.5 max-h-60 overflow-y-auto text-xs scrollbar-thin">
                        {/* ❌ Agotado (Rojo) */}
                        {exhaustedProducts.map(p => (
                          <div key={p.id} className="p-2.5 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 flex justify-between items-center font-semibold">
                            <span className="flex items-center gap-1.5 truncate">
                              <FaTimesCircle className="shrink-0 text-rose-500" />
                              <span className="truncate">{p.nombre}</span>
                            </span>
                            <span className="bg-rose-600 text-white px-2 py-0.5 rounded text-[9px] font-bold shrink-0">AGOTADO</span>
                          </div>
                        ))}

                        {/* ⚠ Stock Bajo (Amarillo) */}
                        {lowStockProducts.map(p => (
                          <div key={p.id} className="p-2.5 rounded-xl bg-amber-50 border border-amber-100 text-amber-700 flex justify-between items-center font-semibold">
                            <span className="flex items-center gap-1.5 truncate">
                              <FaExclamationTriangle className="shrink-0 text-amber-500" />
                              <span className="truncate">{p.nombre}</span>
                            </span>
                            <span className="bg-amber-400 text-white px-2 py-0.5 rounded text-[9px] font-bold shrink-0">BAJO: {p.stock}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* MÓDULO 8 - TIMELINE ACTIVIDAD RECIENTE */}
                  <div className="bg-white border border-[#FFE7F0] rounded-3xl p-6 shadow-2xs space-y-4">
                    <h4 className="font-serif font-bold text-base text-[#4A4A4A] border-b border-[#FFE7F0] pb-2">Actividad Reciente</h4>
                    
                    {timelineActivities.length === 0 ? (
                      <p className="text-xs text-gray-400 italic">No se han registrado actividades aún.</p>
                    ) : (
                      <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1 text-xs scrollbar-thin">
                        {timelineActivities.map((act) => (
                          <div key={act.id} className="flex gap-3">
                            <div className="flex flex-col items-center">
                              <div className={`w-6 h-6 rounded-full flex items-center justify-center border text-[10px] shrink-0 ${act.color}`}>
                                {act.type === 'order_created' ? <FaShoppingBag /> : act.type === 'order_delivered' ? <FaCalendarCheck /> : act.type === 'product_created' ? <FaPlus /> : act.type === 'product_updated' ? <FaEdit /> : <FaPalette />}
                              </div>
                              <div className="w-0.5 flex-grow bg-gray-100 my-1" />
                            </div>
                            <div className="flex-grow min-w-0 pb-1">
                              <p className="font-bold text-gray-700 leading-tight">{act.title}</p>
                              <p className="text-[11px] text-gray-500 mt-0.5 leading-snug">{act.message}</p>
                              <p className="text-[9px] text-[#FF4F8B] font-bold mt-1 uppercase tracking-wider">{formatRelativeTime(act.date)}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* MÓDULO 20 - RENDIMIENTO DE CAMPAÑAS (CUPONES) */}
                  <div className="bg-white border border-[#FFE7F0] rounded-3xl p-6 shadow-2xs">
                    <h4 className="font-serif font-bold text-base text-[#4A4A4A] border-b border-[#FFE7F0] pb-2 mb-3.5">Campañas de Marketing</h4>
                    {couponsEnabled ? (
                      <div className="space-y-3 text-xs text-gray-600">
                        <div className="flex justify-between items-center">
                          <span className="text-gray-500 font-semibold">Cupones Activos:</span>
                          <span className="font-bold text-[#4A4A4A]">{couponStats.activos} activos</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-500 font-semibold">Cupones Utilizados:</span>
                          <span className="font-bold text-[#4A4A4A]">{couponStats.utilizados} usos</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-500 font-semibold">Cupón Más Utilizado:</span>
                          <span className="font-bold text-[#FF4F8B] truncate max-w-[150px]" title={couponStats.masUtilizado}>
                            {couponStats.masUtilizado}
                          </span>
                        </div>
                        <div className="flex justify-between items-center border-t border-gray-100 pt-2 font-bold">
                          <span className="text-[#4A4A4A]">Descuento Otorgado:</span>
                          <span className="text-[#FF4F8B]">{formatCurrency(couponStats.descuentoTotal)}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="text-xs text-gray-400 bg-gray-50 p-3 rounded-2xl border border-gray-150 font-semibold italic">
                        Funcionalidad de cupones no disponible
                      </div>
                    )}
                  </div>

                </div>

              </div>
            </>
          )}
        </div>
      )}

      {/* --- PESTAÑA 2: GESTIÓN DE PEDIDOS REALIZADOS (Paginación e Inyecciones Módulo 14 & 15) --- */}
      {activeTab === 'orders' && (
        <div className="bg-white border border-[#FFE7F0] rounded-3xl overflow-hidden shadow-2xs animate-fade-in font-sans">
          <div className="px-6 py-5 border-b border-[#FFE7F0] flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-gray-50/20">
            <div>
              <h3 className="font-serif font-bold text-lg text-[#4A4A4A]">Gestión de Pedidos Realizados</h3>
              <p className="text-xs text-[#6B6B6B] mt-0.5">Controla y despacha los pedidos ordinarios del catálogo.</p>
            </div>
            <button
              onClick={() => exportToCSV(filteredOrders, 'pedidos_filtrados.csv')}
              className="flex items-center gap-1.5 border border-gray-200 hover:border-[#FF4F8B] text-gray-600 hover:text-[#FF4F8B] bg-white py-2.5 px-4 rounded-xl text-xs font-semibold cursor-pointer transition-all self-start sm:self-auto"
              title="Descargar pedidos con filtros activos en CSV (Módulo 15)"
            >
              <FaFileCsv className="text-sm" />
              <span>Exportar CSV</span>
            </button>
          </div>

          {/* Filtros Avanzados de Pedidos (Módulo 15) */}
          <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row gap-4 bg-gray-50/30">
            <div className="relative flex-grow">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
              <input
                type="text"
                placeholder="Buscar pedido por cliente, email o ID..."
                value={orderSearchQuery}
                onChange={(e) => {
                  setOrderSearchQuery(e.target.value);
                  setCurrentPageOrders(1); // Reset a pág 1 al filtrar
                }}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-xs bg-white"
              />
            </div>
            
            <div className="flex flex-wrap gap-2.5 text-xs">
              <select
                value={orderStatusFilter}
                onChange={(e) => {
                  setOrderStatusFilter(e.target.value);
                  setCurrentPageOrders(1);
                }}
                className="border border-gray-200 p-2.5 rounded-xl bg-white focus:border-[#FF4F8B] focus:outline-none cursor-pointer font-semibold min-w-[140px]"
              >
                <option value="Todos">Todos los Estados</option>
                <option value="Pendiente">Pendiente</option>
                <option value="En elaboración">En elaboración</option>
                <option value="Listo para entrega">Listo para entrega</option>
                <option value="Entregado">Entregado</option>
                <option value="Cancelado">Cancelado</option>
              </select>

              <div className="flex items-center gap-1.5 bg-white border border-gray-200 px-3 py-1.5 rounded-xl">
                <span className="text-gray-400 text-[10px] font-bold">Desde:</span>
                <input
                  type="date"
                  value={orderDateStart}
                  onChange={(e) => {
                    setOrderDateStart(e.target.value);
                    setCurrentPageOrders(1);
                  }}
                  className="bg-transparent focus:outline-none cursor-pointer"
                />
              </div>

              <div className="flex items-center gap-1.5 bg-white border border-gray-200 px-3 py-1.5 rounded-xl">
                <span className="text-gray-400 text-[10px] font-bold">Hasta:</span>
                <input
                  type="date"
                  value={orderDateEnd}
                  onChange={(e) => {
                    setOrderDateEnd(e.target.value);
                    setCurrentPageOrders(1);
                  }}
                  className="bg-transparent focus:outline-none cursor-pointer"
                />
              </div>

              {(orderSearchQuery || orderStatusFilter !== 'Todos' || orderDateStart || orderDateEnd) && (
                <button
                  onClick={() => {
                    setOrderSearchQuery('');
                    setOrderStatusFilter('Todos');
                    setOrderDateStart('');
                    setOrderDateEnd('');
                    setCurrentPageOrders(1);
                  }}
                  className="text-xs text-[#FF4F8B] hover:underline font-bold self-center cursor-pointer ml-1"
                >
                  Limpiar
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-gray-400 text-sm">
              <div className="w-10 h-10 border-4 border-[#FFE7F0] border-t-[#FF4F8B] rounded-full animate-spin mx-auto mb-4"></div>
              Cargando pedidos...
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="p-12 text-center text-gray-400 text-sm">
              No se encontraron pedidos con los filtros aplicados.
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {paginatedOrders.map((order) => {
                const isExpanded = expandedOrderId === order.id;
                const isUpdating = updatingOrderId === order.id;
                const shortId = `#...${order.id.slice(-6).toUpperCase()}`;

                return (
                  <div key={order.id} className="transition-all duration-200 hover:bg-gray-50/20">
                    <div className="p-6 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                      <div className="flex-grow space-y-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span
                            onClick={() => copyToClipboard(order.id)}
                            className="font-bold text-sm text-[#4A4A4A] hover:text-[#FF4F8B] cursor-pointer transition-colors"
                            title="Copiar ID de pedido completo"
                          >
                            Pedido: <strong className="text-[#FF4F8B]">{shortId}</strong>
                          </span>
                          <span className="text-xs text-gray-400">({order.nombre_cliente})</span>
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#6B6B6B]">
                          <span className="flex items-center gap-1">
                            <FaCalendarAlt className="text-[10px] text-gray-400" />
                            <span>F. Pedido: {new Date(order.created_at).toLocaleDateString()}</span>
                          </span>
                          <span>Teléfono: {order.telefono}</span>
                          <span>Email: {order.email}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
                        <div className="flex flex-col gap-1 w-full sm:w-60">
                          <label className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Estado del Pedido</label>
                          <select
                            value={editingStates[order.id] || order.estado}
                            onChange={(e) => setEditingStates(prev => ({ ...prev, [order.id]: e.target.value }))}
                            className="w-full border border-gray-200 p-2.5 rounded-lg text-xs bg-white focus:border-[#FF4F8B] focus:outline-none"
                            disabled={isUpdating}
                          >
                            <option value="Pendiente">Pendiente</option>
                            <option value="En elaboración">En elaboración</option>
                            <option value="Listo para entrega">Listo para entrega</option>
                            <option value="Entregado">Entregado</option>
                            <option value="Cancelado">Cancelado</option>
                          </select>
                        </div>

                        <div className="flex items-end gap-2.5 pt-4 w-full sm:w-auto justify-end">
                          <Button
                            variant="primary"
                            onClick={() => handleUpdateOrder(order.id)}
                            disabled={isUpdating}
                            className="py-2.5 px-5 text-xs font-semibold rounded-lg flex items-center gap-1.5"
                          >
                            <FaSave />
                            <span>{isUpdating ? "Guardando..." : "Actualizar"}</span>
                          </Button>

                          <button
                            onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                            className="p-2.5 border border-gray-200 rounded-lg hover:bg-gray-100 text-gray-500 cursor-pointer"
                          >
                            {isExpanded ? <FaChevronUp /> : <FaChevronDown />}
                          </button>
                        </div>
                      </div>
                    </div>

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="bg-gray-50/50 border-t border-gray-100"
                        >
                          <div className="p-6 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-4 rounded-xl border border-gray-100 shadow-3xs text-xs">
                              <div>
                                <h4 className="font-bold text-gray-700 border-b border-gray-100 pb-1.5 mb-2">Detalles de Entrega</h4>
                                <p className="mb-1"><strong>Método:</strong> {order.metodo_entrega}</p>
                                <p className="mb-1"><strong>Fecha deseada:</strong> {order.fecha_entrega}</p>
                                <p className="mb-1"><strong>Franja horaria:</strong> {order.franja_horaria}</p>
                              </div>
                              <div>
                                <h4 className="font-bold text-gray-700 border-b border-gray-100 pb-1.5 mb-2">Dirección de Envío</h4>
                                {order.direccion ? (
                                  <p className="leading-relaxed">
                                    {order.direccion.provincia}, {order.direccion.canton}, {order.direccion.distrito} <br />
                                    <span className="text-gray-400 italic">Exacta:</span> {order.direccion.exacta}
                                  </p>
                                ) : (
                                  <p className="text-gray-400 italic">Coordinada en persona / Retiro</p>
                                )}
                                {order.observaciones && (
                                  <p className="mt-2 text-amber-600 bg-amber-50/50 p-2 rounded border border-amber-100 font-sans">
                                    <strong>Notas del Cliente:</strong> {order.observaciones}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div>
                              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Productos Solicitados</h4>
                              <div className="bg-white rounded-xl border border-gray-100 shadow-3xs overflow-hidden">
                                <table className="w-full text-left border-collapse text-xs">
                                  <thead>
                                    <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 font-bold uppercase text-[9px] tracking-wider">
                                      <th className="py-2.5 px-4">Producto</th>
                                      <th className="py-2.5 px-4 text-center">Cantidad</th>
                                      <th className="py-2.5 px-4 text-right">Unitario</th>
                                      <th className="py-2.5 px-4 text-right">Subtotal</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-gray-100 text-gray-600">
                                    {order.detalle_pedido?.map((item) => {
                                      const pDB = products.find(p => p.id === item.producto_id);
                                      const pLocal = localProductos.find(p => p.id === item.producto_id);
                                      return (
                                        <tr key={item.id} className="hover:bg-gray-50/50">
                                          <td className="py-3 px-4 font-medium">
                                            <div className="flex items-center gap-2">
                                              {(pDB?.imagenPrincipal || pLocal?.imagenPrincipal) && (
                                                <img src={pDB?.imagenPrincipal || pLocal?.imagenPrincipal} alt={pDB?.nombre || pLocal?.nombre} className="w-8 h-8 rounded object-cover border border-gray-100 shrink-0" />
                                              )}
                                              <div>
                                                <p className="text-gray-700 font-semibold">{pDB?.nombre || pLocal?.nombre || `Producto ID #${item.producto_id}`}</p>
                                                {item.personalizacion && (
                                                  <span className="text-[9px] bg-[#FFE7F0]/60 text-[#FF4F8B] px-1.5 py-0.5 rounded font-medium">
                                                    Pers.: {item.personalizacion}
                                                  </span>
                                                )}
                                              </div>
                                            </div>
                                          </td>
                                          <td className="py-3 px-4 text-center font-semibold">x{item.cantidad}</td>
                                          <td className="py-3 px-4 text-right">{formatCurrency(item.precio_unitario)}</td>
                                          <td className="py-3 px-4 text-right font-bold text-[#FF4F8B]">{formatCurrency(item.subtotal)}</td>
                                        </tr>
                                      );
                                    })}
                                    <tr className="bg-gray-50/50 font-bold text-gray-700 border-t border-gray-100">
                                      <td colSpan="3" className="py-3 px-4 text-right">Subtotal:</td>
                                      <td className="py-3 px-4 text-right">{formatCurrency(order.subtotal)}</td>
                                    </tr>
                                    <tr className="bg-gray-50/50 font-bold text-gray-700">
                                      <td colSpan="3" className="py-3 px-4 text-right">Costo Envío:</td>
                                      <td className="py-3 px-4 text-right">{order.envio > 0 ? formatCurrency(order.envio) : "Gratis"}</td>
                                    </tr>
                                    <tr className="bg-gray-50/50 font-bold text-gray-800 border-t border-gray-200">
                                      <td colSpan="3" className="py-3.5 px-4 text-right text-sm">Total Cobrado:</td>
                                      <td className="py-3.5 px-4 text-right text-sm text-[#FF4F8B]">{formatCurrency(order.total)}</td>
                                    </tr>
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
              {renderPaginationControls(currentPageOrders, filteredOrders.length, pageSizeOrders, setPageSizeOrders, setCurrentPageOrders)}
            </div>
          )}
        </div>
      )}

      {/* --- PESTAÑA 3: GESTIÓN DE PRODUCTOS --- */}
      {activeTab === 'products' && (
        <div className="bg-white border border-[#FFE7F0] rounded-3xl overflow-hidden shadow-2xs animate-fade-in font-sans">
          <div className="px-6 py-5 border-b border-[#FFE7F0] flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 bg-gray-50/20">
            <div>
              <h3 className="font-serif font-bold text-lg text-[#4A4A4A]">Catálogo de Productos</h3>
              <p className="text-xs text-[#6B6B6B] mt-0.5">Administra la información de tus productos eternos.</p>
            </div>
            <Button
              variant="primary"
              onClick={handleOpenCreateModal}
              className="py-2.5 px-5 text-xs font-semibold rounded-xl flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
            >
              <FaPlus />
              <span>Nuevo Producto</span>
            </Button>
          </div>

          {/* Filtros y Buscador */}
          <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row gap-4 bg-gray-50/30">
            <div className="relative flex-grow">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
              <input
                type="text"
                placeholder="Buscar producto por nombre o descripción..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPageProducts(1);
                }}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-xs bg-white"
              />
            </div>
            
            <div className="flex gap-2.5 flex-wrap">
              <div className="relative min-w-[140px]">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-[10px]">
                  <FaFilter />
                </span>
                <select
                  value={selectedCatFilter}
                  onChange={(e) => {
                    setSelectedCatFilter(e.target.value);
                    setCurrentPageProducts(1);
                  }}
                  className="w-full border border-gray-200 py-2.5 pl-8 pr-4 rounded-xl text-xs bg-white focus:border-[#FF4F8B] focus:outline-none cursor-pointer"
                >
                  <option value="Todas">Categorías (Todas)</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.nombre}>{cat.nombre}</option>
                  ))}
                </select>
              </div>

              <select
                value={selectedStatusFilter}
                onChange={(e) => {
                  setSelectedStatusFilter(e.target.value);
                  setCurrentPageProducts(1);
                }}
                className="border border-gray-200 p-2.5 rounded-xl text-xs bg-white focus:border-[#FF4F8B] focus:outline-none min-w-[120px] cursor-pointer"
              >
                <option value="Todos">Estados (Todos)</option>
                <option value="Activo">Activos</option>
                <option value="Oculto">Ocultos</option>
              </select>
            </div>
          </div>

          {productsLoading ? (
            <div className="p-12 text-center text-gray-400 text-sm">
              <div className="w-10 h-10 border-4 border-[#FFE7F0] border-t-[#FF4F8B] rounded-full animate-spin mx-auto mb-4"></div>
              Cargando catálogo desde Supabase...
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="p-12 text-center text-gray-400 text-xs font-semibold">
              No se encontraron productos con los filtros especificados.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 font-bold uppercase text-[9px] tracking-wider">
                    <th className="py-3.5 px-6">Imagen</th>
                    <th className="py-3.5 px-6">Nombre</th>
                    <th className="py-3.5 px-6">Categoría</th>
                    <th className="py-3.5 px-6 text-right">Precio</th>
                    <th className="py-3.5 px-6 text-center">Estado</th>
                    <th className="py-3.5 px-6 text-center">Stock</th>
                    <th className="py-3.5 px-6 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-600">
                  {paginatedProducts.map((prod) => {
                    const statusStyle = prod.activo
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200';
                    return (
                      <tr key={prod.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="py-4 px-6">
                          <img
                            src={prod.imagenPrincipal}
                            alt={prod.nombre}
                            className="w-10 h-10 rounded-lg object-cover border border-gray-100 shrink-0 shadow-3xs"
                            onError={(e) => {
                              e.target.src = "/images/logo.jpg";
                            }}
                          />
                        </td>
                        <td className="py-4 px-6 font-semibold text-gray-800">
                          <div className="flex flex-col gap-0.5">
                            <span>{prod.nombre}</span>
                            <div className="flex gap-1">
                              {prod.destacado && (
                                <span className="inline-block text-[8px] font-bold bg-amber-50 text-amber-600 px-1 py-0.5 rounded border border-amber-100 uppercase">
                                  Destacado
                                </span>
                              )}
                              {prod.nuevo && (
                                <span className="inline-block text-[8px] font-bold bg-sky-50 text-sky-600 px-1 py-0.5 rounded border border-sky-100 uppercase">
                                  Nuevo
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6 font-medium text-gray-500">
                          {prod.categoria}
                        </td>
                        <td className="py-4 px-6 text-right font-bold text-[#FF4F8B]">
                          {formatCurrency(prod.precio)}
                        </td>
                        <td className="py-4 px-6 text-center">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${statusStyle}`}>
                            {prod.activo ? 'Activo' : 'Oculto'}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${Number(prod.stock) === 0 ? 'bg-rose-50 text-rose-700 border-rose-200' : Number(prod.stock) <= 3 ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-gray-50 text-gray-700 border-gray-200'}`}>
                            {prod.stock} uds
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right whitespace-nowrap">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleOpenEditModal(prod)}
                              className="p-2 border border-gray-200 rounded-lg hover:bg-[#FFE7F0]/40 text-[#FF4F8B] cursor-pointer transition-colors"
                              title="Editar"
                            >
                              <FaEdit className="text-xs" />
                            </button>
                            <button
                              onClick={() => handleToggleStatus(prod)}
                              className={`p-2 border border-gray-200 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors ${
                                prod.activo ? 'text-amber-600' : 'text-emerald-600'
                              }`}
                              title={prod.activo ? "Ocultar producto" : "Activar producto"}
                            >
                              {prod.activo ? <FaEyeSlash className="text-xs" /> : <FaEye className="text-xs" />}
                            </button>
                            <button
                              onClick={() => setShowDeleteConfirm(prod.id)}
                              className="p-2 border border-gray-200 rounded-lg hover:bg-rose-50 text-rose-600 cursor-pointer transition-colors"
                              title="Eliminar lógicamente"
                            >
                              <FaTrash className="text-xs" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {renderPaginationControls(currentPageProducts, filteredProducts.length, pageSizeProducts, setPageSizeProducts, setCurrentPageProducts)}
            </div>
          )}
        </div>
      )}

      {/* --- PESTAÑA 4: GESTIÓN DE PEDIDOS PERSONALIZADOS (CSV Paginación Módulos 10 & 14) --- */}
      {activeTab === 'custom_orders' && (
        <div className="bg-white border border-[#FFE7F0] rounded-3xl overflow-hidden shadow-2xs animate-fade-in font-sans">
          <div className="px-6 py-5 border-b border-[#FFE7F0] flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-gray-50/20">
            <div>
              <h3 className="font-serif font-bold text-lg text-[#4A4A4A]">Pedidos Personalizados ("Diseña tu Pedido")</h3>
              <p className="text-xs text-[#6B6B6B] mt-0.5">Controla y cotiza solicitudes de tejido personalizadas.</p>
            </div>
            <button
              onClick={() => exportToCSV(filteredCustomOrders, 'pedidos_personalizados_filtrados.csv')}
              className="flex items-center gap-1.5 border border-gray-200 hover:border-[#FF4F8B] text-gray-600 hover:text-[#FF4F8B] bg-white py-2.5 px-4 rounded-xl text-xs font-semibold cursor-pointer transition-all self-start sm:self-auto"
              title="Exportar pedidos personalizados filtrados en CSV"
            >
              <FaFileCsv className="text-sm" />
              <span>Exportar CSV</span>
            </button>
          </div>

          {/* Filtros y Buscador */}
          <div className="p-6 bg-gray-50/50 border-b border-gray-100 flex flex-col md:flex-row gap-4 font-sans text-xs">
            <div className="relative flex-grow">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                <FaSearch />
              </span>
              <input
                type="text"
                placeholder="Buscar por cliente o correo..."
                value={customSearchQuery}
                onChange={(e) => {
                  setCustomSearchQuery(e.target.value);
                  setCurrentPageCustom(1);
                }}
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-xs bg-white"
              />
            </div>
            
            <div className="flex flex-wrap gap-3">
              <select
                value={customStatusFilter}
                onChange={(e) => {
                  setCustomStatusFilter(e.target.value);
                  setCurrentPageCustom(1);
                }}
                className="border border-gray-200 px-3 py-2 rounded-xl bg-white focus:border-[#FF4F8B] focus:outline-none cursor-pointer font-semibold"
              >
                <option value="Todos">Todos los Estados</option>
                <option value="Pendiente">Pendiente</option>
                <option value="Cotizado">Cotizado</option>
                <option value="En Producción">En Producción</option>
                <option value="Listo">Listo</option>
                <option value="Entregado">Entregado</option>
                <option value="Cancelado">Cancelado</option>
              </select>

              <input
                type="date"
                value={customDateFilter}
                onChange={(e) => {
                  setCustomDateFilter(e.target.value);
                  setCurrentPageCustom(1);
                }}
                className="border border-gray-200 px-3 py-2 rounded-xl bg-white focus:border-[#FF4F8B] focus:outline-none cursor-pointer font-semibold"
                placeholder="Filtrar por fecha entrega"
              />
              
              {(customSearchQuery || customStatusFilter !== 'Todos' || customDateFilter) && (
                <button
                  onClick={() => {
                    setCustomSearchQuery('');
                    setCustomStatusFilter('Todos');
                    setCustomDateFilter('');
                    setCurrentPageCustom(1);
                  }}
                  className="text-xs text-[#FF4F8B] hover:underline font-semibold"
                >
                  Limpiar Filtros
                </button>
              )}
            </div>
          </div>

          {customOrdersLoading ? (
            <div className="p-12 text-center text-gray-400 text-sm">
              <div className="w-10 h-10 border-4 border-[#FFE7F0] border-t-[#FF4F8B] rounded-full animate-spin mx-auto mb-4"></div>
              Cargando pedidos personalizados...
            </div>
          ) : filteredCustomOrders.length === 0 ? (
            <div className="p-12 text-center text-gray-400 text-sm font-sans">
              No se han registrado pedidos personalizados en el sistema.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left font-sans text-xs border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider text-[10px]">
                    <th className="p-4">Cliente</th>
                    <th className="p-4">Tipo</th>
                    <th className="p-4">Fecha Entrega</th>
                    <th className="p-4">Precio Est.</th>
                    <th className="p-4">Estado</th>
                    <th className="p-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginatedCustomOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50/30 transition-colors">
                      <td className="p-4">
                        <p className="font-bold text-gray-700">{order.nombre_cliente}</p>
                        <p className="text-[10px] text-gray-400">{order.email || order.telefono || "Sin contacto"}</p>
                      </td>
                      <td className="p-4 font-semibold text-gray-600">{order.tipo_producto}</td>
                      <td className="p-4 text-gray-500">
                        {order.fecha_entrega ? new Date(order.fecha_entrega).toLocaleDateString('es-ES') : "No coordinada"}
                      </td>
                      <td className="p-4 font-bold text-[#FF4F8B]">{formatCurrency(order.precio_estimado)}</td>
                      <td className="p-4">
                        <select
                          value={order.estado}
                          onChange={(e) => handleUpdateCustomStatus(order.id, e.target.value)}
                          className="border border-gray-200 p-1.5 rounded-lg text-xs bg-white focus:border-[#FF4F8B] focus:outline-none cursor-pointer font-semibold"
                        >
                          <option value="Pendiente">Pendiente</option>
                          <option value="Cotizado">Cotizado</option>
                          <option value="En Producción">En Producción</option>
                          <option value="Listo">Listo</option>
                          <option value="Entregado">Entregado</option>
                          <option value="Cancelado">Cancelado</option>
                        </select>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleOpenDetailModal(order)}
                            className="p-2 border border-gray-200 rounded-lg hover:bg-[#FFE7F0]/20 text-gray-600 hover:text-[#FF4F8B] cursor-pointer transition-colors"
                            title="Ver Detalle"
                          >
                            <FaEye className="text-xs" />
                          </button>
                          <button
                            onClick={() => {
                              const text = `Hola ${order.nombre_cliente}, nos comunicamos de Flowers Crochet sobre tu pedido personalizado de ${order.tipo_producto} (ID: ${order.id.substring(0, 8)}).`;
                              whatsappService.abrirWhatsApp(text);
                            }}
                            className="p-2 border border-gray-200 rounded-lg hover:bg-green-50 text-green-600 cursor-pointer transition-colors"
                            title="Contactar por WhatsApp"
                          >
                            <FaWhatsapp className="text-xs" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {renderPaginationControls(currentPageCustom, filteredCustomOrders.length, pageSizeCustom, setPageSizeCustom, setCurrentPageCustom)}
            </div>
          )}
        </div>
      )}

      {/* --- PESTAÑA 5: CLIENTES REGISTRADOS (Módulo 14 Paginación) --- */}
      {activeTab === 'clients' && (
        <div className="bg-white border border-[#FFE7F0] rounded-3xl overflow-hidden shadow-2xs animate-fade-in font-sans">
          <div className="px-6 py-5 border-b border-[#FFE7F0] bg-gray-50/20">
            <h3 className="font-serif font-bold text-lg text-[#4A4A4A]">Clientes Registrados</h3>
            <p className="text-xs text-[#6B6B6B] mt-0.5">Listado completo de cuentas registradas con perfil de cliente.</p>
          </div>

          {/* Buscador */}
          <div className="p-6 border-b border-gray-100 bg-gray-50/30">
            <div className="relative">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
              <input
                type="text"
                placeholder="Buscar cliente por nombre, email o teléfono..."
                value={clientSearchQuery}
                onChange={(e) => {
                  setClientSearchQuery(e.target.value);
                  setCurrentPageClients(1);
                }}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-xs bg-white"
              />
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-gray-400 text-sm">
              <div className="w-10 h-10 border-4 border-[#FFE7F0] border-t-[#FF4F8B] rounded-full animate-spin mx-auto mb-4"></div>
              Cargando perfiles...
            </div>
          ) : filteredClients.length === 0 ? (
            <div className="p-12 text-center text-gray-400 text-sm">
              No se han encontrado clientes registrados en la base de datos.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-sans">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 font-bold uppercase text-[9px] tracking-wider">
                    <th className="py-3.5 px-6">Nombre Completo</th>
                    <th className="py-3.5 px-6">Email / Contacto</th>
                    <th className="py-3.5 px-6 text-center">Rol</th>
                    <th className="py-3.5 px-6 text-right">F. Registro</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-600">
                  {paginatedClients.map((c) => (
                    <tr key={c.id} className="hover:bg-gray-50/40">
                      <td className="py-3.5 px-6 font-semibold text-gray-800">
                        {`${c.nombre || ''} ${c.apellido || ''}`.trim() || 'Sin Nombre'}
                      </td>
                      <td className="py-3.5 px-6">
                        <p className="font-semibold">{c.email || 'Sin email'}</p>
                        {c.telefono && <p className="text-[10px] text-gray-400">Tel: {c.telefono}</p>}
                      </td>
                      <td className="py-3.5 px-6 text-center">
                        <span className="bg-purple-50 text-purple-600 border border-purple-200 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase">
                          {c.rol}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-right text-gray-400">
                        {c.created_at ? new Date(c.created_at).toLocaleDateString() : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {renderPaginationControls(currentPageClients, filteredClients.length, pageSizeClients, setPageSizeClients, setCurrentPageClients)}
            </div>
          )}
        </div>
      )}

      {/* --- PESTAÑA 6: GESTIÓN DE CUPONES Y DESCUENTOS --- */}
      {activeTab === 'coupons' && (
        <div className="bg-white border border-[#FFE7F0] rounded-3xl overflow-hidden shadow-2xs animate-fade-in font-sans">
          <div className="px-6 py-5 border-b border-[#FFE7F0] flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-gray-50/20">
            <div>
              <h3 className="font-serif font-bold text-lg text-[#4A4A4A] flex items-center gap-2">
                <span>Gestión de Cupones y Descuentos</span>
                <span className="text-[10px] bg-emerald-50 text-emerald-600 border border-emerald-200 px-2 py-0.5 rounded-full font-bold">
                  RLS Protegido ✓
                </span>
              </h3>
              <p className="text-xs text-[#6B6B6B] mt-0.5">Crea, edita y desactiva cupones de descuento promocionales.</p>
            </div>
            {couponsEnabled && (
              <Button
                variant="primary"
                onClick={handleOpenCreateCouponModal}
                className="py-2.5 px-4 text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
              >
                <FaPlus />
                <span>Crear Cupón</span>
              </Button>
            )}
          </div>

          {!couponsEnabled ? (
            <div className="p-12 text-center text-gray-400 text-sm">
              <div className="w-12 h-12 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-rose-100">
                <FaExclamationTriangle />
              </div>
              <h4 className="font-bold text-gray-700 mb-1">Funcionalidad de descuentos no disponible</h4>
              <p className="text-xs max-w-md mx-auto">
                La tabla de cupones o las funciones RPC no están disponibles en la base de datos de Supabase. Por favor ejecuta el script SQL en Supabase para activar esta funcionalidad.
              </p>
            </div>
          ) : (
            <>
              {/* Filtros de Cupones */}
              <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row gap-4 bg-gray-50/30 text-xs">
                <div className="relative flex-grow">
                  <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
                  <input
                    type="text"
                    placeholder="Buscar cupón por código o descripción..."
                    value={couponSearchQuery}
                    onChange={(e) => {
                      setCouponSearchQuery(e.target.value);
                      setCurrentPageCoupons(1);
                    }}
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-xs bg-white"
                  />
                </div>

                <div className="flex gap-2.5">
                  <select
                    value={couponStatusFilter}
                    onChange={(e) => {
                      setCouponStatusFilter(e.target.value);
                      setCurrentPageCoupons(1);
                    }}
                    className="border border-gray-200 p-2.5 rounded-xl bg-white focus:border-[#FF4F8B] focus:outline-none cursor-pointer font-semibold min-w-[140px]"
                  >
                    <option value="Todos">Todos los Estados</option>
                    <option value="Activos">Activos y Vigentes</option>
                    <option value="Inactivos">Inactivos</option>
                    <option value="Vencidos">Vencidos</option>
                  </select>
                </div>
              </div>

              {filteredCoupons.length === 0 ? (
                <div className="p-12 text-center text-gray-400 text-xs italic">
                  No se encontraron cupones con los filtros aplicados.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs font-sans">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 font-bold uppercase text-[9px] tracking-wider">
                        <th className="py-3 px-6">Código / Tipo</th>
                        <th className="py-3 px-6">Descripción / Restricciones</th>
                        <th className="py-3 px-6 text-center">Usos / Límite</th>
                        <th className="py-3 px-6 text-center">Vigencia</th>
                        <th className="py-3 px-6 text-center">Estado</th>
                        <th className="py-3 px-6 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-gray-600">
                      {paginatedCoupons.map((c) => {
                        const today = new Date().toISOString().split('T')[0];
                        const isExpired = today > c.fecha_fin;
                        const isAgotado = c.usos_maximos !== null && c.usos_actuales >= c.usos_maximos;
                        
                        return (
                          <tr key={c.id} className="hover:bg-gray-50/40">
                            <td className="py-4 px-6 font-sans">
                              <span className="font-bold text-gray-800 text-sm bg-gray-100 px-2 py-0.5 rounded-md border border-gray-200 font-mono">
                                {c.codigo}
                              </span>
                              <div className="text-[10px] text-gray-500 mt-1 font-semibold flex items-center gap-1">
                                {c.tipo_descuento === 'porcentaje' ? (
                                  <>
                                    <FaPercent className="text-[9px] text-[#FF4F8B]" />
                                    <span>Porcentaje: {Number(c.valor_descuento)}%</span>
                                  </>
                                ) : (
                                  <>
                                    <FaGift className="text-[9px] text-[#FF4F8B]" />
                                    <span>Monto Fijo: {formatCurrency(c.valor_descuento)}</span>
                                  </>
                                )}
                              </div>
                            </td>
                            <td className="py-4 px-6 font-sans max-w-xs">
                              <p className="font-semibold text-gray-700">{c.descripcion || "Sin descripción"}</p>
                              <div className="flex flex-wrap gap-1 mt-1.5">
                                {c.una_vez_por_cliente && (
                                  <span className="bg-blue-50 text-blue-600 border border-blue-100 px-1.5 py-0.2 rounded text-[8px] font-bold uppercase">
                                    Uso Único
                                  </span>
                                )}
                                {c.solo_registrados && (
                                  <span className="bg-purple-50 text-purple-600 border border-purple-100 px-1.5 py-0.2 rounded text-[8px] font-bold uppercase">
                                    Registrados
                                  </span>
                                )}
                                {c.monto_minimo > 0 && (
                                  <span className="bg-amber-50 text-amber-600 border border-amber-100 px-1.5 py-0.2 rounded text-[8px] font-bold uppercase">
                                    Min: {formatCurrency(c.monto_minimo)}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="py-4 px-6 font-sans text-center">
                              <div className="font-bold text-gray-700">
                                {c.usos_actuales || 0} / {c.usos_maximos || '∞'}
                              </div>
                              {c.usos_maximos && (
                                <div className="w-16 h-1.5 bg-gray-100 rounded-full mx-auto mt-1 overflow-hidden">
                                  <div
                                    className="h-full bg-[#FF4F8B]"
                                    style={{ width: `${Math.min(100, ((c.usos_actuales || 0) / c.usos_maximos) * 100)}%` }}
                                  />
                                </div>
                              )}
                            </td>
                            <td className="py-4 px-6 font-sans text-center text-gray-500 font-semibold">
                              <div>{new Date(c.fecha_inicio).toLocaleDateString()} al</div>
                              <div>{new Date(c.fecha_fin).toLocaleDateString()}</div>
                            </td>
                            <td className="py-4 px-6 font-sans text-center">
                              <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold border ${
                                !c.activo 
                                  ? 'bg-gray-50 text-gray-400 border-gray-200' 
                                  : isExpired 
                                    ? 'bg-rose-50 text-rose-500 border-rose-200' 
                                    : isAgotado 
                                      ? 'bg-red-50 text-red-600 border-red-200'
                                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              }`}>
                                {!c.activo ? 'INACTIVO' : isExpired ? 'VENCIDO' : isAgotado ? 'AGOTADO' : 'ACTIVO'}
                              </span>
                            </td>
                            <td className="py-4 px-6 font-sans text-right">
                              <div className="flex justify-end gap-2">
                                <button
                                  onClick={() => handleToggleCouponStatus(c)}
                                  className={`px-2 py-1 rounded text-[10px] font-bold border cursor-pointer ${
                                    c.activo
                                      ? 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                                      : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                  }`}
                                  title={c.activo ? "Desactivar cupón" : "Activar cupón"}
                                >
                                  {c.activo ? 'Pausar' : 'Activar'}
                                </button>
                                <button
                                  onClick={() => handleOpenEditCouponModal(c)}
                                  className="p-1.5 border border-gray-200 rounded hover:bg-[#FFE7F0] hover:text-[#FF4F8B] text-gray-500 cursor-pointer"
                                  title="Editar cupón"
                                >
                                  <FaEdit className="text-[11px]" />
                                </button>
                                <button
                                  onClick={() => {
                                    if(confirm(`¿Estás seguro de que deseas eliminar el cupón "${c.codigo}"?`)) {
                                      handleDeleteCouponLogical(c.id);
                                    }
                                  }}
                                  className="p-1.5 border border-gray-200 rounded hover:bg-rose-50 hover:text-rose-600 text-gray-500 cursor-pointer"
                                  title="Eliminar cupón"
                                >
                                  <FaTrash className="text-[11px]" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  {renderPaginationControls(currentPageCoupons, filteredCoupons.length, pageSizeCoupons, setPageSizeCoupons, setCurrentPageCoupons)}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* --- MODAL DETALLE PEDIDO PERSONALIZADO --- */}
      <AnimatePresence>
        {selectedCustomOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs font-sans text-left">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[#FFFDFD] rounded-3xl border border-[#FFE7F0] w-full max-w-lg overflow-hidden shadow-lg p-6 max-h-[90vh] overflow-y-auto space-y-6"
            >
              <div className="flex justify-between items-center border-b border-[#FFE7F0] pb-3">
                <h3 className="font-serif font-bold text-lg text-[#4A4A4A]">
                  Detalle del Pedido Personalizado
                </h3>
                <button
                  onClick={() => setSelectedCustomOrder(null)}
                  className="text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4 text-xs font-sans text-gray-600">
                <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 space-y-2">
                  <h4 className="font-bold text-gray-700 uppercase tracking-wider text-[10px]">Datos del Cliente</h4>
                  <p><strong className="text-gray-800">Nombre:</strong> {selectedCustomOrder.nombre_cliente}</p>
                  <p><strong className="text-gray-800">Teléfono:</strong> {selectedCustomOrder.telefono || "No especificado"}</p>
                  <p><strong className="text-gray-800">Email:</strong> {selectedCustomOrder.email || "No especificado"}</p>
                </div>

                <div className="bg-[#FFE7F0]/10 border border-[#FFE7F0] rounded-2xl p-4 space-y-2">
                  <h4 className="font-bold text-[#FF4F8B] uppercase tracking-wider text-[10px]">Especificaciones del Diseño</h4>
                  <p><strong className="text-gray-800">Producto Base:</strong> {selectedCustomOrder.tipo_producto}</p>
                  <p><strong className="text-gray-800">Colores:</strong> {selectedCustomOrder.colores || "No especificados"}</p>
                  <p><strong className="text-gray-800">Extras:</strong> {selectedCustomOrder.extras || "Ninguno"}</p>
                  <p><strong className="text-gray-800">Cantidad:</strong> x{selectedCustomOrder.cantidad}</p>
                  <p><strong className="text-gray-800">Precio Estimado:</strong> <span className="font-bold text-[#FF4F8B]">{formatCurrency(selectedCustomOrder.precio_estimado)}</span></p>
                  <p><strong className="text-gray-800">Fecha de Entrega Deseada:</strong> {selectedCustomOrder.fecha_entrega ? new Date(selectedCustomOrder.fecha_entrega).toLocaleDateString() : "No coordinada"}</p>
                </div>

                {selectedCustomOrder.descripcion && (
                  <div>
                    <h4 className="font-bold text-gray-400 uppercase tracking-wider text-[10px] mb-1">Notas del cliente</h4>
                    <p className="bg-gray-50 p-3 border border-gray-100 rounded-xl leading-relaxed text-gray-750">{selectedCustomOrder.descripcion}</p>
                  </div>
                )}

                <div className="pt-2">
                  <label className="block font-bold text-gray-400 uppercase tracking-wider text-[10px] mb-2">
                    Observaciones de la Administración (Notas internas/tiempo de entrega)
                  </label>
                  <textarea
                    rows="3"
                    value={adminNotesInput}
                    onChange={(e) => setAdminNotesInput(e.target.value)}
                    placeholder="Escribe comentarios de la cotización, tiempo de entrega o detalles de colores acordados..."
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-xs bg-white resize-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-[#FFE7F0] pt-4">
                <Button
                  variant="secondary"
                  onClick={() => setSelectedCustomOrder(null)}
                  className="py-2.5 px-4 text-xs"
                >
                  Cerrar
                </Button>
                <Button
                  variant="primary"
                  onClick={handleSaveAdminNotes}
                  className="py-2.5 px-5 text-xs"
                >
                  Guardar Observaciones
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- MODAL FORMULARIO: CREAR Y EDITAR PRODUCTO --- */}
      <AnimatePresence>
        {showFormModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs font-sans">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[#FFFDFD] rounded-3xl border border-[#FFE7F0] w-full max-w-xl overflow-hidden shadow-lg p-6 max-h-[90vh] overflow-y-auto"
            >
              <h3 className="font-serif font-bold text-xl text-[#4A4A4A] mb-4 pb-2 border-b border-[#FFE7F0]">
                {editingProduct ? 'Editar Producto' : 'Nuevo Producto'}
              </h3>

              <form onSubmit={handleSaveProduct} className="space-y-4 font-sans text-xs">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Nombre *</label>
                  <input
                    type="text"
                    placeholder="Ej. Ramo de Rosas Eternas"
                    value={formValues.nombre}
                    onChange={(e) => setFormValues(prev => ({ ...prev, nombre: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-xs bg-white"
                    disabled={saving}
                  />
                  {formErrors.nombre && <p className="text-[10px] text-red-500 mt-1">{formErrors.nombre}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Precio (₡) *</label>
                    <input
                      type="number"
                      placeholder="15000"
                      value={formValues.precio}
                      onChange={(e) => setFormValues(prev => ({ ...prev, precio: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-xs bg-white"
                      disabled={saving}
                    />
                    {formErrors.precio && <p className="text-[10px] text-red-500 mt-1">{formErrors.precio}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Categoría *</label>
                    <select
                      value={formValues.categoria_id}
                      onChange={(e) => setFormValues(prev => ({ ...prev, categoria_id: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-xs bg-white cursor-pointer"
                      disabled={saving}
                    >
                      <option value="">Selecciona categoría</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                      ))}
                    </select>
                    {formErrors.categoria_id && <p className="text-[10px] text-red-500 mt-1">{formErrors.categoria_id}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Stock disponible</label>
                    <input
                      type="number"
                      placeholder="10"
                      value={formValues.stock}
                      onChange={(e) => setFormValues(prev => ({ ...prev, stock: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-xs bg-white"
                      disabled={saving}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Visibilidad Inicial</label>
                    <select
                      value={formValues.activo ? "true" : "false"}
                      onChange={(e) => setFormValues(prev => ({ ...prev, activo: e.target.value === "true" }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-xs bg-white cursor-pointer"
                      disabled={saving}
                    >
                      <option value="true">Activo (Visible en Catálogo)</option>
                      <option value="false">Oculto (Borrador)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Descripción</label>
                  <textarea
                    placeholder="Escribe la descripción para el catálogo..."
                    rows="3"
                    value={formValues.descripcion}
                    onChange={(e) => setFormValues(prev => ({ ...prev, descripcion: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-xs bg-white resize-none"
                    disabled={saving}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                    Imagen Principal *
                  </label>
                  <div className="flex items-center gap-4">
                    {formValues.imagen_principal ? (
                      <div className="w-16 h-16 rounded-xl overflow-hidden border border-[#FFE7F0] shrink-0 bg-gray-50 relative shadow-3xs">
                        <img
                          src={getProductImage(formValues.imagen_principal)}
                          alt="Vista previa"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = "/images/logo.jpg";
                          }}
                        />
                      </div>
                    ) : (
                      <div className="w-16 h-16 rounded-xl border border-dashed border-gray-200 flex items-center justify-center shrink-0 text-gray-400 bg-gray-50">
                        <FaImage className="text-lg" />
                      </div>
                    )}
                    <div className="flex-grow">
                      <input
                        type="file"
                        accept="image/png, image/jpeg, image/jpg, image/webp"
                        onChange={handleImageUpload}
                        disabled={uploadingImage || saving}
                        className="text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-[10px] file:font-semibold file:bg-[#FFE7F0] file:text-[#FF4F8B] file:cursor-pointer hover:file:bg-[#FF4F8B] hover:file:text-white file:transition-all w-full"
                      />
                      <p className="text-[10px] text-gray-400 mt-1">Límite de 5 MB. Formatos válidos: JPG, JPEG, PNG, WEBP.</p>
                    </div>
                  </div>
                  {uploadingImage && (
                    <div className="mt-2.5 flex items-center gap-2 text-xs text-[#FF4F8B] font-semibold animate-pulse">
                      <FaSpinner className="animate-spin text-sm" />
                      <span>Subiendo imagen a Supabase Storage...</span>
                    </div>
                  )}
                  {formErrors.imagen_principal && <p className="text-[10px] text-red-500 mt-1">{formErrors.imagen_principal}</p>}
                </div>

                <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-gray-100 pt-3.5">
                  <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={formValues.destacado}
                      onChange={(e) => setFormValues(prev => ({ ...prev, destacado: e.target.checked }))}
                      className="accent-[#FF4F8B]"
                      disabled={saving}
                    />
                    <span>Destacado en Inicio</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={formValues.nuevo}
                      onChange={(e) => setFormValues(prev => ({ ...prev, nuevo: e.target.checked }))}
                      className="accent-[#FF4F8B]"
                      disabled={saving}
                    />
                    <span>Nuevo Lanzamiento</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={formValues.personalizable}
                      onChange={(e) => setFormValues(prev => ({ ...prev, personalizable: e.target.checked }))}
                      className="accent-[#FF4F8B]"
                      disabled={saving}
                    />
                    <span>Permite Personalización</span>
                  </label>
                </div>

                <div className="flex justify-end gap-3 border-t border-[#FFE7F0] pt-4 mt-6">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setShowFormModal(false)}
                    disabled={saving || uploadingImage}
                    className="py-2.5 px-5 text-xs font-semibold rounded-xl cursor-pointer"
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={saving || uploadingImage}
                    className="py-2.5 px-5 text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer"
                  >
                    {saving ? (
                      <>
                        <FaSpinner className="animate-spin text-xs" />
                        <span>Guardando...</span>
                      </>
                    ) : (
                      <>
                        <FaSave />
                        <span>{editingProduct ? 'Guardar Cambios' : 'Crear Producto'}</span>
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- CONFIRMACIÓN DIÁLOGO DE ELIMINACIÓN LÓGICA --- */}
      <AnimatePresence>
        {showDeleteConfirm !== null && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs font-sans">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl border border-[#FFE7F0] w-full max-w-sm overflow-hidden shadow-lg p-6 text-center"
            >
              <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center text-lg mx-auto mb-4 border border-rose-100">
                <FaTrash />
              </div>
              <h3 className="font-serif font-bold text-lg text-[#4A4A4A] mb-2">¿Ocultar producto?</h3>
              <p className="text-xs text-gray-500 mb-6 font-sans">
                Esta acción ocultará el producto del catálogo público. La imagen permanecerá en el servidor para conservar la integridad histórica de tus pedidos.
              </p>
              <div className="flex justify-center gap-3">
                <Button
                  variant="secondary"
                  onClick={() => setShowDeleteConfirm(null)}
                  className="py-2.5 px-5 text-xs font-semibold rounded-xl cursor-pointer"
                >
                  Cancelar
                </Button>
                <Button
                  variant="primary"
                  onClick={() => handleDeleteLogical(showDeleteConfirm)}
                  className="py-2.5 px-5 text-xs font-semibold rounded-xl bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                >
                  Confirmar
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- MODAL FORMULARIO: CREAR Y EDITAR CUPÓN --- */}
      <AnimatePresence>
        {showCouponModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs font-sans text-left">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[#FFFDFD] rounded-3xl border border-[#FFE7F0] w-full max-w-xl overflow-hidden shadow-lg p-6 max-h-[95vh] overflow-y-auto"
            >
              <h3 className="font-serif font-bold text-xl text-[#4A4A4A] mb-4 pb-2 border-b border-[#FFE7F0]">
                {editingCoupon ? 'Editar Cupón Promocional' : 'Nuevo Cupón Promocional'}
              </h3>

              <form onSubmit={handleSaveCoupon} className="space-y-4 font-sans text-xs">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Código del Cupón *</label>
                  <input
                    type="text"
                    placeholder="Ej. BIENVENIDA10"
                    value={couponFormValues.codigo}
                    onChange={(e) => setCouponFormValues(prev => ({ ...prev, codigo: e.target.value.toUpperCase() }))}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-xs bg-white font-mono tracking-wider"
                    disabled={savingCoupon}
                    required
                  />
                  {couponFormErrors.codigo && <p className="text-[10px] text-red-500 mt-1">{couponFormErrors.codigo}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Descripción</label>
                  <textarea
                    placeholder="Ej. 10% de descuento en flores para nuevos usuarios..."
                    rows="2"
                    value={couponFormValues.descripcion}
                    onChange={(e) => setCouponFormValues(prev => ({ ...prev, descripcion: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-xs bg-white resize-none"
                    disabled={savingCoupon}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Tipo de Descuento *</label>
                    <select
                      value={couponFormValues.tipo_descuento}
                      onChange={(e) => setCouponFormValues(prev => ({ ...prev, tipo_descuento: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-xs bg-white cursor-pointer"
                      disabled={savingCoupon}
                    >
                      <option value="porcentaje">Porcentaje (%)</option>
                      <option value="monto_fijo">Monto Fijo (₡)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                      Valor del Descuento *
                    </label>
                    <input
                      type="number"
                      placeholder={couponFormValues.tipo_descuento === 'porcentaje' ? '15' : '5000'}
                      value={couponFormValues.valor_descuento}
                      onChange={(e) => setCouponFormValues(prev => ({ ...prev, valor_descuento: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-xs bg-white"
                      disabled={savingCoupon}
                      required
                    />
                    {couponFormErrors.valor_descuento && <p className="text-[10px] text-red-500 mt-1">{couponFormErrors.valor_descuento}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                      Compra Mínima (₡)
                    </label>
                    <input
                      type="number"
                      placeholder="0"
                      value={couponFormValues.monto_minimo}
                      onChange={(e) => setCouponFormValues(prev => ({ ...prev, monto_minimo: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-xs bg-white"
                      disabled={savingCoupon}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                      Usos Máximos Disponibles
                    </label>
                    <input
                      type="number"
                      placeholder="Ej. 100 (Vacío para ilimitados)"
                      value={couponFormValues.usos_maximos}
                      onChange={(e) => setCouponFormValues(prev => ({ ...prev, usos_maximos: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-xs bg-white"
                      disabled={savingCoupon}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Fecha de Inicio *</label>
                    <input
                      type="date"
                      value={couponFormValues.fecha_inicio}
                      onChange={(e) => setCouponFormValues(prev => ({ ...prev, fecha_inicio: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-xs bg-white"
                      disabled={savingCoupon}
                      required
                    />
                    {couponFormErrors.fecha_inicio && <p className="text-[10px] text-red-500 mt-1">{couponFormErrors.fecha_inicio}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Fecha de Vencimiento *</label>
                    <input
                      type="date"
                      value={couponFormValues.fecha_fin}
                      onChange={(e) => setCouponFormValues(prev => ({ ...prev, fecha_fin: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-xs bg-white"
                      disabled={savingCoupon}
                      required
                    />
                    {couponFormErrors.fecha_fin && <p className="text-[10px] text-red-500 mt-1">{couponFormErrors.fecha_fin}</p>}
                  </div>
                </div>

                <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-gray-100 pt-3.5">
                  <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={couponFormValues.una_vez_por_cliente}
                      onChange={(e) => setCouponFormValues(prev => ({ ...prev, una_vez_por_cliente: e.target.checked }))}
                      className="accent-[#FF4F8B]"
                      disabled={savingCoupon}
                    />
                    <span>Un solo uso por cliente</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={couponFormValues.solo_registrados}
                      onChange={(e) => setCouponFormValues(prev => ({ ...prev, solo_registrados: e.target.checked }))}
                      className="accent-[#FF4F8B]"
                      disabled={savingCoupon}
                    />
                    <span>Solo para usuarios registrados</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={couponFormValues.activo}
                      onChange={(e) => setCouponFormValues(prev => ({ ...prev, activo: e.target.checked }))}
                      className="accent-[#FF4F8B]"
                      disabled={savingCoupon}
                    />
                    <span>Activo inicialmente</span>
                  </label>
                </div>

                <div className="flex justify-end gap-3 border-t border-[#FFE7F0] pt-4 mt-6">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setShowCouponModal(false)}
                    disabled={savingCoupon}
                    className="py-2.5 px-5 text-xs font-semibold rounded-xl cursor-pointer"
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={savingCoupon}
                    className="py-2.5 px-5 text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer"
                  >
                    {savingCoupon ? (
                      <>
                        <FaSpinner className="animate-spin text-xs" />
                        <span>Guardando...</span>
                      </>
                    ) : (
                      <>
                        <FaSave />
                        <span>{editingCoupon ? 'Guardar Cambios' : 'Crear Cupón'}</span>
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
