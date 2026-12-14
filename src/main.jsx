import { installBrowserDemo } from './demo/browserDemo';
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import './responsive.css'

if (import.meta.env.VITE_STATIC_DEMO === 'true') installBrowserDemo();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
