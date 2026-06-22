-- Flowers Crochet - Fase de Descuento de Bienvenida Automático
-- Ejecuta este script en el Editor SQL de tu panel de Supabase para agregar la nueva columna.

-- Agregar la columna 'descuento_bienvenida_aplicado' a la tabla 'pedidos' si no existe
ALTER TABLE public.pedidos ADD COLUMN IF NOT EXISTS descuento_bienvenida_aplicado BOOLEAN DEFAULT false;
