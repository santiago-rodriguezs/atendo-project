'use client';

import { Servicio } from '@/lib/types';

interface DayMetricsProps {
  servicios: Servicio[];
}

export default function DayMetrics({ servicios }: DayMetricsProps) {
  const total = servicios.length;
  const confirmados = servicios.filter((s) => s.estado === 'confirmado').length;
  const pendientes = servicios.filter((s) => s.estado === 'pendiente').length;
  const completados = servicios.filter((s) => s.estado === 'completado').length;
  const enCurso = servicios.filter((s) => s.estado === 'en_curso').length;
  const ingresos = servicios
    .filter((s) => s.estado !== 'cancelado')
    .reduce((sum, s) => sum + (s.precio_estimado || 0), 0);

  const metrics = [
    { label: 'Total', value: total, color: 'text-gray-900' },
    { label: 'Pendientes', value: pendientes, color: 'text-yellow-600' },
    { label: 'Confirmados', value: confirmados, color: 'text-blue-600' },
    { label: 'En curso', value: enCurso, color: 'text-orange-600' },
    { label: 'Completados', value: completados, color: 'text-green-600' },
    { label: 'Ingresos est.', value: `$${ingresos.toLocaleString()}`, color: 'text-gray-900' },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
      {metrics.map((m) => (
        <div key={m.label} className="bg-white rounded-xl border p-4">
          <p className="text-xs text-gray-500">{m.label}</p>
          <p className={`text-2xl font-bold ${m.color}`}>{m.value}</p>
        </div>
      ))}
    </div>
  );
}
