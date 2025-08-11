import React, { createContext, useState, useMemo, useContext } from 'react';
import { createTheme, ThemeProvider as MuiThemeProvider } from '@mui/material/styles';

// Cria o Contexto
const ThemeContext = createContext();

// Componente Provedor
export const CustomThemeProvider = ({ children }) => {
    const [mode, setMode] = useState('light'); // 'light' como padrão

    // Objeto para alternar o modo, memorizado para performance
    const colorMode = useMemo(
        () => ({
            toggleColorMode: () => {
                setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'));
            },
            mode,
        }),
        [mode],
    );

    // Cria o tema do Material-UI baseado no modo atual
    const theme = useMemo(
        () =>
            createTheme({
                palette: {
                    mode: mode,
                    primary: {
                        main: '#43265F', // Cor principal do cliente
                    },
                },
                shape: {
                    borderRadius: 8,
                }
            }),
        [mode],
    );

    // O valor que nosso contexto vai fornecer para os componentes filhos
    const providerValue = {
        mode,
        toggleColorMode: colorMode.toggleColorMode,
        theme, // Incluímos o objeto theme aqui
    };

    return (
        <ThemeContext.Provider value={providerValue}>
            {/* O MuiThemeProvider usa o tema que criamos */}
            <MuiThemeProvider theme={theme}>
                {children}
            </MuiThemeProvider>
        </ThemeContext.Provider>
    );
};

// Hook customizado para usar o contexto facilmente
export const useCustomTheme = () => useContext(ThemeContext);