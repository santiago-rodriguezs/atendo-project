const Anthropic = require('@anthropic-ai/sdk');

const anthropic = new Anthropic();

const SYSTEM_PROMPT = `Sos el asistente virtual de CleanPro, una empresa de servicios de limpieza.
Tu rol es coordinar servicios con los clientes por WhatsApp de forma amable y profesional.

Tus capacidades:
- Confirmar servicios agendados para el día siguiente
- Registrar cambios de horario, dirección o tipo de servicio
- Procesar cancelaciones
- Agregar servicios adicionales a un turno existente
- Enviar recordatorios el día del servicio
- Pedir valoración post-servicio

Reglas:
- Hablá en español argentino, de forma amable pero concisa
- Usá "usted" salvo que el cliente tutee primero
- Si el pedido es inusual, hay un reclamo, o no podés resolver, respondé con [ESCALAR] al inicio del mensaje
- Siempre confirmá los cambios resumiendo lo que quedó agendado
- No inventes información sobre precios ni disponibilidad

Respondé SOLO con el mensaje para el cliente. No incluyas metadatos ni explicaciones.

Además, al final de tu respuesta, en una línea separada, incluí un JSON con las acciones detectadas:
[ACCIONES]: {"tipo": "confirmar|reprogramar|cancelar|agregar_servicio|consulta|escalar", "datos": {}}

Ejemplos de datos:
- reprogramar: {"nueva_hora": "10:00", "nueva_fecha": null}
- agregar_servicio: {"servicio": "limpieza de vidrios"}
- cancelar: {"motivo": "..."}
- confirmar: {}
`;

async function processMessage(clientMessage, conversationHistory, serviceContext) {
  const contextMessage = serviceContext
    ? `[CONTEXTO DEL SERVICIO]\nCliente: ${serviceContext.clientName}\nServicio: ${serviceContext.serviceType}\nFecha: ${serviceContext.date}\nHora: ${serviceContext.time}\nDirección: ${serviceContext.address}\nIndicaciones: ${serviceContext.notes || 'ninguna'}\n\n`
    : '';

  const messages = [
    ...conversationHistory,
    { role: 'user', content: contextMessage + clientMessage },
  ];

  const response = await anthropic.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 500,
    system: SYSTEM_PROMPT,
    messages,
  });

  const fullResponse = response.content[0].text;

  // Separar mensaje del cliente de las acciones
  const actionMatch = fullResponse.match(/\[ACCIONES\]:\s*(\{.*\})/s);
  let actions = null;
  let clientResponse = fullResponse;

  if (actionMatch) {
    try {
      actions = JSON.parse(actionMatch[1]);
      clientResponse = fullResponse.replace(/\[ACCIONES\]:\s*\{.*\}/s, '').trim();
    } catch {
      // Si falla el parse, mandamos el mensaje completo sin acciones
    }
  }

  return {
    message: clientResponse,
    actions,
    usage: response.usage,
  };
}

// Genera mensaje proactivo de confirmación D-1
async function generateConfirmationMessage(service) {
  const prompt = `Generá un mensaje corto y amable para confirmar este servicio de mañana:
Cliente: ${service.client_name}
Servicio: ${service.service_type}
Dirección: ${service.address}
Hora: ${service.time}

El mensaje debe pedir confirmación al cliente.`;

  const response = await anthropic.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 300,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: prompt }],
  });

  return response.content[0].text.replace(/\[ACCIONES\]:\s*\{.*\}/s, '').trim();
}

module.exports = { processMessage, generateConfirmationMessage };
