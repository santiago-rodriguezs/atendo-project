const express = require('express');
const router = express.Router();
const { supabase } = require('../config/supabase');

// === CLIENTES ===

router.get('/clientes', async (req, res) => {
  const { data, error } = await supabase
    .from('clientes')
    .select('*')
    .order('nombre');

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

router.post('/clientes', async (req, res) => {
  const { data, error } = await supabase
    .from('clientes')
    .insert(req.body)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
});

// === SERVICIOS ===

router.get('/servicios', async (req, res) => {
  const { fecha, estado, equipo_id } = req.query;
  let query = supabase.from('servicios').select('*, clientes(*)');

  if (fecha) query = query.eq('fecha', fecha);
  if (estado) query = query.eq('estado', estado);
  if (equipo_id) query = query.eq('equipo_id', equipo_id);

  const { data, error } = await query.order('hora');
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

router.post('/servicios', async (req, res) => {
  const { data, error } = await supabase
    .from('servicios')
    .insert({ ...req.body, created_at: new Date().toISOString() })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
});

router.patch('/servicios/:id', async (req, res) => {
  const { data, error } = await supabase
    .from('servicios')
    .update({ ...req.body, updated_at: new Date().toISOString() })
    .eq('id', req.params.id)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// === EQUIPOS ===

router.get('/equipos', async (req, res) => {
  const { data, error } = await supabase
    .from('equipos')
    .select('*')
    .order('nombre');

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// === CONVERSACIONES ===

router.get('/conversaciones/:clienteId/:servicioId', async (req, res) => {
  const { data, error } = await supabase
    .from('conversaciones')
    .select('*')
    .eq('cliente_id', req.params.clienteId)
    .eq('servicio_id', req.params.servicioId)
    .single();

  if (error && error.code !== 'PGRST116') {
    return res.status(500).json({ error: error.message });
  }
  res.json(data || { mensajes: [] });
});

// === MÉTRICAS ===

router.get('/metricas/dia', async (req, res) => {
  const fecha = req.query.fecha || new Date().toISOString().split('T')[0];

  const { data, error } = await supabase
    .from('servicios')
    .select('estado')
    .eq('fecha', fecha);

  if (error) return res.status(500).json({ error: error.message });

  const metricas = {
    total: data.length,
    pendientes: data.filter((s) => s.estado === 'pendiente').length,
    confirmados: data.filter((s) => s.estado === 'confirmado').length,
    en_curso: data.filter((s) => s.estado === 'en_curso').length,
    completados: data.filter((s) => s.estado === 'completado').length,
    cancelados: data.filter((s) => s.estado === 'cancelado').length,
  };

  res.json(metricas);
});

module.exports = router;
