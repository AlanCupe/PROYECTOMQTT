import axios from 'axios';
import { createBrowserStore } from './browserStore.mjs';

export function installBrowserDemo() {
    const store = createBrowserStore();
    const originalFetch = window.fetch.bind(window);
    const routes = /^\/(demo|eventosbeacons|gatewayregister|gateways|arearegister|areas|asignaciongatewaysareas|unassigned|personas|beacons|assignbeacon|historial1|report|area-assignments-report)(\/|$)/;
    async function respond(path, method, body) {
        try {
            if (path === '/historial1/eventosexcel' || path.startsWith('/area-assignments-report/download')) {
                const XLSX = await import('xlsx');
                const url = new URL(path, location.origin);
                const rows = path === '/historial1/eventosexcel' ? store.request('/eventosbeacons/eventos') : store.request('/asignaciongatewaysareas').filter(row => ['macGateway', 'areaTrabajo', 'fechaAsignacion'].every(key => !url.searchParams.get(key) || String(row[key]).includes(url.searchParams.get(key))));
                const sheet = XLSX.utils.json_to_sheet(rows);
                const workbook = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(workbook, sheet, 'Eventos demo');
                return new Response(XLSX.write(workbook, { type: 'array', bookType: 'xlsx' }), { headers: { 'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' } });
            }
            const result = store.request(path, method, typeof body === 'string' ? JSON.parse(body) : body);
            if (method !== 'GET') {
                window.dispatchEvent(new Event('tracking:updated'));
                if (!path.startsWith('/demo/step')) window.dispatchEvent(new Event('tracking:records'));
            }
            return Response.json(result);
        } catch (error) {
            window.dispatchEvent(new CustomEvent('tracking:error', { detail: error.message }));
            return Response.json({ error: error.message }, { status: error.status || (/inexistente/.test(error.message) ? 404 : 400) }); }
    }
    window.fetch = (input, options = {}) => {
        const url = new URL(typeof input === 'string' ? input : input.url, location.href);
        return routes.test(url.pathname) ? respond(url.pathname + url.search, (options.method || 'GET').toUpperCase(), options.body) : originalFetch(input, options);
    };
    axios.defaults.adapter = async config => {
        const response = await respond(config.url, (config.method || 'get').toUpperCase(), config.data);
        const result = { data: await response.json(), status: response.status, statusText: response.statusText, headers: {}, config };
        if (!response.ok) throw Object.assign(new Error(result.data.error), { response: result });
        return result;
    };
}
