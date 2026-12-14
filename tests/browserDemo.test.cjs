const test = require('node:test');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
test('La demo publica simula eventos, consulta historial y reinicia sin red', async () => {
    const { createBrowserStore } = await import(pathToFileURL(path.resolve(__dirname, '../src/demo/browserStore.mjs')));
    const store = createBrowserStore();
    assert.equal(store.request('/demo/status').records, 7);
    assert.equal(store.request('/assignbeacon/unassigned').people.length, 1);
    assert.equal(store.request('/assignbeacon/unassigned').beacons.length, 1);
    assert.equal(store.request('/assignbeacon').total, 6);
    store.request('/demo/step', 'POST');
    assert.equal(store.request('/demo/status').records, 8);
    assert.equal(store.request('/historial1').total, 8);
    assert.throws(() => store.request('/personas', 'POST'), /campos obligatorios/);
    store.request('/demo/reset', 'POST');
    assert.equal(store.request('/demo/status').records, 7);
    assert.equal(store.request('/asignaciongatewaysareas')[0].areaTrabajo, 'Voladura');
});

test('CRUD simulado de personas, beacons, gateways, areas y asignaciones', async () => {
    const { createBrowserStore } = await import(pathToFileURL(path.resolve(__dirname, '../src/demo/browserStore.mjs')));
    const { request } = createBrowserStore();
    function create(route, data) { return request(route, 'POST', data); }
    function edit(route, id, data) { return request(`${route}/${id}`, 'PUT', data); }
    function remove(route, id) { return request(`${route}/${id}`, 'DELETE'); }
    const person = create('/personas', { Nombre: 'Prueba', Apellido: 'Demo', Dni: 'DEMO-4' });
    const beacon = create('/beacons', { MacAddress: 'C30000000004' });
    const gateway = create('/gatewayregister', { MacAddress: 'DE0000000014' });
    const area = create('/arearegister', { nombre: 'Zona de prueba' });
    const a = create('/assignbeacon', { PersonaID: person.PersonaID, iBeaconID: beacon.iBeaconID });
    const z = create('/asignaciongatewaysareas', { macGateway: gateway.MacAddress, areaTrabajo: area.Nombre });
    edit('/personas', person.PersonaID, { Nombre: 'Actualizada' });
    edit('/beacons', beacon.iBeaconID, { MacAddress: 'C30000000005' });
    edit('/gatewayregister', gateway.GatewayID, { MacAddress: 'DE0000000015' });
    edit('/arearegister', area.AreaID, { nombre: 'Taller nuevo' });
    assert.equal(request('/assignbeacon').data[0].PersonaName, 'Actualizada Demo');
    assert.equal(request('/assignbeacon').data[0].BeaconMac, 'C30000000005');
    assert.equal(request('/asignaciongatewaysareas').find(row => row.id === z.id).areaTrabajo, 'Taller nuevo');
    edit('/assignbeacon', a.AsignacionID, { PersonaID: 7, iBeaconID: beacon.iBeaconID });
    edit('/asignaciongatewaysareas', z.id, { macGateway: 'DE0000000015', areaTrabajo: 'Taller' });
    assert.equal(request('/asignaciongatewaysareas').find(row => row.id === z.id).areaTrabajo, 'Taller');
    remove('/assignbeacon', a.AsignacionID);
    remove('/asignaciongatewaysareas', z.id);
    remove('/personas', person.PersonaID);
    remove('/beacons', beacon.iBeaconID);
    remove('/gatewayregister', gateway.GatewayID);
    remove('/arearegister', area.AreaID);
    assert.equal(request('/personas').total, 7);
    assert.equal(request('/beacons').length, 7);
    assert.equal(request('/gatewayregister').length, 8);
    assert.equal(request('/arearegister').length, 8);
    assert.equal(request('/assignbeacon').total, 6);
    assert.equal(request('/asignaciongatewaysareas').length, 8);
});

test('Los datos iniciales tienen seis asignados y un beacon sin asignar', async () => {
 const { createBrowserStore } = await import(pathToFileURL(path.resolve(__dirname, '../src/demo/browserStore.mjs')));
 const { request } = createBrowserStore();
 const latest = request('/eventosbeacons/eventos2');
 assert.equal(latest.filter(row => row.PersonaNombreApellido === 'Sin asignar').length, 1);
 assert.equal(new Set(latest.filter(row => row.PersonaNombreApellido !== 'Sin asignar').map(row => row.PersonaNombreApellido)).size, 6);
 assert.equal(request('/personas').data.some(row => /demo/i.test(row.Nombre)), false);
});
