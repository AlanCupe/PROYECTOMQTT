export function createBrowserStore() {
    const names = ['Persona Demo Uno', 'Persona Demo Dos', 'Persona Demo Tres'];
    const areas = [{ AreaID: 1, Nombre: 'Almacen demo' }, { AreaID: 2, Nombre: 'Oficina demo' }];
    const gateways = areas.map(area => ({ GatewayID: area.AreaID, MacAddress: `DE000000000${area.AreaID}`, Simulation: true, isOnline: true, LastHeartbeat: new Date().toISOString(), Timestamp: new Date().toISOString(), GatewayFree: 100, GatewayLoad: 0 }));
    let events = [];
    let sequence = 0;
    const positions = [1, 1, 1];
    function add(person, gateway, type) {
        events.push({ id: ++sequence, iBeaconID: person + 1, BeaconMacAddress: `C3000000000${person + 1}`, GatewayID: gateway, GatewayMacAddress: gateways[gateway - 1].MacAddress, Rssi: -55 - person * 5, Timestamp: new Date().toISOString(), TipoEvento: type, PersonaNombreApellido: names[person] });
    }
    function reset() {
        sequence = 0; events = []; positions.fill(1);
        names.forEach((name, person) => add(person, 1, 'Entrada'));
    }
    reset();
    const status = () => ({ enabled: true, source: 'browser', processed: sequence, records: events.length });
    function request(path, method = 'GET') {
        const url = new URL(path, 'https://demo.invalid');
        const route = url.pathname;
        if (route === '/demo/status') return status();
        if (route === '/demo/reset' && method === 'POST') { reset(); return status(); }
        if (route === '/demo/step' && method === 'POST') {
            if (sequence >= 1000) throw new Error('Reinicia la demo para continuar');
            const person = Math.floor((sequence - 3) / 2) % names.length;
            if (positions[person]) { add(person, positions[person], 'Salida'); positions[person] = 0; }
            else { const gateway = Math.floor((sequence - 3) / 6) % 2 + 1; add(person, gateway, 'Entrada'); positions[person] = gateway; }
            return status();
        }
        if (method !== 'GET') throw new Error('Los registros administrativos son de solo lectura en la demo');
        if (route === '/eventosbeacons/eventos2') {
            const latest = new Map();
            for (const event of events) latest.set(`${event.iBeaconID}:${event.GatewayID}`, event);
            return [...latest.values()];
        }
        if (route === '/eventosbeacons/eventos') return [...events];
        if (route === '/eventosbeacons/eventos-beacons') return [...events].reverse().map(event => ({ macBeacon: event.BeaconMacAddress, ubicacion: areas[event.GatewayID - 1].Nombre, fechaHora: event.Timestamp, usuario: event.PersonaNombreApellido, tipoEvento: event.TipoEvento }));
        if (route === '/gatewayregister' || route === '/gateways') return gateways;
        if (route === '/arearegister' || route === '/areas') return areas;
        if (route === '/asignaciongatewaysareas') return areas.map(area => ({ AsignacionID: area.AreaID, GatewayID: area.AreaID, AreaID: area.AreaID, macGateway: gateways[area.AreaID - 1].MacAddress, areaTrabajo: area.Nombre }));
        if (route === '/unassigned') return [];
        if (route === '/personas') return { data: names.map((name, person) => ({ PersonaID: person + 1, Nombre: name, Apellido: '', Dni: `DEMO-${person + 1}`, Cargo: 'Demostracion', Empresa: 'Empresa ficticia' })), total: 3, totalPages: 1, page: 1 };
        if (route === '/beacons') return names.map((name, person) => ({ iBeaconID: person + 1, MacAddress: `C3000000000${person + 1}`, Battery: 100 }));
        if (route === '/assignbeacon') return { data: [], total: 0 };
        if (route === '/historial1' || route === '/historial1/archivo') {
            const rows = [...events].reverse().map(event => ({ ...event, PersonaName: event.PersonaNombreApellido, BeaconMac: event.BeaconMacAddress, fechaAsignacion: event.Timestamp, fechaBaja: event.TipoEvento === 'Salida' ? event.Timestamp : null }));
            return { data: rows, total: rows.length };
        }
        throw new Error('Esta funcion no esta disponible en la demostracion');
    }
    return { request };
}
