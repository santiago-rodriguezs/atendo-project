'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Servicio, EstadoServicio } from '@/lib/types';
import KanbanBoard from '../components/KanbanBoard';
import ServiceDetail from '../components/ServiceDetail';
import DayMetrics from '../components/DayMetrics';

export default function DashboardPage() {
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [selectedService, setSelectedService] = useState<Servicio | null>(null);
  const [fecha, setFecha] = useState(() => new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);

  async function fetchServicios() {
    setLoading(true);
    const { data, error } = await supabase
      .from('servicios')
      .select('*, clientes(*)')
      .eq('fecha', fecha)
      .order('hora');

    if (!error && data) {
      setServicios(data);
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchServicios();

    // Realtime subscription
    const channel = supabase
      .channel('servicios-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'servicios' },
        () => {
          fetchServicios();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fecha]);

  async function handleStatusChange(id: string, status: EstadoServicio) {
    const { error } = await supabase
      .from('servicios')
      .update({ estado: status, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (!error) {
      setServicios((prev) =>
        prev.map((s) => (s.id === id ? { ...s, estado: status } : s))
      );
      if (selectedService?.id === id) {
        setSelectedService((prev) => (prev ? { ...prev, estado: status } : null));
      }
    }
  }

  function changeDate(days: number) {
    const d = new Date(fecha);
    d.setDate(d.getDate() + days);
    setFecha(d.toISOString().split('T')[0]);
  }

  const dateFormatted = new Date(fecha + 'T12:00:00').toLocaleDateString('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Atendo</h1>
            <p className="text-sm text-gray-500">Panel de control</p>
          </div>

          {/* Date navigation */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => changeDate(-1)}
              className="p-2 hover:bg-gray-100 rounded-lg text-gray-600"
            >
              &larr;
            </button>
            <div className="text-center">
              <p className="font-semibold text-gray-900 capitalize">{dateFormatted}</p>
              <input
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                className="text-xs text-gray-400 bg-transparent"
              />
            </div>
            <button
              onClick={() => changeDate(1)}
              className="p-2 hover:bg-gray-100 rounded-lg text-gray-600"
            >
              &rarr;
            </button>
          </div>

          <button
            onClick={() => setFecha(new Date().toISOString().split('T')[0])}
            className="text-sm px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800"
          >
            Hoy
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Metrics */}
        <DayMetrics servicios={servicios} />

        {/* Kanban */}
        {loading ? (
          <div className="text-center py-12 text-gray-400">Cargando servicios...</div>
        ) : (
          <KanbanBoard
            servicios={servicios}
            onServiceClick={setSelectedService}
          />
        )}
      </main>

      {/* Service Detail Modal */}
      {selectedService && (
        <ServiceDetail
          servicio={selectedService}
          onClose={() => setSelectedService(null)}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
}
