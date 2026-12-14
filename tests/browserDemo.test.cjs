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
    assert.throws(() => store.request('/personas', 'POST'), /campos obligatorios/);
    store.request('/demo/reset', 'POST');
    assert.equal(store.request('/demo/status').records, 3);
    assert.equal(store.request('/asignaciongatewaysareas')[0].areaTrabajo, 'Almacen demo');
});

test('CRUD simulado de personas, beacons, gateways, areas y asignaciones', async () => {
    const { createBrowserStore } = await import(pathToFileURL(path.resolve(__dirname, '../src/demo/browserStore.mjs')));
    const { request } = createBrowserStore();
    function create(route, data) { return request(route, 'POST', data); }
    function edit(route, id, data) { return request(`${route}/${id}`, 'PUT', data); }
    function remove(route, id) { return request(`${route}/${id}`, 'DELETE'); }
    const person = create('/personas', { Nombre: 'Prueba', Apellido: 'Demo', Dni: 'DEMO-4' });
    const beacon = create('/beacons', { MacAddress: 'C30000000004' });
    const gateway = create('/gatewayregister', { MacAddress: 'DE0000000004' });
    const area = create('/arearegister', { nombre: 'Taller' });
    const a = create('/assignbeacon', { PersonaID: person.PersonaID, iBeaconID: beacon.iBeaconID });
    const z = create('/asignaciongatewaysareas', { macGateway: gateway.MacAddress, areaTrabajo: area.Nombre });
    edit('/personas', person.PersonaID, { Nombre: 'Actualizada' });
    edit('/beacons', beacon.iBeaconID, { MacAddress: 'C30000000005' });
    edit('/gatewayregister', gateway.GatewayID, { MacAddress: 'DE0000000005' });
    edit('/arearegister', area.AreaID, { nombre: 'Taller nuevo' });
    assert.equal(request('/assignbeacon').data[0].PersonaName, 'Actualizada Demo');
    assert.equal(request('/assignbeacon').data[0].BeaconMac, 'C30000000005');
    assert.equal(request('/asignaciongatewaysareas').find(row => row.id === z.id).areaTrabajo, 'Taller nuevo');
    edit('/assignbeacon', a.AsignacionID, { PersonaID: 2, iBeaconID: beacon.iBeaconID });
    edit('/asignaciongatewaysareas', z.id, { macGateway: 'DE0000000005', areaTrabajo: 'Oficina demo' });
    assert.equal(request('/asignaciongatewaysareas').find(row => row.id === z.id).areaTrabajo, 'Oficina demo');
    remove('/assignbeacon', a.AsignacionID);
    remove('/asignaciongatewaysareas', z.id);
    remove('/personas', person.PersonaID);
    remove('/beacons', beacon.iBeaconID);
    remove('/gatewayregister', gateway.GatewayID);
    remove('/arearegister', area.AreaID);
    assert.equal(request('/personas').total, 3);
    assert.equal(request('/beacons').length, 3);
    assert.equal(request('/gatewayregister').length, 2);
    assert.equal(request('/arearegister').length, 2);
    assert.equal(request('/assignbeacon').total, 1);
    assert.equal(request('/asignaciongatewaysareas').length, 2);
});
