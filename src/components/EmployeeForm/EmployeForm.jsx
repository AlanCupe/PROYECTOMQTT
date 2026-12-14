import React, { useState, useContext, memo } from 'react';
import { UserContext } from '../../Context/UserProvider';
import Swal from 'sweetalert2';
import './EmployeForm.css'
import { API_URL } from '../../config';

const EmployeeForm =memo( () => {
    const [formData, setFormData] = useState({
        Nombre: '',
        Apellido: '',
        Dni: '',
        Cargo: '',
        Empresa: ''
    });
    const [error, setError] = useState('');
    const { addUser } = useContext(UserContext);

    const handleChange = (e) => {
        const { name, value } = e.target;
        
        // Validación para el DNI
        if (name === 'Dni' && value && !/^\d*$/.test(value)) {
            setError('El DNI solo debe contener números.');
            return;
        }
        // Validación para Nombre y Apellido, solo permitir letras y espacios
        if ((name === 'Nombre' || name === 'Apellido') && value && !/^[a-zA-Z\s]*$/.test(value)) {
            setError('El ' + name + ' solo debe contener letras y espacios.');
            return;
        } else {
            setError('');  // Limpia el error cuando el input es válido
        }

        setFormData(prevState => ({
            ...prevState,
            [name]: value
        }));
    };

     const handleSubmit = (e) => {
        e.preventDefault();

        // Verificar la longitud del DNI
        if (formData.Dni.length !== 8) {
            setError('El DNI debe tener exactamente 8 dígitos.');
            return;
        }

        fetch(`/personas`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        })
        .then(response => {
            if (!response.ok) {
                if (response.status === 400) {
                    response.json().then(data => {
                        setError(data.message);
                        throw new Error(data.message);
                    });
                } else {
                    throw new Error('Network response was not ok.');
                }
            }
            return response.json();
        })
        .then(data => {
            addUser(data);
            Swal.fire({
                title: '¡Éxito!',
                text: 'Empleado creado correctamente',
                icon: 'success',
                confirmButtonText: 'Ok'
            });
            setFormData({
                Nombre: '',
                Apellido: '',
                Dni: '',
                Cargo: '',
                Empresa: ''
            });
            setError('');
        })
        .catch((error) => {
            console.error('Error:', error);
            Swal.fire({
                title: 'Error',
                text: 'No se pudo crear el empleado',
                icon: 'error',
                confirmButtonText: 'Cerrar'
            });
        });
        
    };
    return (
        <div className='form-container employee-card'>
            <div className='titleRegister'><h2 className='tituloTabla'>Registrar personal</h2></div>
            <form onSubmit={handleSubmit}>
                <div className='employee-fields'>
                    <div className="employee-field"><label htmlFor="Nombre">Nombre</label><input type="text" id="Nombre" name="Nombre" value={formData.Nombre} onChange={handleChange} /></div>
                    <div className="employee-field"><label htmlFor="Apellido">Apellido</label><input type="text" id="Apellido" name="Apellido" value={formData.Apellido} onChange={handleChange} /></div>
                    <div className="employee-field"><label htmlFor="Dni">DNI</label><input type="text" id="Dni" name="Dni" value={formData.Dni} onChange={handleChange} /></div>
                    <div className="employee-field"><label htmlFor="Cargo">Puesto</label><input type="text" id="Cargo" name="Cargo" value={formData.Cargo} onChange={handleChange} /></div>
                    <div className="employee-field"><label htmlFor="Empresa">Empresa</label><input type="text" id="Empresa" name="Empresa" value={formData.Empresa} onChange={handleChange} /></div>
                    {error && <p className="error">{error}</p>}
                    <div className="employee-actions">
                        <button type="submit">Registrar persona</button>
                    </div>
                </div>
            </form>
        </div>
    );
});

export default EmployeeForm;
