import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AppBusProvider } from './context/AppBusContext';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <AppBusProvider>
          <App />
        </AppBusProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
