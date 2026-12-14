export function createBrowserStore() {
    const names = ['Carlos Mendoza', 'Luis Quispe', 'Jorge Salazar', 'Miguel Torres', 'Ana Rojas', 'Rosa Huaman', 'Pedro Castillo'];
    const areas = ['Voladura', 'Taller', 'Chancado'].map((Nombre, index) => ({ AreaID: index + 1, Nombre }));
    const gateways = areas.map(area => ({ GatewayID: area.AreaID, MacAddress: `DE000000000${area.AreaID}`, Simulation: true, isOnline: true, LastHeartbeat: new Date().toISOString(), Timestamp: new Date().toISOString(), GatewayFree: 100, GatewayLoad: 0 }));
    const people = [];
    const beacons = [];
    const areaAssignments = [];
    const resources = {
        personas: { rows: people, key: 'PersonaID', required: 'Nombre' },
        beacons: { rows: beacons, key: 'iBeaconID', required: 'MacAddress' },
        arearegister: { rows: areas, key: 'AreaID', required: 'Nombre' },
        gatewayregister: { rows: gateways, key: 'GatewayID', required: 'MacAddress' },
        asignaciongatewaysareas: { rows: areaAssignments, key: 'id', required: 'macGateway' },
    };
    const nextIds = {};
    const initialAreas = structuredClone(areas);
    const initialGateways = structuredClone(gateways);
    let events = [];
    let assignments = [];
    let assignmentHistory = [];
    let assignmentId = 1;
    let sequence = 0;
    let tick = 0;
    const positions = new Map();
    function add(person, gateway, type) {
        const device = beacons.find(row => row.iBeaconID === person + 1);
        const receiver = gateways.find(row => row.GatewayID === gateway);
        if (!device || !receiver) return;
        if (events.length >= 1000) events.shift();
        events.push({ id: ++sequence, iBeaconID: person + 1, BeaconMacAddress: device.MacAddress, GatewayID: gateway, GatewayMacAddress: receiver.MacAddress, Rssi: -55 - person * 5, Timestamp: new Date().toISOString(), TipoEvento: type, PersonaNombreApellido: people.filter(row => row.PersonaID === assignments.find(item => item.iBeaconID === person + 1)?.PersonaID).map(row => [row.Nombre, row.Apellido].filter(Boolean).join(' '))[0] || 'Sin asignar' });
    }
    function reset() {
        areas.splice(0, areas.length, ...structuredClone(initialAreas));
        gateways.splice(0, gateways.length, ...structuredClone(initialGateways));
        people.splice(0, people.length, ...names.map((name, i) => ({ PersonaID: i + 1, Nombre: name.split(' ')[0], Apellido: name.split(' ').slice(1).join(' '), Dni: `9000000${i + 1}`, Cargo: ['Operador de voladura', 'Mecanico', 'Operador de chancado', 'Almacenero', 'Operadora de planta', 'Supervisora de guardia', 'Electricista'][i], Empresa: 'Operaciones Mineras Andinas' })));
        beacons.splice(0, beacons.length, ...names.map((_, i) => ({ iBeaconID: i + 1, MacAddress: `C3000000000${i + 1}`, Battery: 100 })));
        areaAssignments.splice(0, areaAssignments.length, ...areas.map(area => ({ id: area.AreaID, GatewayID: area.AreaID, AreaID: area.AreaID, macGateway: gateways[area.AreaID - 1].MacAddress, areaTrabajo: area.Nombre, fechaAsignacion: gateways[area.AreaID - 1].Timestamp })));
        for (const [name, { rows, key }] of Object.entries(resources)) nextIds[name] = rows.length + 1;
        sequence = 0; tick = 0; events = []; positions.clear();
        assignmentId = 6;
        assignments = names.slice(0, 6).map((PersonaName, index) => ({
            AsignacionID: index + 1, PersonaID: index + 1, iBeaconID: index + 1,
            PersonaName, BeaconMac: beacons[index].MacAddress, Timestamp: new Date().toISOString(),
        }));
        assignmentHistory = assignments.map(row => ({ ...row, PersonaName: row.PersonaName, fechaAsignacion: row.Timestamp, fechaBaja: null }));
        beacons.forEach(device => { const gatewayId = (device.iBeaconID - 1) % gateways.length + 1; positions.set(device.iBeaconID, gatewayId); add(device.iBeaconID - 1, gatewayId, 'Entrada'); });
    }
    reset();
    const status = () => ({ enabled: true, source: 'browser', processed: sequence, records: events.length, assigned: assignments.length, unassigned: people.filter(person => !assignments.some(row => row.PersonaID === person.PersonaID)).length });
    function mutate(resource, id, method, body) {
        const { rows, key, required } = resources[resource];
        const index = rows.findIndex(row => row[key] === id);
        if (method === 'DELETE') {
            if (id !== undefined && index < 0) throw new Error('Registro inexistente');
            const removed = id === undefined ? rows.splice(0) : rows.splice(index, 1);
            const ids = new Set(removed.map(row => row[key]));
            const ended = assignments.filter(row => ids.has(row[key]));
            for (const item of assignmentHistory) {
                if (!item.fechaBaja && ended.some(row => row.AsignacionID === item.AsignacionID)) item.fechaBaja = new Date().toISOString();
            }
            if (resource === 'personas' || resource === 'beacons') assignments = assignments.filter(row => !ids.has(row[key]));
            if (resource === 'gatewayregister' || resource === 'arearegister') {
                for (let i = areaAssignments.length - 1; i >= 0; i--) {
                    if (ids.has(areaAssignments[i][key])) areaAssignments.splice(i, 1);
                }
            }
            return { message: 'Registro eliminado' };
        }
        if (method !== 'POST' && method !== 'PUT') throw new Error('Operacion no disponible');
        if (method === 'PUT' && index < 0) throw new Error('Registro inexistente');
        const row = { ...rows[index], ...body, [key]: method === 'POST' ? nextIds[resource] : id };
        if (resource === 'arearegister') row.Nombre = body.nombre ?? body.Nombre;
        if (!String(row[required] ?? '').trim()) throw new Error('Completa los campos obligatorios');
        if (resource === 'personas') {
            if (!String(row.Apellido || '').trim() || !/^\d{8}$/.test(row.Dni || '')) throw Object.assign(new Error('Completa apellido y DNI de ocho digitos'), { status: 400 });
            if (rows.some(item => item[key] !== row[key] && item.Dni === row.Dni)) throw Object.assign(new Error('El DNI ya esta registrado'), { status: 409 });
        }
        if (resource === 'beacons' || resource === 'gatewayregister') {
            row.MacAddress = String(row.MacAddress).replace(/[:-]/g, '').toUpperCase();
            if (!/^[A-F0-9]{12}$/.test(row.MacAddress)) throw Object.assign(new Error('La MAC debe tener doce caracteres hexadecimales'), { status: 400 });
            if (rows.some(item => item[key] !== row[key] && item.MacAddress === row.MacAddress)) throw Object.assign(new Error('La MAC ya esta registrada'), { status: 409 });
        }
        if (resource === 'arearegister' && rows.some(item => item[key] !== row[key] && item.Nombre.trim().toLocaleLowerCase() === row.Nombre.trim().toLocaleLowerCase())) throw new Error('El area ya existe');
        for (const field of ['Timestamp', 'fechaAsignacion']) {
            if (row[field] && Number.isNaN(new Date(row[field]).getTime())) throw new Error('Fecha invalida');
        }
        if (resource === 'asignaciongatewaysareas') {
            const gateway = gateways.find(item => item.MacAddress === row.macGateway);
            const area = areas.find(item => item.Nombre === row.areaTrabajo);
            if (!gateway || !area || rows.some(item => item.id !== row.id && item.GatewayID === gateway.GatewayID)) throw new Error('Selecciona un gateway disponible y un area valida');
            Object.assign(row, { GatewayID: gateway.GatewayID, AreaID: area.AreaID, fechaAsignacion: row.fechaAsignacion || new Date().toISOString() });
        }
        if (resource === 'gatewayregister') Object.assign(row, { Simulation: true, isOnline: true, Timestamp: row.Timestamp || new Date().toISOString() });
        if (method === 'POST') { rows.push(row); nextIds[resource]++; }
        else rows[index] = row;
        return row;
    }
    function request(path, method = 'GET', body = {}) {
        const url = new URL(path, 'https://demo.invalid');
        const route = url.pathname;
        if (route === '/demo/status') return status();
        if (route === '/demo/reset' && method === 'POST') { reset(); return status(); }
        if (route === '/demo/step' && method === 'POST') {

            if (!beacons.length || !gateways.length) return status();
            const device = beacons[Math.floor(tick / 2) % beacons.length];
            const previous = positions.get(device.iBeaconID);
            if (previous && gateways.some(gateway => gateway.GatewayID === previous)) {
                add(device.iBeaconID - 1, previous, 'Salida');
                positions.delete(device.iBeaconID);
            } else {
                const gateway = gateways[Math.floor(tick / 6) % gateways.length];
                add(device.iBeaconID - 1, gateway.GatewayID, 'Entrada');
                positions.set(device.iBeaconID, gateway.GatewayID);
            }
            tick++;
            return status();
        }
        if ((route === '/assignbeacon' && method === 'POST') || (/^\/assignbeacon\/\d+$/.test(route) && method === 'PUT')) {
            const editing = method === 'PUT' ? assignments.find(row => row.AsignacionID === Number(route.split('/').pop())) : null;
            if (method === 'PUT' && !editing) throw new Error('Asignacion inexistente');
            const person = people.find(row => row.PersonaID === body.PersonaID);
            const beacon = beacons.find(row => row.iBeaconID === body.iBeaconID);
            if (!person || !beacon || assignments.some(row => row !== editing && (row.PersonaID === person.PersonaID || row.iBeaconID === beacon.iBeaconID))) {
                throw new Error('Selecciona una persona y un beacon disponibles');
            }
            const row = { AsignacionID: editing?.AsignacionID ?? ++assignmentId, PersonaID: person.PersonaID, iBeaconID: beacon.iBeaconID, PersonaName: [person.Nombre, person.Apellido].filter(Boolean).join(' '), BeaconMac: beacon.MacAddress, Timestamp: new Date().toISOString() };
            if (editing) {
                const previous = assignmentHistory.find(item => item.AsignacionID === editing.AsignacionID && !item.fechaBaja);
                if (previous) previous.fechaBaja = new Date().toISOString();
                assignments[assignments.indexOf(editing)] = row;
            }
            else assignments.unshift(row);
            assignmentHistory.unshift({ ...row, fechaAsignacion: row.Timestamp, fechaBaja: null });
            return row;
        }
        if (method === 'DELETE' && /^\/assignbeacon(?:\/\d+)?$/.test(route)) {
            for (const item of assignmentHistory) {
                if (!item.fechaBaja && (route === '/assignbeacon' || item.AsignacionID === Number(route.split('/').pop()))) item.fechaBaja = new Date().toISOString();
            }
            assignments = route === '/assignbeacon' ? [] : assignments.filter(row => row.AsignacionID !== Number(route.split('/').pop()));
            return { message: 'Asignacion simulada eliminada' };
        }
        const [, resource, rawId, extra] = route.split('/');
        if (method !== 'GET' && Object.hasOwn(resources, resource) && !extra && (!rawId || /^\d+$/.test(rawId))) {
            return mutate(resource, rawId ? Number(rawId) : undefined, method, body);
        }
        if (method !== 'GET') throw new Error('Operacion no disponible en la demo');
        if (route === '/eventosbeacons/eventos2') {
            const latest = new Map();
            for (const event of events) latest.set(`${event.iBeaconID}:${event.GatewayID}`, event);
            return [...latest.values()].filter(event => beacons.some(row => row.iBeaconID === event.iBeaconID) && gateways.some(row => row.GatewayID === event.GatewayID));
        }
        if (route === '/eventosbeacons/eventos') return [...events];
        if (route === '/eventosbeacons/eventos-beacons') return [...events].reverse().map(event => ({ macBeacon: event.BeaconMacAddress, ubicacion: areas.find(area => area.AreaID === areaAssignments.find(row => row.GatewayID === event.GatewayID)?.AreaID)?.Nombre || event.GatewayMacAddress, fechaHora: event.Timestamp, usuario: event.PersonaNombreApellido, tipoEvento: event.TipoEvento }));
        if (route === '/gatewayregister' || route === '/gateways') return gateways;
        if (route === '/arearegister' || route === '/areas') return areas;
        if (route === '/asignaciongatewaysareas') return areaAssignments.map(row => ({
            ...row, macGateway: gateways.find(item => item.GatewayID === row.GatewayID).MacAddress,
            areaTrabajo: areas.find(item => item.AreaID === row.AreaID).Nombre,
        }));
        if (route === '/unassigned') return gateways.filter(gateway => !areaAssignments.some(row => row.GatewayID === gateway.GatewayID));
        if (route === '/report/reportData') return [...people];
        if (route === '/personas') {
            const page = Math.max(1, Number(url.searchParams.get('page')) || 1);
            const limit = Math.min(100, Math.max(1, Number(url.searchParams.get('limit')) || 50));
            return { data: people.slice((page - 1) * limit, page * limit), total: people.length, totalPages: Math.max(1, Math.ceil(people.length / limit)), page };
        }
        if (route === '/beacons') return [...beacons];
        if (route === '/assignbeacon/unassigned') {
            const excludedId = Number(url.searchParams.get('editing'));
            return {
            people: people.filter(person => !assignments.some(row => row.AsignacionID !== excludedId && row.PersonaID === person.PersonaID)),
            beacons: beacons.filter(beacon => !assignments.some(row => row.AsignacionID !== excludedId && row.iBeaconID === beacon.iBeaconID)),
        };
        }
        if (route === '/assignbeacon') return {
            data: assignments.slice((Math.max(1, Number(url.searchParams.get('page')) || 1) - 1) * (Number(url.searchParams.get('pageSize')) || 50), Math.max(1, Number(url.searchParams.get('page')) || 1) * (Number(url.searchParams.get('pageSize')) || 50)).map(row => ({ ...row,
                PersonaName: people.filter(person => person.PersonaID === row.PersonaID).map(person => [person.Nombre, person.Apellido].filter(Boolean).join(' '))[0],
                BeaconMac: beacons.find(beacon => beacon.iBeaconID === row.iBeaconID).MacAddress,
            })), total: assignments.length,
        };
        if (route === '/historial1' || route === '/historial1/archivo') {
            const rows = [...assignmentHistory].sort((a, b) => b.AsignacionID - a.AsignacionID);
            return { data: rows, total: rows.length };
        }
        throw new Error('Esta funcion no esta disponible en la demostracion');
    }
    return { request };
}
