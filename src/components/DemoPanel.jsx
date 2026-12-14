import './DemoPanel.css';
import { useEffect, useState } from 'react';
import { subscribeTracking, coalesceRefresh } from '../services/trackingEvents';

export function DemoPanel() {
    const [status, setStatus] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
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
    if (!status) return null;
    const simulate = async action => {
        setBusy(true); setError('');
        try {
            const response = await fetch(`/demo/${action}`, { method: 'POST' });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            setStatus(data);
        } catch (err) { setError(err.message); }
        finally { setBusy(false); }
    };
    return <section className="demo-panel">
        <strong>Demostracion con datos ficticios</strong>
        <p>{status.source === 'browser' ? 'Simulacion en este navegador. No conecta con equipos ni servidores reales. Los datos se reinician al recargar.' : 'Sin equipos ni base de datos reales.'} {status.source === 'browser' ? 'Puedes probar las asignaciones de beacons.' : 'Registros administrativos de solo lectura.'}</p>
        <button disabled={busy} onClick={() => simulate('step')}>Simular deteccion</button>{' '}
        <button disabled={busy} onClick={() => simulate('reset')}>Reiniciar demo</button>
        <span style={{ marginLeft: 16 }}>{status.source === 'browser' ? 'Eventos simulados' : 'Eventos procesados una vez en el servidor'}: {status.processed}</span>
        {error && <p role="alert">{error}</p>}
    </section>;
}
