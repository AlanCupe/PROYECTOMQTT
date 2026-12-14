import { HashRouter } from 'react-router-dom';
import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { PanelControl } from '../screens/PanelControl/PanelControl'

import { RegistroUsers } from '../screens/PanelControl/outlet/RegistroUsers';
import { Dashboard } from '../screens/Dashboard/Dashboard';
import Sidebar from '../components/Sidebar/Sidebar';
import Footer from '../components/Footer/Footer';
import './Router.css';
import AsignationBeacon from '../screens/PanelControl/outlet/AsignationBeacon';
import { UserProvider } from '../Context/UserProvider';
import Error from '../screens/Error';
import { RegistroBecons } from '../screens/PanelControl/outlet/RegistroBecons';
import { AreaAssignment_Gateway } from '../screens/PanelControl/outlet/AreaAssignment_Gateway/AreaAssignment_Gateway';
import { AreaRegister } from '../screens/PanelControl/outlet/AreaRegister/AreaRegister';
import Historial from '../screens/Historial/Historial';



const AppRouter = import.meta.env.VITE_STATIC_DEMO === 'true' ? HashRouter : BrowserRouter;

export const Router = () => {
    const [isSidebarOpen, setSidebarOpen] = useState(true);

    return (
        <AppRouter>
            <UserProvider>
            <div className={`app-shell ${isSidebarOpen ? "sidebar-expanded" : "sidebar-collapsed"}`}>
            <Sidebar isOpen={isSidebarOpen} toggle={() => setSidebarOpen(!isSidebarOpen)}/>
            <div className='main'>
                <Routes>
                    <Route path="/" element={<Navigate to={'/dashboard'}/>}  />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/historial" element={<Historial />} />
                    <Route path="/panelcontrol/*" element={<PanelControl />}>
                        <Route path=''  element={<Navigate to={'registrousers'}/>} />
                        <Route path="registrousers"  element={<RegistroUsers />} />
                        <Route path="registroibecons"  element={<RegistroBecons />} />
                        <Route path="beaconasignation"  element={<AsignationBeacon />} />
                        <Route path="arearegister"  element={<AreaRegister/>} />
                        <Route path="areaasignation"  element={<AreaAssignment_Gateway/>} />
                    </Route>
                  
                    <Route path='*' element={<Error/>}/>
                </Routes>
            </div>
            <Footer/>
            </div>
           </UserProvider>
           
        </AppRouter>
    );
};
