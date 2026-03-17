'use client';

import { Servicio, EstadoServicio, ESTADO_CONFIG } from '@/lib/types';
import ServiceCard from './ServiceCard';

interface KanbanBoardProps {
  servicios: Servicio[];
  onServiceClick: (servicio: Servicio) => void;
}

const COLUMNS: EstadoServicio[] = ['pendiente', 'confirmado', 'en_curso', 'completado'];

export default function KanbanBoard({ servicios, onServiceClick }: KanbanBoardProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {COLUMNS.map((estado) => {
        const config = ESTADO_CONFIG[estado];
        const columnServices = servicios.filter((s) => s.estado === estado);

        return (
          <div key={estado} className="bg-gray-50 rounded-xl p-4 min-h-[300px]">
            <div className="flex items-center justify-between mb-4">
              <h2 className={`font-semibold ${config.color}`}>{config.label}</h2>
              <span className="text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded-full">
                {columnServices.length}
              </span>
            </div>

            <div className="space-y-3">
              {columnServices.map((servicio) => (
                <ServiceCard
                  key={servicio.id}
                  servicio={servicio}
                  onClick={onServiceClick}
                />
              ))}

              {columnServices.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-8">
                  Sin servicios
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
