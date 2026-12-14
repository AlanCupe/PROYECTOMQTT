import React, { memo, useEffect } from 'react';
import './ProjectTable.css';

const ProjectTable = memo(({ data }) => {
   

    if (!data || data.length === 0) {
        return <div>No hay datos para mostrar.</div>;
    }

    return (
        <div className="table-scroll" role="region" aria-label="Tabla de datos" tabIndex={0}><table className='project-table'>
            <thead>
                <tr>
                    <th>NOMBRES Y APELLIDOS</th>
                    <th>BEACON</th>
                    <th>TIPO DE EVENTO</th>
                    <th>RSSI</th>
                    <th>FECHA Y HORA</th>
                   
                </tr>
            </thead>
            <tbody>
                {data.map((evento, indice) => (
                    <tr key={`${evento.iBeaconID} ${indice}`}>
                          <td data-label="NOMBRES Y APELLIDOS">{evento.PersonaNombreApellido ? `${evento.PersonaNombreApellido}` : "No asignado"}</td>
                        <td data-label="BEACON">{evento.BeaconMacAddress}</td>
                        <td data-label="TIPO DE EVENTO">{evento.TipoEvento =="Entrada"?<img className='inputIcon' src='img/input.png'/> : <img className='outputIcon' src='img/output.png'/>}</td>
                        <td data-label="RSSI">{evento.Rssi}</td>
                        <td data-label="FECHA Y HORA">{new Date(evento.Timestamp).toLocaleString()}</td>
                      
                    </tr>
                ))}
            </tbody>
        </table></div>
    );
});

export default ProjectTable;
