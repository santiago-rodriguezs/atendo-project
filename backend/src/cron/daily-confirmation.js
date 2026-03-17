const cron = require('node-cron');
const { getTomorrowPendingServices } = require('../services/service-manager');
const { generateConfirmationMessage } = require('../services/agent');
const { WhatsAppProvider } = require('../services/whatsapp-provider');
const { saveMessage } = require('../services/service-manager');

const whatsapp = new WhatsAppProvider();

// Envía confirmaciones a clientes del día siguiente — corre todos los días a las 18:00
function startDailyConfirmationCron() {
  cron.schedule('0 18 * * *', async () => {
    console.log('[Cron] Iniciando confirmaciones D-1...');

    try {
      const services = await getTomorrowPendingServices();
      console.log(`[Cron] ${services.length} servicios pendientes para mañana`);

      for (const service of services) {
        try {
          const message = await generateConfirmationMessage({
            client_name: service.clientes.nombre,
            service_type: service.tipo_servicio,
            address: service.direccion,
            time: service.hora,
          });

          const phone = `whatsapp:${service.clientes.telefono}`;
          await whatsapp.sendMessage(phone, message);
          await saveMessage(service.cliente_id, service.id, 'assistant', message);

          console.log(`[Cron] Confirmación enviada a ${service.clientes.nombre}`);

          // Pequeña pausa entre mensajes para no saturar
          await new Promise((resolve) => setTimeout(resolve, 2000));
        } catch (err) {
          console.error(`[Cron] Error con servicio ${service.id}:`, err.message);
        }
      }

      console.log('[Cron] Confirmaciones D-1 completadas');
    } catch (error) {
      console.error('[Cron] Error general:', error);
    }
  });

  console.log('[Cron] Confirmación D-1 programada para las 18:00 todos los días');
}

module.exports = { startDailyConfirmationCron };
