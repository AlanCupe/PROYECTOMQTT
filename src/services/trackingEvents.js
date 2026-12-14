const listeners = new Set();
let socket;
let retry;
function connect() {
    const scheme = location.protocol === 'https:' ? 'wss:' : 'ws:';
    socket = new WebSocket(`${scheme}//${location.host}/ws/tracking`);
    socket.onopen = () => listeners.forEach(listener => listener());
    socket.onmessage = event => {
        try {
            if (JSON.parse(event.data).type === 'tracking.updated') listeners.forEach(listener => listener());
        } catch { console.error('Evento de tracking inválido'); }
    };
    socket.onclose = () => {
        if (listeners.size) retry = setTimeout(connect, 2000);
    };
}
export function subscribeTracking(listener) {
    if (import.meta.env.VITE_STATIC_DEMO === 'true') {
        window.addEventListener('tracking:updated', listener);
        return () => window.removeEventListener('tracking:updated', listener);
    }
    listeners.add(listener);
    if (!socket) connect();
    return () => {
        listeners.delete(listener);
        if (!listeners.size) {
            clearTimeout(retry);
            if (socket) { socket.onclose = null; socket.close(); socket = undefined; }
        }
    };
}

export function coalesceRefresh(refresh) {
    let running = false;
    let pending = false;
    let active = true;
    const trigger = async () => {
        if (!active) return;
        if (running) { pending = true; return; }
        running = true;
        try {
            do {
                pending = false;
                try { await refresh(); } catch (error) { console.error('Error actualizando tracking:', error); }
            } while (active && pending);
        } finally { running = false; }
    };
    trigger.dispose = () => { active = false; pending = false; };
    return trigger;
}
