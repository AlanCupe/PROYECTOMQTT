import React from 'react';
import Select from '../../../components/ResponsiveSelect';
import './EventosBeaconsFilter.css';

const EventosBeaconsFilter = ({
  filtroUsuario,
  filtroMacBeacon,
  filtroFechaInicio,
  filtroFechaFin,
  filtroUbicacion,
  filtroTipoEvento,

  setFiltroUsuario,
  setFiltroMacBeacon,
  setFiltroFechaInicio,
  setFiltroFechaFin,
  setFiltroUbicacion,
  setFiltroTipoEvento,
  usuarios,
  macs,
  ubicaciones,
  tiposEvento,
  onExport,
  total
}) => {
  // Función para obtener opciones únicas
  const getUniqueOptions = (items) => {
    const uniqueItems = Array.from(new Set(items)); // Elimina duplicados
    return uniqueItems.map(item => ({ value: item, label: item }));
  };

  // Convertir arrays a opciones únicas para react-select
  const usuarioOptions = getUniqueOptions(usuarios);
  const macOptions = getUniqueOptions(macs);
  const ubicacionOptions = getUniqueOptions(ubicaciones);
  const tipoEventoOptions = getUniqueOptions(tiposEvento);




  const limpiarTodosLosCampos = () => {


    setFiltroFechaInicio('');
    setFiltroFechaFin('');
    setFiltroUbicacion('');
    setFiltroTipoEvento('');
    setFiltroUsuario('');
    setFiltroMacBeacon('');
  };
  return (
    <section className="event-filter-card" aria-labelledby="event-filter-title">
      <h2 id="event-filter-title">Filtrar eventos</h2>
      <div className="event-filter-options">
        <div className="event-field"><label htmlFor="evento-usuario">Usuario</label><Select inputId="evento-usuario"
  isClearable
  options={usuarioOptions}
  value={usuarioOptions.find(option => option.value === filtroUsuario) || null}
  onChange={option => setFiltroUsuario(option ? option.value : '')} // Cambiado para manejar null como ''

  placeholder="Filtrar por usuario"
/></div>
        <div className="event-field"><label htmlFor="evento-mac">Dirección MAC</label><Select inputId="evento-mac"
  isClearable
  options={macOptions}
  value={macOptions.find(option => option.value === filtroMacBeacon) || null}
  onChange={option => setFiltroMacBeacon(option ? option.value : '')} // Cambiado para manejar null como ''

  placeholder="Filtrar por MAC"
/></div>
        <div className="event-field"><label htmlFor="evento-ubicacion">Ubicación</label><Select inputId="evento-ubicacion"
  isClearable
  options={ubicacionOptions} // Opciones para el select de ubicaciones
  value={ubicacionOptions.find(option => option.value === filtroUbicacion)||null} // Asegura que el select muestre el valor actual del estado
  onChange={option => setFiltroUbicacion(option ? option.value : '')} // Actualiza el estado cuando cambia el select

  placeholder="Filtrar por ubicación"
/></div>
        <div className="event-field"><label htmlFor="evento-tipo">Tipo de evento</label><Select inputId="evento-tipo"
  isClearable
  options={tipoEventoOptions} // Opciones para el select de tipos de evento
  value={tipoEventoOptions.find(option => option.value === filtroTipoEvento)||null} // Asegura que el select muestre el valor actual del estado
  onChange={option => setFiltroTipoEvento(option ? option.value : '')} // Actualiza el estado cuando cambia el select

  placeholder="Filtrar por tipo de evento"
/></div>
      </div>
      <fieldset className="event-filter-dates">
        <legend>Rango de fechas</legend>
        <div className="event-filter-options">
          <div className="event-field">
        <label htmlFor="fechaInicio">Desde</label>
      <input
        id='fechaInicio'
        name='fechaInicio'
        type="datetime-local"
        value={filtroFechaInicio}
        onChange={e => setFiltroFechaInicio(e.target.value)}
        placeholder="Fecha de inicio"
      />
      </div>
          <div className="event-field">
      <label htmlFor="fechaFin">Hasta</label>
      <input
        id='fechaFin'
        name='fechaFin'
        type="datetime-local"
        value={filtroFechaFin}
        onChange={e => setFiltroFechaFin(e.target.value)}
        placeholder="Fecha de fin"
      />
      </div>
        </div>
      </fieldset>
      <div className="event-filter-actions">
        <span>{total} {total === 1 ? 'evento' : 'eventos'}</span>
        <button type="button" className="action-secondary" onClick={limpiarTodosLosCampos}>Limpiar filtros</button>
        <button type="button" className="action-primary" disabled={!total} onClick={onExport}>Descargar Excel</button>
      </div>
    </section>
  );
};

export default EventosBeaconsFilter;
