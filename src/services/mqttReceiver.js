const { EventEmitter } = require('node:events');

function createReceiver({ client, processMessage, topics, maxPending = 1000 }) {
    const events = new EventEmitter();
    let pending = 0;
    let queue = Promise.resolve();
    client.on('connect', () => {
        client.subscribe(topics, { qos: 1 }, error => {
            if (error) events.emit('failure', error);
        });
    });
    client.on('error', error => events.emit('failure', error));
    client.on('message', (topic, payload, packet) => {
        if (packet?.retain) return;
        if (pending >= maxPending) {
            events.emit('failure', new Error('Cola MQTT llena. Mensaje descartado'));
            return;
        }
        pending++;
        queue = queue.then(() => processMessage(topic, payload.toString()))
            .then(() => events.emit('updated'))
            .catch(error => events.emit('failure', error))
            .finally(() => { pending--; });
    });
    events.drain = () => queue;
    events.close = () => client.end();
    return events;
}
module.exports = { createReceiver };
