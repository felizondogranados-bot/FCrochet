-- Flowers Crochet - Fase 3.2: Sistema de Cupones y Descuentos
-- Ejecuta este script en el Editor SQL de tu panel de Supabase para crear la tabla de cupones y configurar las políticas.

-- 1. Crear tabla de cupones
CREATE TABLE IF NOT EXISTS public.cupones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo TEXT UNIQUE NOT NULL,
  descripcion TEXT,
  tipo_descuento TEXT NOT NULL, -- 'porcentaje' | 'monto_fijo'
  valor_descuento NUMERIC(10,2) NOT NULL CHECK (valor_descuento > 0),
  monto_minimo NUMERIC(10,2) DEFAULT 0 CHECK (monto_minimo >= 0),
  una_vez_por_cliente BOOLEAN DEFAULT false,
  solo_registrados BOOLEAN DEFAULT false,
  fecha_inicio DATE NOT NULL,
  fecha_fin DATE NOT NULL,
  usos_maximos INTEGER CHECK (usos_maximos > 0),
  usos_actuales INTEGER DEFAULT 0 CHECK (usos_actuales >= 0),
  activo BOOLEAN DEFAULT true,
  eliminado BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  
  -- Columnas de extensibilidad futura
  categoria_limite_id INTEGER,
  producto_limite_id INTEGER,
  es_automatico BOOLEAN DEFAULT false,
  
  CONSTRAINT check_fechas CHECK (fecha_inicio <= fecha_fin)
);

-- 2. Alterar tabla pedidos para agregar codigo_cupon
ALTER TABLE public.pedidos ADD COLUMN IF NOT EXISTS codigo_cupon TEXT;

-- 3. Habilitar Row Level Security (RLS)
ALTER TABLE public.cupones ENABLE ROW LEVEL SECURITY;

-- 4. Conceder permisos de seleccion y operacion generales en la tabla a anon y authenticated (sin CLS)
GRANT SELECT ON public.cupones TO anon, authenticated;

-- 5. Crear politicas de RLS para lectura y escritura
DROP POLICY IF EXISTS "Permitir lectura publica de cupones" ON public.cupones;
CREATE POLICY "Permitir lectura publica de cupones" ON public.cupones
  FOR SELECT USING (eliminado = false);

DROP POLICY IF EXISTS "Permitir escritura solo a administradores" ON public.cupones;
CREATE POLICY "Permitir escritura solo a administradores" ON public.cupones
  FOR ALL USING (
    (EXISTS (
      SELECT 1 FROM public.perfiles 
      WHERE perfiles.id = auth.uid() AND perfiles.rol = 'administrador'
    )) OR
    (auth.jwt() ->> 'email' = 'flowerscrochet@gmail.com') OR
    (auth.jwt() ->> 'email' = 'flowersscrochet@gmail.com')
  );

-- 6. Funcion segura para que los administradores puedan consultar todas las columnas (SECURITY DEFINER)
CREATE OR REPLACE FUNCTION public.get_coupons_admin()
RETURNS SETOF public.cupones
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Validar si el que ejecuta es administrador
  IF EXISTS (
    SELECT 1 FROM public.perfiles 
    WHERE perfiles.id = auth.uid() AND perfiles.rol = 'administrador'
  ) OR auth.jwt() ->> 'email' = 'flowerscrochet@gmail.com' OR auth.jwt() ->> 'email' = 'flowersscrochet@gmail.com' THEN
    RETURN QUERY SELECT * FROM public.cupones WHERE eliminado = false ORDER BY created_at DESC;
  ELSE
    RAISE EXCEPTION 'No tienes permisos de administrador para consultar esta informacion.';
  END IF;
END;
$$;

-- 7. Funcion segura para incrementar los usos de forma atomica previniendo condiciones de carrera
CREATE OR REPLACE FUNCTION public.increment_coupon_uses_safe(coupon_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.cupones
  SET usos_actuales = usos_actuales + 1
  WHERE id = coupon_id 
    AND (usos_maximos IS NULL OR usos_actuales < usos_maximos)
    AND activo = true
    AND eliminado = false;
    
  RETURN FOUND; -- Retorna true si se incremento el uso, false si estaba agotado o inactivo
END;
$$;

-- 8. Funcion segura para liberar la reserva del cupón si la compra posterior falla
CREATE OR REPLACE FUNCTION public.decrement_coupon_uses(coupon_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.cupones
  SET usos_actuales = GREATEST(0, usos_actuales - 1)
  WHERE id = coupon_id;
END;
$$;
