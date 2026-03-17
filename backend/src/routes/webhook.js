const express = require('express');
const router = express.Router();
const { WhatsAppProvider } = require('../services/whatsapp-provider');
const { processMessage } = require('../services/agent');
const {
  findClientByPhone,
  getNextServiceForClient,
  getConversationHistory,
  saveMessage,
  updateServiceStatus,
  rescheduleService,
} = require('../services/service-manager');

const whatsapp = new WhatsAppProvider();

// Webhook de Twilio — recibe mensajes entrantes de WhatsApp
router.post('/whatsapp', express.urlencoded({ extended: false }), async (req, res) => {
  try {
    const incoming = whatsapp.parseIncomingMessage(req.body);
    console.log(`[Webhook] Mensaje de ${incoming.from}: ${incoming.text}`);

    // 1. Buscar cliente por teléfono
    const client = await findClientByPhone(incoming.from);
    if (!client) {
      await whatsapp.sendMessage(
        incoming.from,
        'Hola, no tenemos su número registrado. Por favor comuníquese al número de CleanPro para registrarse.'
      );
      res.status(200).send('<Response></Response>');
      return;
    }

    // 2. Buscar servicio activo del cliente
    const service = await getNextServiceForClient(client.id);
    const serviceContext = service
      ? {
          clientName: client.nombre,
          serviceType: service.tipo_servicio,
          date: service.fecha,
          time: service.hora,
          address: service.direccion,
          notes: service.indicaciones,
        }
      : null;

    // 3. Obtener historial de conversación
    const history = service
      ? await getConversationHistory(client.id, service.id)
      : [];

    // 4. Guardar mensaje del cliente
    if (service) {
      await saveMessage(client.id, service.id, 'client', incoming.text);
    }

    // 5. Procesar con el agente
    const agentResponse = await processMessage(incoming.text, history, serviceContext);
    console.log(`[Agente] Respuesta: ${agentResponse.message}`);
    console.log(`[Agente] Acciones: ${JSON.stringify(agentResponse.actions)}`);

    // 6. Aplicar acciones detectadas
    if (service && agentResponse.actions) {
      await applyActions(service.id, client.id, agentResponse.actions);
    }

    // 7. Guardar respuesta del agente
    if (service) {
      await saveMessage(client.id, service.id, 'assistant', agentResponse.message);
    }

    // 8. Enviar respuesta al cliente
    await whatsapp.sendMessage(incoming.from, agentResponse.message);

    // Responder a Twilio con TwiML vacío (ya enviamos por API)
    res.status(200).send('<Response></Response>');
  } catch (error) {
    console.error('[Webhook] Error:', error);
    res.status(500).send('<Response></Response>');
  }
});

async function applyActions(serviceId, clientId, actions) {
  try {
    switch (actions.tipo) {
      case 'confirmar':
        await updateServiceStatus(serviceId, 'confirmado');
        break;
      case 'reprogramar':
        await rescheduleService(serviceId, {
          newDate: actions.datos?.nueva_fecha,
          newTime: actions.datos?.nueva_hora,
        });
        break;
      case 'cancelar':
        await updateServiceStatus(serviceId, 'cancelado');
        break;
      case 'escalar':
        // Notificar al dueño
        const whatsapp = new WhatsAppProvider();
        await whatsapp.sendMessage(
          process.env.OWNER_PHONE,
          `⚠️ Escalado: Cliente ID ${clientId}, Servicio ID ${serviceId}. Motivo: ${actions.datos?.motivo || 'Requiere atención manual'}`
        );
        break;
    }
  } catch (error) {
    console.error('[Acciones] Error aplicando acción:', error);
  }
}

module.exports = router;
