const twilio = require('twilio');

// Abstracción de WhatsApp provider para facilitar migración Twilio → Meta Cloud API
class WhatsAppProvider {
  constructor() {
    this.client = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
    this.fromNumber = process.env.TWILIO_WHATSAPP_NUMBER;
  }

  async sendMessage(to, body) {
    const message = await this.client.messages.create({
      from: this.fromNumber,
      to: to.startsWith('whatsapp:') ? to : `whatsapp:${to}`,
      body,
    });
    console.log(`[WhatsApp] Mensaje enviado a ${to}: ${message.sid}`);
    return message;
  }

  // Valida que el webhook viene de Twilio
  validateWebhook(req) {
    const signature = req.headers['x-twilio-signature'];
    const url = `${req.protocol}://${req.get('host')}${req.originalUrl}`;
    return twilio.validateRequest(
      process.env.TWILIO_AUTH_TOKEN,
      signature,
      url,
      req.body
    );
  }

  // Extrae datos normalizados del webhook (compatible con futura migración a Meta)
  parseIncomingMessage(body) {
    return {
      from: body.From,         // "whatsapp:+549..."
      to: body.To,
      text: body.Body,
      messageId: body.MessageSid,
      timestamp: new Date().toISOString(),
    };
  }
}

module.exports = { WhatsAppProvider };
