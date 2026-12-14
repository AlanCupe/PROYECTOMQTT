const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { WebSocket } = require('ws');
const { createDemo } = require('../demo/server.cjs');

test('Demo con cinco clientes WebSocket y un procesamiento por deteccion', async t => {
    const demo = createDemo();
    await demo.receiver.drain();
    demo.server.listen(0, '127.0.0.1'); await once(demo.server, 'listening');
    const base = `http://127.0.0.1:${demo.server.address().port}`;
    t.after(() => demo.close());
    const before = await (await fetch(`${base}/demo/status`)).json();
    assert.equal(before.processed, 3);
    const clients = Array.from({ length: 5 }, () => new WebSocket(base.replace('http:', 'ws:') + '/ws/tracking'));
    await Promise.all(clients.map(client => once(client, 'open')));
    const notifications = Promise.all(clients.map(client => once(client, 'message')));
    const after = await (await fetch(`${base}/demo/step`, { method: 'POST' })).json();
    const received = await notifications;
    assert.equal(received.length, 5);
    assert.equal(after.processed, before.processed + 1);
    assert.equal(after.records, before.records + 1);
    for (const message of received) assert.equal(JSON.parse(message[0]).type, 'tracking.updated');
    const records = await (await fetch(`${base}/eventosbeacons/eventos`)).json();
    assert.equal(records.length, after.records);
    const blocked = await fetch(`${base}/personas`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    assert.equal(blocked.status, 405);
    const reset = await (await fetch(`${base}/demo/reset`, { method: 'POST' })).json();
    assert.equal(reset.processed, 3); assert.equal(reset.records, 3);
    const history = await (await fetch(`${base}/historial1`)).json();
    assert.equal(typeof history.data[0].PersonaName, 'string');
    const report = await fetch(`${base}/historial1/eventosexcel`);
    assert.equal(report.status, 200);
    assert.match(report.headers.get('content-type'), /spreadsheetml/);
    const bytes = Buffer.from(await report.arrayBuffer());
    assert.equal(bytes.subarray(0, 2).toString(), 'PK');
    for (const client of clients) client.terminate();
});

test('La demo procesa datos sin navegador y reinicia su almacenamiento', async t => {
    const demo = createDemo(); t.after(() => demo.close());
    await demo.receiver.drain();
    assert.equal(demo.snapshot().clients, 0);
    const before = demo.snapshot().processed;
    demo.emitStep(); await demo.receiver.drain();
    assert.equal(demo.snapshot().processed, before + 1);
});
