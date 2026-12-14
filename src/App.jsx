import { DemoPanel } from './components/DemoPanel';
import { Router } from './RouterFrontend/Router';

import "./App.css"
import { BeaconProvider } from './Context/BeaconProvider';
import { EventosBeaconsProvider } from './Context/EventosBeaconsProvider';
import { GatewayProvider } from './Context/GatewayProvider';
import { AreaAssigmentProvider } from './Context/AreaAssigmentProvider';


function App() {

    return (
       <>
       <DemoPanel/>
       <AreaAssigmentProvider>
       <EventosBeaconsProvider>
       <BeaconProvider>
        <GatewayProvider>       
        <Router/>
        </GatewayProvider>
       </BeaconProvider>
       </EventosBeaconsProvider>
       </AreaAssigmentProvider>

       </>
          
       
    );
}

export default App;