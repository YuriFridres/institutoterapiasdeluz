import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { CustomThemeProvider } from './context/ThemeContext'; // Importe nosso provedor customizado
import CssBaseline from '@mui/material/CssBaseline';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <React.StrictMode>
        <CustomThemeProvider>
            <CssBaseline />
            <AuthProvider>
                <App />
                <ToastContainer position="bottom-right" autoClose={3000} hideProgressBar={false} />
            </AuthProvider>
        </CustomThemeProvider>
    </React.StrictMode>
);