export interface Cliente {
  id: string;
  nombre: string;
  telefono: string;
  email: string | null;
  direccion: string | null;
  notas: string | null;
  created_at: string;
}

export interface Equipo {
  id: string;
  nombre: string;
  miembros: string[];
  activo: boolean;
  created_at: string;
}

export interface Servicio {
  id: string;
  cliente_id: string;
  equipo_id: string | null;
  tipo_servicio: string;
  fecha: string;
  hora: string | null;
  direccion: string | null;
  indicaciones: string | null;
  estado: 'pendiente' | 'confirmado' | 'en_curso' | 'completado' | 'cancelado';
  precio_estimado: number | null;
  valoracion: number | null;
  comentario_valoracion: string | null;
  created_at: string;
  updated_at: string;
  clientes?: Cliente;
}

export interface Conversacion {
  id: string;
  cliente_id: string;
  servicio_id: string;
  mensajes: Mensaje[];
  created_at: string;
}

export interface Mensaje {
  role: 'client' | 'assistant';
  content: string;
  timestamp: string;
}

export type EstadoServicio = Servicio['estado'];

export const ESTADO_CONFIG: Record<EstadoServicio, { label: string; color: string; bg: string }> = {
  pendiente: { label: 'Pendiente', color: 'text-yellow-700', bg: 'bg-yellow-50 border-yellow-200' },
  confirmado: { label: 'Confirmado', color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200' },
  en_curso: { label: 'En curso', color: 'text-orange-700', bg: 'bg-orange-50 border-orange-200' },
  completado: { label: 'Completado', color: 'text-green-700', bg: 'bg-green-50 border-green-200' },
  cancelado: { label: 'Cancelado', color: 'text-red-700', bg: 'bg-red-50 border-red-200' },
};
