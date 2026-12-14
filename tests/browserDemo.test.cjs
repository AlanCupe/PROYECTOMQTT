const test = require('node:test');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
test('La demo publica simula eventos, consulta historial y reinicia sin red', async () => {
    const { createBrowserStore } = await import(pathToFileURL(path.resolve(__dirname, '../src/demo/browserStore.mjs')));
    const store = createBrowserStore();
    assert.equal(store.request('/demo/status').records, 3);
    assert.equal(store.request('/assignbeacon/unassigned').people.length, 2);
    assert.equal(store.request('/assignbeacon/unassigned').beacons.length, 2);
    assert.equal(store.request('/assignbeacon').total, 1);
    store.request('/demo/step', 'POST');
    assert.equal(store.request('/demo/status').records, 4);
    assert.equal(store.request('/historial1').total, 4);
    assert.throws(() => store.request('/personas', 'POST'), /solo lectura/);
    store.request('/demo/reset', 'POST');
    assert.equal(store.request('/demo/status').records, 3);
    assert.equal(store.request('/asignaciongatewaysareas')[0].areaTrabajo, 'Almacen demo');
});
