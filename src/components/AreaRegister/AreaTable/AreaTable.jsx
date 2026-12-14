// components/AreaRegister/AreaTable/AreaTable.jsx
import React, { useContext, useState,memo} from "react";
import { AreaRegisterContext } from "../../../Context/AreaRegisterProvider";

export const AreaTable = memo(() => {
  const { areas, updateArea, deleteArea } = useContext(AreaRegisterContext);
  const [editArea, setEditArea] = useState(null);
  const [newAreaName, setNewAreaName] = useState("");
  const [error, setError] =useState('')

  const handleEdit = (area) => {
    setEditArea(area);
    setNewAreaName(area.Nombre);
  };

  const handleDelete = async (id) => {
    await deleteArea(id);
  };

  const handleSave = async () => {
    await updateArea(editArea.AreaID, newAreaName);
    setEditArea(null);
  };
  const handleCancelClick =async () => {
    setEditArea(null);
    setError('');
};

  return (
    <div className="table-scroll" role="region" aria-label="Tabla de datos" tabIndex={0}><table className="tabla">
      <thead>
        <tr>
          <th>Nombre</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        {areas.map((area) => (
          <tr key={area.AreaID}>
            <td data-label="Nombre">
              {editArea && editArea.AreaID === area.AreaID ? (
                <input aria-label="Nombre del ?rea"
                  value={newAreaName}
                  onChange={(e) => setNewAreaName(e.target.value)}
                />
              ) : (
                area.Nombre
              )}
            </td>
            <td data-label="Acciones">
              {editArea && editArea.AreaID === area.AreaID ? (
                <>

                <div className='containerButton'>
                                    <button type="button" className="icon-action" onClick={handleSave} aria-label="Guardar area"><img alt="Guardar" src='img/save.png'/></button>
                                   <button type="button" className="icon-action" onClick={handleCancelClick} aria-label="Cancelar"><img alt="Cancelar" src="img/cancelled.png"/></button>


                                    </div>
              </>

              ) : (
                <>
                  <div className="containerButton">
                    <button type="button" className="icon-action" onClick={() => handleEdit(area)} aria-label="Editar area"><img alt="Editar" src="img/edit.png" /></button>

                    <button type="button" className="icon-action" onClick={() => handleDelete(area.AreaID)} aria-label="Eliminar area"><img src="img/delete.png" alt="Eliminar" /></button>
                  </div>
                </>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table></div>
  );
});
