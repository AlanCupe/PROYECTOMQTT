import './DemoPanel.css';
import { useCallback, useEffect, useRef, useState } from 'react';
import { subscribeTracking, coalesceRefresh } from '../services/trackingEvents';

export function DemoPanel() {
    const [status, setStatus] = useState(null);
    const [running, setRunning] = useState(true);
    const inFlight = useRef(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    useEffect(() => {
        const onError = event => setError(event.detail);
        const clearError = () => setError('');
        window.addEventListener('tracking:error', onError);
        window.addEventListener('tracking:records', clearError);
        return () => {
            window.removeEventListener('tracking:error', onError);
            window.removeEventListener('tracking:records', clearError);
        };
    }, []);
    useEffect(() => {
        let active = true;
        let unsubscribe = () => {};
        const refresh = coalesceRefresh(async () => {
            const response = await fetch('/demo/status');
            if (!response.ok) return;
            const data = await response.json();
            if (active && data.enabled) setStatus(data);
        });
        fetch('/demo/status').then(response => response.json()).then(data => {
            if (active && data.enabled) { setStatus(data); unsubscribe = subscribeTracking(refresh); }
        }).catch(() => {});
        return () => { active = false; refresh.dispose(); unsubscribe(); };
    }, []);
    const simulate = useCallback(async action => {
        if (inFlight.current) return;
        inFlight.current = true;
        setBusy(true); setError('');
        try {
            const response = await fetch(`/demo/${action}`, { method: 'POST' });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            setStatus(data);
        } catch (err) { setError(err.message); setRunning(false); }
        finally { inFlight.current = false; setBusy(false); }
    }, []);

    const enabled = status?.enabled;
    useEffect(() => {
        if (!enabled || !running) return;
        let timer;
        const updateSchedule = () => {
            clearInterval(timer);
            if (!document.hidden) {
                timer = setInterval(() => { if (!document.hidden) void simulate('step'); }, 4000);
            }
        };
        updateSchedule();
        document.addEventListener('visibilitychange', updateSchedule);
        return () => {
            clearInterval(timer);
            document.removeEventListener('visibilitychange', updateSchedule);
        };
    }, [enabled, running, simulate]);

    if (!status) return null;
    return <section className="demo-panel">
        <strong>Demostración con datos ficticios</strong>
        <p>{status.source === 'browser' ? 'Simulación en este navegador. No conecta con equipos ni servidores reales. Los datos se reinician al recargar.' : 'Sin equipos ni base de datos reales.'} {status.source === 'browser' ? 'Puedes crear, editar y eliminar registros ficticios.' : 'Registros administrativos de solo lectura.'}</p>
        <button onClick={() => setRunning(current => !current)}>
            {running ? 'Pausar simulación' : 'Reanudar simulación'}
        </button>{' '}
        <button disabled={busy} onClick={() => simulate('reset')}>Reiniciar demo</button>
        <span style={{ marginLeft: 16 }}>{status.source === 'browser' ? 'Eventos simulados' : 'Eventos procesados una vez en el servidor'}: {status.processed}</span>
        {status.source === 'browser' && <span style={{ marginLeft: 16 }}>Asignados: {status.assigned} ? Sin asignar: {status.unassigned}</span>}
        {error && <p role="alert">{error}</p>}
    </section>;
}
