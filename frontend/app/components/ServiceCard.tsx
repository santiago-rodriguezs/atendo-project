'use client';

import { Servicio, ESTADO_CONFIG } from '@/lib/types';

interface ServiceCardProps {
  servicio: Servicio;
  onClick: (servicio: Servicio) => void;
}

export default function ServiceCard({ servicio, onClick }: ServiceCardProps) {
  const config = ESTADO_CONFIG[servicio.estado];

  return (
    <div
      onClick={() => onClick(servicio)}
      className={`p-4 rounded-lg border cursor-pointer hover:shadow-md transition-shadow ${config.bg}`}
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-semibold text-gray-900 truncate">
          {servicio.clientes?.nombre || 'Cliente'}
        </h3>
        {servicio.hora && (
          <span className="text-sm font-mono text-gray-600 ml-2 shrink-0">
            {servicio.hora.slice(0, 5)}
          </span>
        )}
      </div>

      <p className="text-sm text-gray-600 mb-1">{servicio.tipo_servicio}</p>

      {servicio.direccion && (
        <p className="text-xs text-gray-500 truncate">{servicio.direccion}</p>
      )}

      <div className="flex justify-between items-center mt-3">
        <span className={`text-xs font-medium px-2 py-1 rounded-full ${config.color} ${config.bg}`}>
          {config.label}
        </span>
        {servicio.precio_estimado && (
          <span className="text-xs text-gray-500">
            ${servicio.precio_estimado.toLocaleString()}
          </span>
        )}
      </div>
    </div>
  );
}
