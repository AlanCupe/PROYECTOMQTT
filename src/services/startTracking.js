const mqtt = require('mqtt');
const { WebSocketServer, WebSocket } = require('ws');
const { createReceiver } = require('./mqttReceiver');
const { handleMQTTMessage } = require('../controllers/mqttController');
const db = require('../config/dbconfig');

async function startTracking(server) {
    if (!process.env.MQTT_URL || !process.env.MQTT_TOPICS) {
        throw new Error('Configure MQTT_URL y MQTT_TOPICS en .env');
    }
    await db.connect();
    const wss = new WebSocketServer({ server, path: '/ws/tracking' });
    const client = mqtt.connect(process.env.MQTT_URL, {
        username: process.env.MQTT_USERNAME || undefined,
        password: process.env.MQTT_PASSWORD || undefined,
        clientId: process.env.MQTT_CLIENT_ID || 'tracking-ingestion',
    });
    const receiver = createReceiver({
        client,
        topics: process.env.MQTT_TOPICS.split(',').map(topic => topic.trim()),
        processMessage: async (topic, message) => {
            let status = 200;
            const response = {
                status(code) { status = code; return this; },
                json(body) { if (status >= 400) throw new Error(body.error); },
            };
            await handleMQTTMessage({ body: { topic, message } }, response);
        },
    });
    receiver.on('failure', error => console.error('Recepción MQTT:', error.message));
    receiver.on('updated', () => {
        for (const socket of wss.clients) {
            if (socket.readyState === WebSocket.OPEN) {
                if (socket.bufferedAmount > 65536) socket.close(1013, 'Cliente lento');
                else socket.send(JSON.stringify({ type: 'tracking.updated' }));
            }
        }
    });
    return { close() { receiver.close(); for (const socket of wss.clients) socket.close(); wss.close(); } };
}
module.exports = { startTracking };
