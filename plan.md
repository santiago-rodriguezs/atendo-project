# Plan de Implementación — Juani Agent

## Resumen

Agente conversacional de IA para servicios de limpieza que:
1. Coordina clientes por WhatsApp (confirmaciones, reprogramaciones, recordatorios, feedback)
2. Dashboard visual para organizar equipos, agenda diaria y rutas optimizadas

---

## Stack Técnico

| Componente | Tecnología | Notas |
|---|---|---|
| Canal de comunicación | **POC:** Twilio Sandbox WhatsApp → **Prod:** Meta Cloud API | Twilio sandbox gratis para dev, migrar a Meta para producción |
| Motor conversacional | Claude API (Haiku) | ~$2-5/mes para POC |
| Frontend dashboard | React + Tailwind CSS + Vite | Gratis |
| Base de datos | Supabase (free tier) | 500MB, realtime incluido |
| Mapa y rutas | Leaflet + OpenStreetMap → Google Maps en prod | $0 en POC |
| Orquestación / cron | node-cron (en backend) | Sin dependencias externas |
| Backend API | Node.js + Express | Gratis |
| Deploy | Vercel (frontend) + Railway (backend) | Free tiers |

### Estrategia de migración Twilio → Meta Cloud API
- Abstraer la capa de mensajería en un servicio (`WhatsAppProvider`)
- Twilio y Meta comparten estructura similar (webhooks + REST API)
- Al migrar solo se cambia el provider, sin tocar lógica del agente

---

## Fase 1 — Semanas 1-3: MVP (Agente + Agenda básica)

### Semana 1: Infraestructura y base de datos

- [ ] Diseño del modelo de datos (clientes, servicios, equipos, conversaciones)
- [ ] Setup Supabase: tablas, RLS, funciones
- [ ] Setup proyecto backend (Node.js + API REST)
- [ ] Setup proyecto frontend (React + Tailwind + Vite)
- [ ] Integración WhatsApp Business API (sandbox/test)
- [ ] Flujo básico: recibir y enviar mensajes por WhatsApp

### Semana 2: Agente conversacional

- [ ] Diseño de prompts del agente (confirmación, reprogramación, cancelación, escalado)
- [ ] Integración Claude API como motor conversacional
- [ ] Lógica de confirmación proactiva: envío automático de mensajes D-1
- [ ] Parsing de respuestas del cliente (cambio horario, agregar servicio, cancelar)
- [ ] Actualización automática de la agenda en base de datos
- [ ] Escalado inteligente: detección de casos que requieren intervención humana
- [ ] Registro de historial de conversaciones por cliente

### Semana 3: Dashboard básico

- [ ] Vista de agenda diaria (tarjetas por servicio)
- [ ] Vista Kanban: columnas Pendiente / Confirmado / En curso / Completado
- [ ] Actualización en tiempo real (Supabase realtime subscriptions)
- [ ] Detalle de servicio: cliente, dirección, tipo, indicaciones, historial de chat
- [ ] CRUD de clientes y servicios
- [ ] Login básico (auth de Supabase)

**Entregable Fase 1:** Agente funcional que confirma servicios por WhatsApp + dashboard con agenda diaria y Kanban.

---

## Fase 2 — Semanas 4-5: Mapa + Equipos

### Semana 4: Vista de mapa

- [ ] Integración Google Maps API en el dashboard
- [ ] Geocodificación de direcciones de servicios
- [ ] Plotear servicios del día en mapa, coloreados por equipo
- [ ] Vista de ruta por equipo en el mapa
- [ ] CRUD de equipos de trabajo

### Semana 5: Asignación inteligente

- [ ] Drag & drop para asignar servicios a equipos
- [ ] Algoritmo de sugerencia de agrupación por cercanía geográfica
- [ ] Vista semanal de la agenda
- [ ] Filtros: por equipo, zona, tipo de servicio, estado

**Entregable Fase 2:** Mapa interactivo con servicios y rutas por equipo. Asignación drag & drop con sugerencia automática.

---

## Fase 3 — Semanas 6-8: Notificaciones + Optimización

### Semana 6: Sistema de notificaciones

- [ ] Recordatorio automático D-1 al cliente (noche anterior)
- [ ] Aviso al equipo: ruta del día con direcciones, horarios e indicaciones
- [ ] Notificación "en camino" al cliente con ETA
- [ ] Encuesta post-servicio (1-5 estrellas + comentario)

### Semana 7: Alertas y optimización de rutas

- [ ] Alertas al dueño: problemas reportados, servicios sin confirmar, equipos retrasados
- [ ] Optimización de rutas con Google Maps Directions API
- [ ] Recalcular ruta si hay cambios de último momento

### Semana 8: Métricas y ajustes

- [ ] Dashboard de métricas: servicios/día, tasa confirmación, ingresos estimados, performance por equipo
- [ ] Reportes exportables
- [ ] Testing end-to-end con datos reales
- [ ] Ajustes basados en feedback de uso real
- [ ] Documentación de operación

**Entregable Fase 3:** Sistema completo con notificaciones, rutas optimizadas y métricas.

---

## Modelo de datos (esquema inicial)

```
clientes
  - id, nombre, telefono, email, direccion, coordenadas, notas, created_at

equipos
  - id, nombre, miembros, activo

servicios
  - id, cliente_id, equipo_id, tipo_servicio, fecha, hora, direccion, coordenadas,
    indicaciones, estado (pendiente/confirmado/en_curso/completado/cancelado),
    precio_estimado, valoracion, created_at

conversaciones
  - id, cliente_id, servicio_id, mensajes (jsonb), created_at

notificaciones
  - id, tipo, destinatario, contenido, enviada, created_at
```

---

## Flujo del Agente (lógica principal)

```
1. Cron D-1 (tarde/noche):
   → Obtener servicios de mañana
   → Para cada servicio pendiente: enviar mensaje de confirmación via WhatsApp

2. Cliente responde:
   → Claude API parsea la respuesta
   → Si confirma → actualizar estado a "confirmado"
   → Si reprograma → actualizar fecha/hora, confirmar con cliente
   → Si cancela → actualizar estado, liberar slot
   → Si agrega servicio → crear nuevo registro, confirmar
   → Si no se entiende o es reclamo → escalar al dueño

3. Día del servicio:
   → Recordatorio matutino al cliente
   → Notificación "en camino" cuando equipo sale
   → Post-servicio: pedir valoración
```

---

## Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| WhatsApp banea por spam | Respetar rate limits, usar templates aprobados, opt-in de clientes |
| Cliente no responde | Reintentar 1 vez, luego escalar al dueño |
| Agente malinterpreta | Pedir confirmación antes de aplicar cambios, escalado fácil |
| Latencia de Claude API | Cache de respuestas comunes, timeout con fallback |

---

## KPIs objetivo

- Reducción 80% tiempo de coordinación (de 2-3hs a ~30min)
- +25% capacidad operativa (más servicios/día por equipo)
- 0 servicios olvidados
- Disponibilidad 24/7 para clientes
- Tasa de confirmación automática >85%
