import React, { memo, useState } from 'react';
import './ProjectTable.css';

const ProjectTable = memo(({ data }) => {
    const [page, setPage] = useState(1);
    const rows = data || [];
    const pages = Math.max(1, Math.ceil(rows.length / 15));
    const currentPage = Math.min(page, pages);
    const visibleRows = rows.slice((currentPage - 1) * 15, currentPage * 15);

    return (
        <div className="stable-events"><div className="table-scroll" role="region" aria-label="Tabla de datos" tabIndex={0}><table className='project-table'>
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
                {visibleRows.map((evento, indice) => (
                    <tr key={`${evento.iBeaconID} ${indice}`}>
                          <td data-label="NOMBRES Y APELLIDOS">{evento.PersonaNombreApellido ? `${evento.PersonaNombreApellido}` : "No asignado"}</td>
                        <td data-label="BEACON">{evento.BeaconMacAddress}</td>
                        <td data-label="TIPO DE EVENTO">{evento.TipoEvento =="Entrada"?<img className='inputIcon' src='img/input.png'/> : <img className='outputIcon' src='img/output.png'/>}</td>
                        <td data-label="RSSI">{evento.Rssi}</td>
                        <td data-label="FECHA Y HORA">{new Date(evento.Timestamp).toLocaleString()}</td>
                      
                    </tr>
                ))}
                {Array.from({ length: Math.max(0, 5 - visibleRows.length) }, (_, index) => (
                    <tr className="empty-event-slot" aria-hidden={visibleRows.length > 0 || index > 0} key={`empty-${index}`}>
                        <td colSpan="5">{visibleRows.length === 0 && index === 0 ? 'No hay eventos recientes' : '\u00a0'}</td>
                    </tr>
                ))}
            </tbody>
        </table></div>
        {rows.length > 15 && <div className="pagination">
            <button disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>Anterior</button>
            <span>Pagina {currentPage} de {pages}</span>
            <button disabled={currentPage === pages} onClick={() => setPage(currentPage + 1)}>Siguiente</button>
        </div>}
        </div>
    );
});

export default ProjectTable;
