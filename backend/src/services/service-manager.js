const { supabase } = require('../config/supabase');

// Obtener servicios de mañana pendientes de confirmación
async function getTomorrowPendingServices() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dateStr = tomorrow.toISOString().split('T')[0];

  const { data, error } = await supabase
    .from('servicios')
    .select('*, clientes(*)')
    .eq('fecha', dateStr)
    .eq('estado', 'pendiente');

  if (error) throw error;
  return data;
}

// Actualizar estado de un servicio
async function updateServiceStatus(serviceId, status) {
  const { data, error } = await supabase
    .from('servicios')
    .update({ estado: status, updated_at: new Date().toISOString() })
    .eq('id', serviceId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Reprogramar servicio
async function rescheduleService(serviceId, { newDate, newTime }) {
  const updates = { updated_at: new Date().toISOString() };
  if (newDate) updates.fecha = newDate;
  if (newTime) updates.hora = newTime;

  const { data, error } = await supabase
    .from('servicios')
    .update(updates)
    .eq('id', serviceId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Agregar servicio adicional
async function addService(clientId, serviceData) {
  const { data, error } = await supabase
    .from('servicios')
    .insert({
      cliente_id: clientId,
      ...serviceData,
      estado: 'confirmado',
      created_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Guardar mensaje en historial de conversación
async function saveMessage(clientId, serviceId, role, content) {
  const { data: existing } = await supabase
    .from('conversaciones')
    .select('*')
    .eq('cliente_id', clientId)
    .eq('servicio_id', serviceId)
    .single();

  const newMessage = { role, content, timestamp: new Date().toISOString() };

  if (existing) {
    const messages = [...(existing.mensajes || []), newMessage];
    const { error } = await supabase
      .from('conversaciones')
      .update({ mensajes: messages })
      .eq('id', existing.id);
    if (error) throw error;
  } else {
    const { error } = await supabase
      .from('conversaciones')
      .insert({
        cliente_id: clientId,
        servicio_id: serviceId,
        mensajes: [newMessage],
        created_at: new Date().toISOString(),
      });
    if (error) throw error;
  }
}

// Buscar cliente por teléfono
async function findClientByPhone(phone) {
  const cleanPhone = phone.replace('whatsapp:', '');
  const { data, error } = await supabase
    .from('clientes')
    .select('*')
    .eq('telefono', cleanPhone)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

// Obtener servicio activo más próximo de un cliente
async function getNextServiceForClient(clientId) {
  const today = new Date().toISOString().split('T')[0];

  const { data, error } = await supabase
    .from('servicios')
    .select('*')
    .eq('cliente_id', clientId)
    .gte('fecha', today)
    .in('estado', ['pendiente', 'confirmado'])
    .order('fecha', { ascending: true })
    .order('hora', { ascending: true })
    .limit(1)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

// Obtener historial de conversación para contexto del agente
async function getConversationHistory(clientId, serviceId) {
  const { data, error } = await supabase
    .from('conversaciones')
    .select('mensajes')
    .eq('cliente_id', clientId)
    .eq('servicio_id', serviceId)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  if (!data || !data.mensajes) return [];

  return data.mensajes.map((m) => ({
    role: m.role === 'client' ? 'user' : 'assistant',
    content: m.content,
  }));
}

module.exports = {
  getTomorrowPendingServices,
  updateServiceStatus,
  rescheduleService,
  addService,
  saveMessage,
  findClientByPhone,
  getNextServiceForClient,
  getConversationHistory,
};
