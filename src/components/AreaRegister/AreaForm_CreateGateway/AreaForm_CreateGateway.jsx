import React, { useState, useContext } from 'react';
import Swal from 'sweetalert2';
import { GatewayContext } from '../../../Context/GatewayProvider';
import "./AreaForm_CreateGateway.css";

export const AreaForm_CreateGateway = () => {
    const [formData, setFormData] = useState({
        MacAddress: '',
        Timestamp: '', // Añadir campo de timestamp
    });

    const { createGateway } = useContext(GatewayContext);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        try {
            await createGateway(formData);
            Swal.fire('¡Éxito!', 'Gateway creado exitosamente!', 'success');
            setFormData({
                MacAddress: '',
                Timestamp: '', // Limpiar campo de timestamp
            });
        } catch (error) {
            console.error('Error al crear el gateway:', error.message);
            Swal.fire('Error', 'Error al crear el gateway', 'error');
        }
    };

    return (
        <div>
            <h2 className='tituloTabla'>Registrar gateway</h2>
            <form className='form-employe' onSubmit={handleSubmit}>
                <label className="field-stack"><span>Direccion MAC</span><input
                    type="text"
                    aria-label="Direccion MAC" name="MacAddress"
                    placeholder='Mac Address'
                    value={formData.MacAddress}
                    required
                    onChange={handleChange}
                /></label>
                <label className="field-stack"><span>Fecha y hora</span><input
                    className='datetime-local'
                    type="datetime-local"
                    aria-label="Fecha y hora" name="Timestamp"
                    placeholder='Timestamp'
                    value={formData.Timestamp}
                    required
                    onChange={handleChange}
                /></label>
                <button type="submit">Crear</button>
            </form>
        </div>
    );
};
