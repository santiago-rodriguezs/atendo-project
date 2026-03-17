'use client';

import { useEffect, useState } from 'react';
import { Servicio, Mensaje, ESTADO_CONFIG, EstadoServicio } from '@/lib/types';
import { supabase } from '@/lib/supabase';

interface ServiceDetailProps {
  servicio: Servicio;
  onClose: () => void;
  onStatusChange: (id: string, status: EstadoServicio) => void;
}

export default function ServiceDetail({ servicio, onClose, onStatusChange }: ServiceDetailProps) {
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [loading, setLoading] = useState(true);
  const config = ESTADO_CONFIG[servicio.estado];

  useEffect(() => {
    async function fetchMessages() {
      const { data } = await supabase
        .from('conversaciones')
        .select('mensajes')
        .eq('servicio_id', servicio.id)
        .single();

      if (data?.mensajes) {
        setMensajes(data.mensajes);
      }
      setLoading(false);
    }
    fetchMessages();
  }, [servicio.id]);

  const statusOptions: EstadoServicio[] = ['pendiente', 'confirmado', 'en_curso', 'completado', 'cancelado'];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {servicio.clientes?.nombre}
              </h2>
              <p className="text-gray-500">{servicio.tipo_servicio}</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
            >
              &times;
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="p-6 border-b space-y-3">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-gray-500">Fecha</span>
              <p className="font-medium">{servicio.fecha}</p>
            </div>
            <div>
              <span className="text-gray-500">Hora</span>
              <p className="font-medium">{servicio.hora?.slice(0, 5) || '-'}</p>
            </div>
            <div className="col-span-2">
              <span className="text-gray-500">Dirección</span>
              <p className="font-medium">{servicio.direccion || '-'}</p>
            </div>
            {servicio.indicaciones && (
              <div className="col-span-2">
                <span className="text-gray-500">Indicaciones</span>
                <p className="font-medium">{servicio.indicaciones}</p>
              </div>
            )}
          </div>

          {/* Status change */}
          <div>
            <span className="text-gray-500 text-sm">Estado</span>
            <div className="flex gap-2 mt-1 flex-wrap">
              {statusOptions.map((status) => {
                const sc = ESTADO_CONFIG[status];
                return (
                  <button
                    key={status}
                    onClick={() => onStatusChange(servicio.id, status)}
                    className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                      servicio.estado === status
                        ? `${sc.bg} ${sc.color} font-semibold`
                        : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {sc.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Chat history */}
        <div className="p-6 flex-1 overflow-y-auto">
          <h3 className="text-sm font-semibold text-gray-500 mb-3">Conversación</h3>
          {loading ? (
            <p className="text-sm text-gray-400">Cargando...</p>
          ) : mensajes.length === 0 ? (
            <p className="text-sm text-gray-400">Sin mensajes aún</p>
          ) : (
            <div className="space-y-3">
              {mensajes.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.role === 'assistant' ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`max-w-[80%] px-3 py-2 rounded-lg text-sm ${
                      msg.role === 'assistant'
                        ? 'bg-gray-100 text-gray-800'
                        : 'bg-blue-500 text-white'
                    }`}
                  >
                    {msg.content}
                    <div className={`text-[10px] mt-1 ${
                      msg.role === 'assistant' ? 'text-gray-400' : 'text-blue-200'
                    }`}>
                      {new Date(msg.timestamp).toLocaleTimeString('es-AR', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
