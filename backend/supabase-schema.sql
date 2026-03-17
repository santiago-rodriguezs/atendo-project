-- Ejecutar en Supabase SQL Editor

-- Clientes
CREATE TABLE clientes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nombre TEXT NOT NULL,
  telefono TEXT UNIQUE NOT NULL,
  email TEXT,
  direccion TEXT,
  coordenadas POINT,
  notas TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Equipos
CREATE TABLE equipos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nombre TEXT NOT NULL,
  miembros TEXT[],
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Servicios
CREATE TABLE servicios (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  cliente_id UUID REFERENCES clientes(id) ON DELETE CASCADE,
  equipo_id UUID REFERENCES equipos(id) ON DELETE SET NULL,
  tipo_servicio TEXT NOT NULL,
  fecha DATE NOT NULL,
  hora TIME,
  direccion TEXT,
  coordenadas POINT,
  indicaciones TEXT,
  estado TEXT DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'confirmado', 'en_curso', 'completado', 'cancelado')),
  precio_estimado NUMERIC(10,2),
  valoracion INTEGER CHECK (valoracion BETWEEN 1 AND 5),
  comentario_valoracion TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Conversaciones
CREATE TABLE conversaciones (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  cliente_id UUID REFERENCES clientes(id) ON DELETE CASCADE,
  servicio_id UUID REFERENCES servicios(id) ON DELETE CASCADE,
  mensajes JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Notificaciones
CREATE TABLE notificaciones (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tipo TEXT NOT NULL,
  destinatario TEXT NOT NULL,
  contenido TEXT NOT NULL,
  enviada BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Índices para queries frecuentes
CREATE INDEX idx_servicios_fecha ON servicios(fecha);
CREATE INDEX idx_servicios_estado ON servicios(estado);
CREATE INDEX idx_servicios_cliente ON servicios(cliente_id);
CREATE INDEX idx_clientes_telefono ON clientes(telefono);
CREATE INDEX idx_conversaciones_cliente_servicio ON conversaciones(cliente_id, servicio_id);

-- Habilitar realtime para el dashboard
ALTER PUBLICATION supabase_realtime ADD TABLE servicios;
ALTER PUBLICATION supabase_realtime ADD TABLE conversaciones;

-- Datos de prueba para la POC
INSERT INTO clientes (nombre, telefono, direccion) VALUES
  ('María López', '+5491155551234', 'Av. Rivadavia 4520, CABA'),
  ('Roberto Gómez', '+5491155555678', 'Juncal 1200, CABA'),
  ('Estudio Jurídico AR', '+5491155559012', 'Florida 350 Piso 8, CABA');

INSERT INTO equipos (nombre, miembros) VALUES
  ('Equipo A', ARRAY['Carlos', 'Ana']),
  ('Equipo B', ARRAY['Diego', 'Laura']),
  ('Equipo C', ARRAY['Martín']);

-- Servicios de ejemplo para mañana (ajustar fecha manualmente)
-- INSERT INTO servicios (cliente_id, tipo_servicio, fecha, hora, direccion, estado) VALUES
--   ((SELECT id FROM clientes WHERE nombre = 'María López'), 'Limpieza de obra + Vidrios', '2026-03-17', '10:00', 'Av. Rivadavia 4520, CABA', 'pendiente'),
--   ((SELECT id FROM clientes WHERE nombre = 'Roberto Gómez'), 'Limpieza de obra', '2026-03-17', '14:00', 'Juncal 1200, CABA', 'pendiente'),
--   ((SELECT id FROM clientes WHERE nombre = 'Estudio Jurídico AR'), 'Limpieza integral', '2026-03-17', '16:00', 'Florida 350 Piso 8, CABA', 'pendiente');
