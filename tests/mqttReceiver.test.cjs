const test = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { createReceiver } = require('../src/services/mqttReceiver');
function client() {
    const c = new EventEmitter();
    c.subscribe = (topics, options, cb) => { c.topics = topics; cb(); };
    c.end = () => {};
    return c;
}
test('Una detección se procesa una vez y se notifica a varios observadores', async () => {
    const c = client(); let writes = 0; let notices = 0;
    const receiver = createReceiver({ client: c, topics: ['/gw/demo/status'], processMessage: async () => { writes++; } });
    for (let i = 0; i < 5; i++) receiver.on('updated', () => notices++);
    c.emit('connect');
    assert.deepEqual(c.topics, ['/gw/demo/status']);
    c.emit('message', '/gw/demo/status', Buffer.from('[]'), {});
    await receiver.drain();
    assert.equal(writes, 1);
    assert.equal(notices, 5);
});
test('Serializa los mensajes y continúa después de un error', async () => {
    const c = client(); let active = 0; let maximum = 0; let count = 0; let failures = 0;
    const receiver = createReceiver({ client: c, topics: ['demo'], processMessage: async () => {
        active++; maximum = Math.max(maximum, active);
        await new Promise(resolve => setImmediate(resolve));
        active--; if (++count === 1) throw new Error('Inválido');
    } });
    receiver.on('failure', () => failures++);
    c.emit('message', 'demo', Buffer.from('1'), {});
    c.emit('message', 'demo', Buffer.from('2'), {});
    await receiver.drain();
    assert.equal(maximum, 1); assert.equal(count, 2); assert.equal(failures, 1);
});
test('Ignora mensajes retenidos para evitar entradas históricas al reconectar', async () => {
    const c = client(); let count = 0;
    const receiver = createReceiver({ client: c, topics: ['demo'], processMessage: async () => count++ });
    c.emit('message', 'demo', Buffer.from('[]'), { retain: true });
    await receiver.drain(); assert.equal(count, 0);
});

test('Limita mensajes pendientes y registra la saturacion', async () => {
    const c = client(); let failures = 0; let writes = 0;
    const receiver = createReceiver({ client: c, topics: ['demo'], maxPending: 1,
        processMessage: async () => { writes++; } });
    receiver.on('failure', () => failures++);
    c.emit('message', 'demo', Buffer.from('1'), {});
    c.emit('message', 'demo', Buffer.from('2'), {});
    await receiver.drain();
    assert.equal(writes, 1); assert.equal(failures, 1);
});

test('Agrupa actualizaciones mientras una consulta esta en curso', async () => {
    const { readFileSync } = require('node:fs');
    const { resolve } = require('node:path');
    const source = readFileSync(resolve(__dirname, '../src/services/trackingEvents.js'), 'utf8');
    const { coalesceRefresh } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
    let calls = 0;
    let release;
    const refresh = coalesceRefresh(async () => {
        calls++;
        if (calls === 1) await new Promise(resolve => { release = resolve; });
    });
    const first = refresh();
    refresh(); refresh(); refresh();
    assert.equal(calls, 1);
    release(); await first;
    assert.equal(calls, 2);
    refresh.dispose(); await refresh();
    assert.equal(calls, 2);
});
