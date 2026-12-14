const express = require('express');
const http = require('node:http');
const path = require('node:path');
const { EventEmitter } = require('node:events');
const { WebSocketServer, WebSocket } = require('ws');
const { createReceiver } = require('../src/services/mqttReceiver');

function createDemo() {
    const app = express();
    app.use(express.json({ limit: '16kb' }));
    const server = http.createServer(app);
    const wss = new WebSocketServer({ server, path: '/ws/tracking' });
    const client = new EventEmitter();
    client.subscribe = (topics, options, callback) => callback();
    client.end = () => {};
    const people = ['Persona Demo Uno', 'Persona Demo Dos', 'Persona Demo Tres'];
    const areas = [{ AreaID: 1, Nombre: 'Almacen demo' }, { AreaID: 2, Nombre: 'Oficina demo' }];
    const gateways = areas.map((area, index) => ({
        GatewayID: area.AreaID, MacAddress: `DE000000000${index + 1}`,
        GatewayFree: 100, GatewayLoad: 0, Simulation: true, isOnline: true,
        Timestamp: new Date().toISOString(), LastHeartbeat: new Date().toISOString(),
    }));
    let events = [];
    let sequence = 0;
    let processed = 0;
    const seen = new Set();
    const snapshot = () => ({ enabled: true, sequence, processed, records: events.length, clients: wss.clients.size });
    const receiver = createReceiver({ client, topics: ['/gw/demo/status'], processMessage: async (topic, payload) => {
        const event = JSON.parse(payload);
        if (seen.has(event.id)) return;
        seen.add(event.id);
        events.push(event);
        processed++;
    } });
    receiver.on('failure', error => console.error('Simulacion:', error.message));
    function notify() {
        for (const socket of wss.clients) {
            if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify({ type: 'tracking.updated' }));
        }
    }
    receiver.on('updated', notify);
    client.emit('connect');
    function emitStep(id) {
        const index = sequence++;
        const person = Math.floor(index / 2) % 3;
        const gateway = gateways[Math.floor(index / 6) % 2];
        const event = {
            id: id || `demo-${sequence}`, iBeaconID: person + 1,
            BeaconMacAddress: `C3000000000${person + 1}`, Rssi: -55 - person * 5,
            Timestamp: new Date().toISOString(), GatewayID: gateway.GatewayID,
            GatewayMacAddress: gateway.MacAddress, TipoEvento: index % 2 ? 'Salida' : 'Entrada',
            PersonaNombreApellido: people[person],
        };
        client.emit('message', '/gw/demo/status', Buffer.from(JSON.stringify(event)), { retain: false });
    }
    for (let i = 0; i < 3; i++) emitStep();
    app.get('/demo/status', (req, res) => res.json(snapshot()));
    app.post('/demo/step', async (req, res) => {
        if (sequence >= 1000) return res.status(409).json({ error: 'Reinicie la demostracion para continuar' });
        emitStep(); await receiver.drain(); res.json(snapshot());
    });
    app.post('/demo/reset', async (req, res) => {
        await receiver.drain(); events = []; sequence = 0; processed = 0; seen.clear();
        for (let i = 0; i < 3; i++) emitStep();
        await receiver.drain(); res.json(snapshot());
    });
    app.get('/eventosbeacons/eventos2', (req, res) => {
        const latest = new Map();
        for (const event of events) latest.set(`${event.iBeaconID}:${event.GatewayID}`, event);
        res.json([...latest.values()]);
    });
    app.get('/eventosbeacons/eventos', (req, res) => res.json(events));
    app.get('/gatewayregister', (req, res) => res.json(gateways));
    app.get('/gateways', (req, res) => res.json(gateways));
    app.get(['/areas', '/arearegister'], (req, res) => res.json(areas));
    app.get('/asignaciongatewaysareas', (req, res) => res.json(areas.map(area => ({
        AsignacionID: area.AreaID, GatewayID: area.AreaID, AreaID: area.AreaID,
        MacAddress: gateways[area.AreaID - 1].MacAddress, Nombre: area.Nombre,
        macGateway: gateways[area.AreaID - 1].MacAddress, areaTrabajo: area.Nombre,
    }))));
    app.get('/unassigned', (req, res) => res.json([]));
    app.get('/personas', (req, res) => res.json({ data: people.map((name, i) => ({
        PersonaID: i + 1, Nombre: name, Apellido: '', Cargo: 'Demostracion', Empresa: 'Empresa ficticia', Dni: `DEMO-${i + 1}`,
    })), total: 3, page: 1, totalPages: 1 }));
    app.get('/beacons', (req, res) => res.json(people.map((name, i) => ({ iBeaconID: i + 1, MacAddress: `C3000000000${i + 1}`, Battery: 100 }))));
    app.get('/assignbeacon/unassigned', (req, res) => res.json({
        people: people.slice(1).map((Nombre, index) => ({ PersonaID: index + 2, Nombre, Apellido: '' })),
        beacons: people.slice(1).map((name, index) => ({ iBeaconID: index + 2, MacAddress: `C3000000000${index + 2}` })),
    }));
    app.get('/assignbeacon', (req, res) => res.json({
        data: [{ AsignacionID: 1, iBeaconID: 1, PersonaName: people[0], BeaconMac: 'C30000000001', Timestamp: events[0]?.Timestamp }], total: 1,
    }));
    app.get('/historial1', (req, res) => {
        const page = Math.max(1, Number(req.query.page) || 1);
        const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize) || 10));
        const rows = [...events].reverse().map(event => ({
            ...event, PersonaName: event.PersonaNombreApellido, BeaconMac: event.BeaconMacAddress,
            fechaAsignacion: event.Timestamp, fechaBaja: event.TipoEvento === 'Salida' ? event.Timestamp : null,
        }));
        res.json({ data: rows.slice((page - 1) * pageSize, page * pageSize), total: rows.length });
    });
    app.get('/eventosbeacons/eventos-beacons', (req, res) => res.json([...events].reverse().map(event => ({
        macBeacon: event.BeaconMacAddress, ubicacion: areas[event.GatewayID - 1].Nombre,
        fechaHora: event.Timestamp, usuario: event.PersonaNombreApellido, tipoEvento: event.TipoEvento,
    }))));
    app.get('/historial1/eventosexcel', async (req, res, next) => {
        try {
            const ExcelJS = require('exceljs');
            const workbook = new ExcelJS.Workbook();
            const sheet = workbook.addWorksheet('Eventos ficticios');
            sheet.columns = [
                { header: 'Persona', key: 'PersonaNombreApellido' },
                { header: 'Beacon', key: 'BeaconMacAddress' },
                { header: 'Evento', key: 'TipoEvento' },
                { header: 'Fecha', key: 'Timestamp' },
            ];
            sheet.addRows(events);
            res.type('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.attachment('eventos-demo.xlsx');
            res.send(Buffer.from(await workbook.xlsx.writeBuffer()));
        } catch (error) { next(error); }
    });
    app.use((req, res, next) => {
        if (req.method !== 'GET') return res.status(405).json({ error: 'La demo permite consultar y simular detecciones. Los registros administrativos son de solo lectura.' });
        next();
    });
    app.use(express.static(path.join(__dirname, '../dist')));
    app.get('*', (req, res) => res.sendFile(path.join(__dirname, '../dist/index.html')));
    return { server, receiver, emitStep, snapshot, close: async () => {
        receiver.close(); for (const socket of wss.clients) socket.terminate();
        await new Promise(resolve => wss.close(resolve));
        if (server.listening) await new Promise(resolve => server.close(resolve));
    } };
}
if (require.main === module) {
    const demo = createDemo();
    demo.receiver.drain().then(() => demo.server.listen(Number(process.env.DEMO_PORT) || 3100, '127.0.0.1', () => {
        console.log(`Demo con datos ficticios en http://127.0.0.1:${demo.server.address().port}`);
    }));
    for (const signal of ['SIGTERM', 'SIGINT']) process.once(signal, () => demo.close().then(() => process.exit(0)));
}
module.exports = { createDemo };
