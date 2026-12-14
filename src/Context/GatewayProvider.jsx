import { subscribeTracking, coalesceRefresh } from '../services/trackingEvents';
import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../config';

export const GatewayContext = createContext();

export const GatewayProvider = ({ children }) => {
    const [gateways, setGateways] = useState([]);
    const [areas, setAreas] = useState([]);
    const [asignaciones, setAsignaciones] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);


    useEffect(() => {
        const refresh = coalesceRefresh(fetchGateways);
        const unsubscribe = subscribeTracking(refresh);
        return () => { refresh.dispose(); unsubscribe(); };
    }, []);

    useEffect(() => {
        const fetchAllData = async () => {
            try {
                await Promise.all([fetchGateways(), fetchAreas(), fetchAsignaciones()]);
                setLoading(false);
            } catch (err) {
                setError(err.message);
                setLoading(false);
            }
        };
        fetchAllData();
    }, []);

    useEffect(() => {
        const deadlines = gateways.filter(gateway => gateway.isOnline && !gateway.Simulation)
            .map(gateway => new Date(gateway.LastHeartbeat).getTime() + 7000);
        if (!deadlines.length) return;
        const timeout = setTimeout(() => {
            const now = Date.now();
            setGateways(previous => previous.map(gateway => ({
                ...gateway,
                isOnline: gateway.Simulation ? gateway.isOnline : now - new Date(gateway.LastHeartbeat).getTime() < 7000,
            })));
        }, Math.max(0, Math.min(...deadlines) - Date.now()));
        return () => clearTimeout(timeout);
    }, [gateways]);

    const fetchGateways = async () => {
        const response = await axios.get(`/gatewayregister`);
        setGateways(response.data.map(gateway => ({
            ...gateway,
            isOnline: gateway.Simulation ? gateway.isOnline : Date.now() - new Date(gateway.LastHeartbeat).getTime() < 7000,
        })));
    };

    const fetchAreas = async () => {
        const response = await axios.get(`/areas`);
        setAreas(response.data);
    };

    const createGateway = async (gatewayData) => {
        await axios.post(`/gatewayregister`, gatewayData);
        fetchGateways();
    };

    const updateGateway = async (id, macAddress, timestamp) => {
        console.log("Datos Recibidos:", id, macAddress, timestamp);
    
        // Verificar si timestamp es una cadena y convertirla a un objeto Date si es necesario
        if (typeof timestamp === 'string') {
            timestamp = new Date(timestamp);
        }
    
        // Verificar si timestamp es un objeto Date
        if (!(timestamp instanceof Date && !isNaN(timestamp))) {
            console.error("El timestamp no es un objeto Date válido");
            return;
        }
    
        // Formatear el timestamp como una cadena ISO
        const formattedTimestamp = timestamp.toISOString();
    
        await axios.put(`/gatewayregister/${id}`, { GatewayID:id,MacAddress: macAddress, Timestamp: formattedTimestamp });
        console.log("Datos enviados:", { GatewayID:id,MacAddress: macAddress, Timestamp: formattedTimestamp });
        fetchGateways();
    };
    
    

    const deleteGateway = async (id) => {
        await axios.delete(`/gatewayregister/${id}`);
        fetchGateways();
    };

    const fetchAsignaciones = async () => {
        const response = await axios.get(`/asignaciongatewaysareas`);
        setAsignaciones(response.data);
    };

    return (
        <GatewayContext.Provider value={{ gateways, createGateway, updateGateway, deleteGateway, areas, fetchAsignaciones, asignaciones, setAsignaciones, loading, error }}>
            {children}
        </GatewayContext.Provider>
    );
};
