import './DemoPanel.css';
import { useCallback, useEffect, useRef, useState } from 'react';

export function DemoPanel() {
    const [status, setStatus] = useState(null);
    const [running, setRunning] = useState(true);
    const inFlight = useRef(false);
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
        fetch('/demo/status').then(response => response.json()).then(data => {
            if (active && data.enabled) setStatus(data);
        }).catch(() => {});
        return () => { active = false; };
    }, []);
    const simulate = useCallback(async action => {
        if (inFlight.current) return;
        inFlight.current = true;
        setError('');
        try {
            const response = await fetch(`/demo/${action}`, { method: 'POST' });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            setStatus(data);
        } catch (err) { setError(err.message); setRunning(false); }
        finally { inFlight.current = false; }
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

    return error ? <p className="demo-error" role="alert">{error}</p> : null;
}
