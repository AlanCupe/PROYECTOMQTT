import React, { memo, useContext, useState } from 'react';
import { GatewayContext } from '../../../Context/GatewayProvider';

export const GatewayTable = memo(() => {
  const { gateways, updateGateway, deleteGateway } = useContext(GatewayContext);
  const [editGateway, setEditGateway] = useState(null);
  const [newMacAddress, setNewMacAddress] = useState('');
  const [newTimestamp, setNewTimestamp] = useState('');
  const [error, setError] = useState('');

  const formatDate = (date) => {
    if (!date) return 'N/A';
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
  };

  const handleEdit = (gateway) => {
    setEditGateway(gateway);
    setNewMacAddress(gateway.MacAddress);
    setNewTimestamp(new Date(new Date(gateway.Timestamp).getTime() - new Date(gateway.Timestamp).getTimezoneOffset() * 60000).toISOString().slice(0, 16));
  };

  const handleDelete = async (id) => {
    await deleteGateway(id);
  };

  const handleSave = async () => {
    try {
        const formattedTimestamp = new Date(newTimestamp).toISOString(); // Asegura el formato adecuado
        //console.log("Nuevo Timestamp:", formattedTimestamp);
        //console.log("Datos a enviar al backend:", editGateway.GatewayID, newMacAddress, formattedTimestamp); // Nuevo console.log para verificar los datos antes de enviarlos al backend
        await updateGateway(editGateway.GatewayID, newMacAddress, formattedTimestamp);
        setEditGateway(null); // Restablecer el estado de edición después de guardar
    } catch (error) {
        console.error("Error al actualizar el gateway:", error);
        setError("Error al actualizar el gateway");
    }
  };


  const handleCancelClick = () => {
    setEditGateway(null);
    setNewMacAddress(editGateway.MacAddress);
    setNewTimestamp(formatDate(editGateway.Timestamp));
  };

  return (
    <div className="table-scroll" role="region" aria-label="Tabla de datos" tabIndex={0}><table className='tabla'>
      <thead>
        <tr>
          <th>MAC Address</th>
          <th>Timestamp</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        {gateways.map((gateway,index) => (
          <tr key={gateway.GatewayID || index}>
            <td data-label="MAC Address">
              {editGateway && editGateway.GatewayID === gateway.GatewayID ? (
                <input value={newMacAddress} onChange={e => setNewMacAddress(e.target.value)} />
              ) : (
                gateway.MacAddress
              )}
            </td>
            <td data-label="Timestamp">
              {editGateway && editGateway.GatewayID === gateway.GatewayID ? (
                <input
                  type="datetime-local"
                  value={newTimestamp}
                  onChange={e => setNewTimestamp(e.target.value)}
                />
              ) : (
                formatDate(gateway.Timestamp)
              )}
            </td>
            <td data-label="Acciones">
              {editGateway && editGateway.Timestamp === gateway.Timestamp ? (
                <div className='containerButton'>
                  <button type="button" className="icon-action" onClick={handleSave} aria-label="Save"><img   src='img/save.png' alt="Save" /></button>
                  <button type="button" className="icon-action" onClick={handleCancelClick} aria-label="Cancel"><img   src='img/cancelled.png' alt="Cancel" /></button>
                </div>
              ) : (
                <div className='containerButton'>
                  <button type="button" className="icon-action" onClick={() => handleEdit(gateway)} aria-label="Edit"><img   src='img/edit.png' alt="Edit" /></button>
                  <button type="button" className="icon-action" onClick={() => handleDelete(gateway.GatewayID)} aria-label="Delete"><img   src='img/delete.png' alt="Delete" /></button>
                </div>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table></div>
  );
});
