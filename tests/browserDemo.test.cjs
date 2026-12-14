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
    assert.equal(store.request('/historial1').total, 6);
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
    const person = create('/personas', { Nombre: 'Prueba', Apellido: 'Demo', Dni: '90000008' });
    const beacon = create('/beacons', { MacAddress: 'C3000000000A' });
    const gateway = create('/gatewayregister', { MacAddress: 'DE0000000014' });
    const area = create('/arearegister', { nombre: 'Zona de prueba' });
    const a = create('/assignbeacon', { PersonaID: person.PersonaID, iBeaconID: beacon.iBeaconID });
    const z = create('/asignaciongatewaysareas', { macGateway: gateway.MacAddress, areaTrabajo: area.Nombre });
    edit('/personas', person.PersonaID, { Nombre: 'Actualizada' });
    edit('/beacons', beacon.iBeaconID, { MacAddress: 'C3000000000B' });
    edit('/gatewayregister', gateway.GatewayID, { MacAddress: 'DE0000000015' });
    edit('/arearegister', area.AreaID, { nombre: 'Taller nuevo' });
    assert.equal(request('/assignbeacon').data[0].PersonaName, 'Actualizada Demo');
    assert.equal(request('/assignbeacon').data[0].BeaconMac, 'C3000000000B');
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
    assert.equal(request('/gatewayregister').length, 3);
    assert.equal(request('/arearegister').length, 3);
    assert.equal(request('/assignbeacon').total, 6);
    assert.equal(request('/asignaciongatewaysareas').length, 3);
});

test('Los datos iniciales tienen seis asignados y un beacon sin asignar', async () => {
 const { createBrowserStore } = await import(pathToFileURL(path.resolve(__dirname, '../src/demo/browserStore.mjs')));
 const { request } = createBrowserStore();
 const latest = request('/eventosbeacons/eventos2');
 assert.equal(latest.filter(row => row.PersonaNombreApellido === 'Sin asignar').length, 1);
 assert.equal(new Set(latest.filter(row => row.PersonaNombreApellido !== 'Sin asignar').map(row => row.PersonaNombreApellido)).size, 6);
 assert.equal(request('/personas').data.some(row => /demo/i.test(row.Nombre)), false);
});

test('Integridad, historial real de asignaciones y simulacion prolongada', async () => {
 const { createBrowserStore } = await import(pathToFileURL(path.resolve(__dirname, '../src/demo/browserStore.mjs')));
 const { request: r } = createBrowserStore();
 assert.throws(() => r('/personas', 'POST', { ...r('/personas').data[0] }), /DNI/);
 assert.throws(() => r('/beacons', 'POST', { MacAddress: r('/beacons')[0].MacAddress }), /MAC/);
 assert.throws(() => r('/gatewayregister', 'POST', { MacAddress: 'x', Timestamp: 'invalida' }), /MAC/);
 const count = r('/historial1').total;
 for (let i = 0; i < 1100; i++) r('/demo/step', 'POST');
 assert.equal(r('/historial1').total, count);
 assert.equal(r('/eventosbeacons/eventos').length, 1000);
 r('/personas/1', 'PUT', { Nombre: 'Carlos actualizado' });
 for (let i = 0; i < 14; i++) r('/demo/step', 'POST');
 assert.ok(r('/eventosbeacons/eventos').some(row => row.PersonaNombreApellido === 'Carlos actualizado Mendoza'));
 r('/beacons/1', 'DELETE');
 assert.equal(r('/eventosbeacons/eventos2').some(row => row.iBeaconID === 1), false);
 r('/assignbeacon', 'DELETE');
 assert.ok(r('/historial1').data.every(row => row.fechaBaja));
 assert.equal(r('/report/reportData').length, 7);
 for (let i = 0; i < 55; i++) r('/personas', 'POST', { Nombre: 'Persona', Apellido: 'Prueba', Dni: String(80000000 + i) });
 const page = r('/personas?page=2&limit=10');
 assert.equal(page.data.length, 10);
 assert.equal(page.totalPages, 7);
});
