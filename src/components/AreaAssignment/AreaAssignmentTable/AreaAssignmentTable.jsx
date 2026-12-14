import React, { useContext, useState, memo, useEffect } from "react";
import Modal from 'react-modal';
import { AreaAssigmentContext } from "../../../Context/AreaAssigmentProvider";
import * as XLSX from 'xlsx';
import "./AreaAssignmentTable.css";

Modal.setAppElement('#root');

export const AreaAssignmentTable = memo(() => {
  const { assignments, availableGateways, areas, updateAssignment, deleteAssignment } = useContext(AreaAssigmentContext);
  const [editData, setEditData] = useState(null);
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [filters, setFilters] = useState({
    macGateway: '',
    areaTrabajo: '',
    fechaAsignacion: ''
  });
  const [filteredData, setFilteredData] = useState(assignments);

  useEffect(() => {
    setFilteredData(assignments);
  }, [assignments]);

  const handleEdit = (item) => {
    setEditData(item);
  };

  const handleSave = async () => {
    try {
      await updateAssignment(editData.id, editData);
      setEditData(null);
    } catch (error) {
      console.error("Error saving data", error);
    }
  };

  const handleCancelClick = () => {
    setEditData(null);
  };

  const handleDelete = async (id) => {
    try {
      await deleteAssignment(id);
    } catch (error) {
      console.error("Error deleting data", error);
    }
  };

  const formatLocalDateTime = (dateTime) => {
    const localDate = new Date(dateTime);
    return localDate.toLocaleString();
  };

  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    setFilters(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  const applyFilters = () => {
    const filtered = assignments.filter(item => {
      return (
        (!filters.macGateway || item.macGateway.toLowerCase().includes(filters.macGateway.toLowerCase())) &&
        (!filters.areaTrabajo || item.areaTrabajo.toLowerCase().includes(filters.areaTrabajo.toLowerCase())) &&
        (!filters.fechaAsignacion || formatLocalDateTime(item.fechaAsignacion).includes(filters.fechaAsignacion))
      );
    });
    setFilteredData(filtered);
  };

  const handleDownloadFilteredReport = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredData.map(item => ({
      'MAC Gateway': item.macGateway,
      'Área de Trabajo': item.areaTrabajo,
      'Fecha de Asignación': formatLocalDateTime(item.fechaAsignacion)
    })));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Filtered Area Assignments");
    XLSX.writeFile(workbook, "FilteredAreaAssignmentsReport.xlsx");
  };

  return (
    <div>
      <button className="btn-filter" onClick={() => setModalIsOpen(true)}>Ver y Descargar Reporte</button>
      <Modal
        isOpen={modalIsOpen}
        onRequestClose={() => setModalIsOpen(false)}
        contentLabel="Filtrar y Descargar"
        className="modal"
        overlayClassName="overlay"
      >
        <button className="close-button" onClick={() => setModalIsOpen(false)}>×</button>
        <h2>Filtrar Asignaciones</h2>
        <div className="filter-container">
          <input aria-label="MAC Gateway:" type="text" name="macGateway" value={filters.macGateway} onChange={handleFilterChange}  className="filter-input" placeholder="MAC Gateway:"/>
          <input aria-label="  Área de Trabajo:" type="text" name="areaTrabajo" value={filters.areaTrabajo} onChange={handleFilterChange}  className="filter-input" placeholder="  Área de Trabajo:"/>
          <input aria-label="Fecha de Asignación:" type="text" name="fechaAsignacion" value={filters.fechaAsignacion} onChange={handleFilterChange} className="filter-input" placeholder="Fecha de Asignación:" />
          <button className="filter-button" onClick={applyFilters}>Aplicar Filtros</button>
        </div>
        <div className="modal-content">
          <div className="table-scroll" role="region" aria-label="Tabla de datos" tabIndex={0}><table>
            <thead>
              <tr>
                <th>MAC Gateway</th>
                <th>Área de Trabajo</th>
                <th>Fecha de Asignación</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((item) => (
                <tr key={item.id}>
                  <td data-label="MAC Gateway">{item.macGateway}</td>
                  <td data-label="Área de Trabajo">{item.areaTrabajo}</td>
                  <td data-label="Fecha de Asignación">{formatLocalDateTime(item.fechaAsignacion)}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        </div>
        <button className="download-button" onClick={handleDownloadFilteredReport}>Descargar Reporte Filtrado</button>
      </Modal>
      <div className="table-scroll" role="region" aria-label="Tabla de datos" tabIndex={0}><table>
        <thead>
          <tr>
            <th>MAC Gateway</th>
            <th>Área de Trabajo</th>
            <th>Fecha de Asignación</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {assignments.map((item) => (
            <tr key={item.id}>
              <td data-label="MAC Gateway">
                {editData && editData.id === item.id ? (
                  <select
                    value={editData.macGateway}
                    onChange={(e) => setEditData({ ...editData, macGateway: e.target.value })}
                  >
                    <option value="">Seleccione un Gateway</option>
                    {!availableGateways.some(gateway => gateway.MacAddress === item.macGateway) && (
                      <option value={item.macGateway}>{item.macGateway}</option>
                    )}
                    {availableGateways.map((gateway) => (
                      <option key={gateway.GatewayID} value={gateway.MacAddress}>
                        {gateway.MacAddress}
                      </option>
                    ))}
                  </select>
                ) : (
                  item.macGateway
                )}
              </td>
              <td data-label="Área de Trabajo">
                {editData && editData.id === item.id ? (
                  <select
                    value={editData.areaTrabajo}
                    onChange={(e) => setEditData({ ...editData, areaTrabajo: e.target.value })}
                  >
                    <option value="">Seleccione un Área</option>
                    {areas.map((area) => (
                      <option key={area.AreaID} value={area.Nombre}>
                        {area.Nombre}
                      </option>
                    ))}
                  </select>
                ) : (
                  item.areaTrabajo
                )}
              </td>
              <td data-label="Fecha de Asignación">{formatLocalDateTime(item.fechaAsignacion)}</td>
              <td data-label="Acciones">
                {editData && editData.id === item.id ? (
                  <div className='containerButton'>
                    <button type="button" className="icon-action" onClick={handleSave} aria-label="Guardar"><img   src='img/save.png' alt="Guardar" /></button>
                    <button type="button" className="icon-action" onClick={handleCancelClick} aria-label="Cancelar"><img   src='img/cancelled.png' alt="Cancelar" /></button>
                  </div>
                ) : (
                  <div className='containerButton'>
                    <button type="button" className="icon-action" onClick={() => handleEdit(item)} aria-label="Editar"><img   src='img/edit.png' alt="Editar" /></button>
                    <button type="button" className="icon-action" onClick={() => handleDelete(item.id)} aria-label="Eliminar"><img   src='img/delete.png' alt="Eliminar" /></button>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table></div>
    </div>
  );
});
