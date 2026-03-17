require('dotenv').config();

const express = require('express');
const cors = require('cors');
const webhookRoutes = require('./routes/webhook');
const apiRoutes = require('./routes/api');
const { startDailyConfirmationCron } = require('./cron/daily-confirmation');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Rutas
app.use('/webhook', webhookRoutes);
app.use('/api', apiRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`[Server] Corriendo en puerto ${PORT}`);
  console.log(`[Server] Webhook URL: http://localhost:${PORT}/webhook/whatsapp`);

  // Iniciar cron de confirmaciones
  startDailyConfirmationCron();
});
