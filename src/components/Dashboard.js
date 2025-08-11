import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../firebaseConfig';
import { useAuth } from '../context/AuthContext';
import { useCustomTheme } from '../context/ThemeContext'; // ÚNICO HOOK DE TEMA
import CreatePostForm from './CreatePostForm';
import PostList from './PostList';
import DashboardPostList from './DashboardPostList';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import {
    Box,
    Drawer,
    AppBar,
    Toolbar,
    List,
    Typography,
    Divider,
    IconButton,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Container,
    Grid,
    Card,
    CardContent,
    Avatar,
    Menu,
    MenuItem,
    Badge,
    Tooltip,
    Paper,
    useMediaQuery,
    Fab,
} from '@mui/material';
import {
    Menu as MenuIcon,
    ChevronLeft as ChevronLeftIcon,
    Dashboard as DashboardIcon,
    PostAdd as PostAddIcon,
    List as ListIcon,
    Settings as SettingsIcon,
    ExitToApp as LogoutIcon,
    AccountCircle,
    Notifications as NotificationsIcon,
    Brightness4 as DarkModeIcon,
    Brightness7 as LightModeIcon,
    Add as AddIcon,
} from '@mui/icons-material';
// O componente PostList já é para listar, então não precisamos de um 'ListIcon' separado
// import { List as ListIcon } from '@mui/icons-material';
import CourseLinkManager from './CourseLinkManager';

const drawerWidth = 240;

const Dashboard = () => {
    const { currentUser } = useAuth();
    // AQUI ESTÁ A MUDANÇA PRINCIPAL:
    const { mode, toggleColorMode, theme } = useCustomTheme();
    const navigate = useNavigate();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    const [open, setOpen] = useState(!isMobile);
    const [anchorEl, setAnchorEl] = useState(null);
    const [selectedSection, setSelectedSection] = useState('dashboard');

    const handleDrawerToggle = () => {
        setOpen(!open);
    };

    const handleMenu = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = async () => {
        try {
            await signOut(auth);
            toast.success('Logout realizado com sucesso!');
            navigate('/login');
        } catch (error) {
            console.error("Erro ao fazer logout:", error);
            toast.error('Erro ao fazer logout');
        }
    };

    // Renomeado para não conflitar com a variável 'theme'
    const handleToggleTheme = () => {
        toggleColorMode();
        toast.info(`Modo ${mode === 'light' ? 'escuro' : 'claro'} ativado`);
    };

    const menuItems = [
        { id: 'dashboard', text: 'Dashboard', icon: <DashboardIcon /> },
        { id: 'add', text: 'Adicionar Notificação', icon: <PostAddIcon /> },
        { id: 'list', text: 'Listar Notificações', icon: <ListIcon /> }, // Supondo que você queira um ícone de lista
        { id: 'settings', text: 'Configurações', icon: <SettingsIcon /> },
    ];

    const getUserInitials = (email) => {
        if (!email) return 'U';
        return email.substring(0, 2).toUpperCase();
    };

    const renderContent = () => {
        switch (selectedSection) {
            case 'dashboard':
                return (
                    <Box sx={{ width: '100%', overflow: 'hidden' }}>
                        <Grid container spacing={3}>
                            <Grid item xs={12}>
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5 }}
                                >
                                    <Paper
                                        elevation={0}
                                        sx={{
                                            p: 3,
                                            background: mode === 'light'
                                                ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                                                : 'linear-gradient(135deg, #424242 0%, #616161 100%)',
                                            color: 'white',
                                            borderRadius: 2,
                                            mb: 2
                                        }}
                                    >
                                        <Typography variant="h4" gutterBottom>
                                            Bem-vindo ao Dashboard
                                        </Typography>
                                        <Typography variant="body1">
                                            {currentUser && `Você está logado como: ${currentUser.email}`}
                                        </Typography>
                                    </Paper>
                                </motion.div>
                            </Grid>

                            <Grid item xs={12}>
                                <Box sx={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: 3,
                                    width: '100%'
                                }}>
                                    <motion.div
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.2, duration: 0.5 }}
                                    >
                                        <Card
                                            sx={{
                                                minHeight: '400px',
                                                maxHeight: { xs: 'none', lg: '600px' },
                                                display: 'flex',
                                                flexDirection: 'column',
                                                overflow: 'hidden'
                                            }}
                                        >
                                            <CardContent sx={{ flex: 1, overflow: 'auto', p: 3 }}>
                                                <Typography variant="h5" gutterBottom color="primary">
                                                    <PostAddIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                                                    Adicionar Nova Notificação
                                                </Typography>
                                                <Divider sx={{ my: 2 }} />
                                                <Box sx={{ overflow: 'visible' }}>
                                                    <CreatePostForm />
                                                </Box>
                                            </CardContent>
                                        </Card>
                                    </motion.div>

                                    <motion.div
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.3, duration: 0.5 }}
                                    >
                                        <Card
                                            sx={{
                                                minHeight: '400px',
                                                maxHeight: { xs: 'none', lg: '600px' },
                                                display: 'flex',
                                                flexDirection: 'column',
                                                overflow: 'hidden'
                                            }}
                                        >
                                            <CardContent
                                                sx={{
                                                    flex: 1,
                                                    overflow: 'auto',
                                                    p: 3,
                                                    '&::-webkit-scrollbar': {
                                                        width: '8px',
                                                    },
                                                    '&::-webkit-scrollbar-track': {
                                                        background: '#f1f1f1',
                                                        borderRadius: '4px',
                                                    },
                                                    '&::-webkit-scrollbar-thumb': {
                                                        background: '#888',
                                                        borderRadius: '4px',
                                                        '&:hover': {
                                                            background: '#555',
                                                        }
                                                    }
                                                }}
                                            >
                                                <Typography variant="h5" gutterBottom color="primary">
                                                    <ListIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                                                    Notificações Recentes
                                                </Typography>
                                                <Divider sx={{ my: 2 }} />
                                                <Box sx={{ overflow: 'visible' }}>
                                                    <DashboardPostList />
                                                </Box>
                                            </CardContent>
                                        </Card>
                                    </motion.div>
                                </Box>
                            </Grid>
                        </Grid>
                    </Box>
                );

            case 'add':
                return (
                    <Box sx={{ width: '100%', maxWidth: '900px', mx: 'auto' }}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.3 }}
                        >
                            <Card sx={{ overflow: 'visible' }}>
                                <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                                    <Typography variant="h5" gutterBottom color="primary">
                                        <PostAddIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                                        Adicionar Nova Notificação
                                    </Typography>
                                    <Divider sx={{ my: 2 }} />
                                    <Box sx={{ overflow: 'visible' }}>
                                        <CreatePostForm />
                                    </Box>
                                </CardContent>
                            </Card>
                        </motion.div>
                    </Box>
                );

            case 'list':
                return (
                    <Box sx={{ width: '100%' }}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.3 }}
                        >
                            <Card>
                                <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                                    <Typography variant="h5" gutterBottom color="primary">
                                        <ListIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                                        Todas as Notificações
                                    </Typography>
                                    <Divider sx={{ my: 2 }} />
                                    <Box sx={{ overflow: 'visible' }}>
                                        <PostList />
                                    </Box>
                                </CardContent>
                            </Card>
                        </motion.div>
                    </Box>
                );

            case 'settings':
                return (
                    <Box sx={{ width: '100%', maxWidth: '900px', mx: 'auto' }}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.3 }}
                        >
                            <Card>
                                <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                                    <Typography variant="h5" gutterBottom color="primary">
                                        <SettingsIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                                        Configurações
                                    </Typography>
                                    <Divider sx={{ my: 2 }} />
                                    <CourseLinkManager />
                                </CardContent>
                            </Card>
                        </motion.div>
                    </Box>
                );

            default:
                return null;
        }
    };

    return (
        <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
            <AppBar
                position="fixed"
                sx={{
                    width: { xs: '100%', sm: `calc(100% - ${open ? drawerWidth : 0}px)` },
                    ml: { xs: 0, sm: `${open ? drawerWidth : 0}px` },
                    transition: theme.transitions.create(['margin', 'width'], {
                        easing: theme.transitions.easing.sharp,
                        duration: theme.transitions.duration.leavingScreen,
                    }),
                    background: mode === 'light'
                        ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                        : 'linear-gradient(135deg, #1e1e1e 0%, #424242 100%)',
                    zIndex: theme.zIndex.drawer + 1,
                }}
            >
                <Toolbar>
                    <IconButton
                        color="inherit"
                        aria-label="open drawer"
                        onClick={handleDrawerToggle}
                        edge="start"
                        sx={{ mr: 2 }}
                    >
                        {open ? <ChevronLeftIcon /> : <MenuIcon />}
                    </IconButton>

                    <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
                        Dashboard Administrativo
                    </Typography>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Tooltip title="Alternar tema">
                            <IconButton color="inherit" onClick={handleToggleTheme}>
                                {mode === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
                            </IconButton>
                        </Tooltip>

                        <Tooltip title="Notificações">
                            <IconButton color="inherit">
                                <Badge badgeContent={3} color="error">
                                    <NotificationsIcon />
                                </Badge>
                            </IconButton>
                        </Tooltip>

                        <Tooltip title="Conta">
                            <IconButton
                                onClick={handleMenu}
                                size="large"
                                aria-label="account of current user"
                                aria-controls="menu-appbar"
                                aria-haspopup="true"
                                color="inherit"
                            >
                                <Avatar sx={{ width: 32, height: 32, bgcolor: 'rgba(255,255,255,0.3)' }}>
                                    {getUserInitials(currentUser?.email)}
                                </Avatar>
                            </IconButton>
                        </Tooltip>

                        <Menu
                            id="menu-appbar"
                            anchorEl={anchorEl}
                            anchorOrigin={{
                                vertical: 'bottom',
                                horizontal: 'right',
                            }}
                            keepMounted
                            transformOrigin={{
                                vertical: 'top',
                                horizontal: 'right',
                            }}
                            open={Boolean(anchorEl)}
                            onClose={handleClose}
                        >
                            <MenuItem disabled>
                                <Typography variant="body2">
                                    {currentUser?.email}
                                </Typography>
                            </MenuItem>
                            <Divider />
                            <MenuItem onClick={() => { handleClose(); setSelectedSection('settings'); }}>
                                <ListItemIcon>
                                    <SettingsIcon fontSize="small" />
                                </ListItemIcon>
                                Configurações
                            </MenuItem>
                            <MenuItem onClick={handleLogout}>
                                <ListItemIcon>
                                    <LogoutIcon fontSize="small" />
                                </ListItemIcon>
                                Sair
                            </MenuItem>
                        </Menu>
                    </Box>
                </Toolbar>
            </AppBar>

            <Drawer
                sx={{
                    width: drawerWidth,
                    flexShrink: 0,
                    '& .MuiDrawer-paper': {
                        width: drawerWidth,
                        boxSizing: 'border-box',
                        background: theme.palette.background.paper,
                        borderRight: `1px solid ${theme.palette.divider}`,
                        zIndex: theme.zIndex.drawer,
                    },
                }}
                variant={isMobile ? "temporary" : "persistent"}
                anchor="left"
                open={open}
                onClose={handleDrawerToggle}
                ModalProps={{
                    keepMounted: true,
                }}
            >
                <Toolbar />
                <Box sx={{ overflow: 'auto' }}>
                    <List>
                        {menuItems.map((item) => (
                            <ListItem key={item.id} disablePadding>
                                <ListItemButton
                                    selected={selectedSection === item.id}
                                    onClick={() => {
                                        setSelectedSection(item.id);
                                        if (isMobile) handleDrawerToggle();
                                    }}
                                    sx={{
                                        '&.Mui-selected': {
                                            backgroundColor: mode === 'light'
                                                ? 'rgba(103, 126, 234, 0.1)'
                                                : 'rgba(144, 202, 249, 0.1)',
                                            borderLeft: mode === 'light'
                                                ? '4px solid #667eea'
                                                : '4px solid #90caf9',
                                        },
                                    }}
                                >
                                    <ListItemIcon sx={{
                                        color: selectedSection === item.id
                                            ? (mode === 'light' ? '#667eea' : '#90caf9')
                                            : 'inherit'
                                    }}>
                                        {item.icon}
                                    </ListItemIcon>
                                    <ListItemText primary={item.text} />
                                </ListItemButton>
                            </ListItem>
                        ))}
                    </List>

                    <Divider />

                    <List>
                        <ListItem disablePadding>
                            <ListItemButton onClick={handleLogout}>
                                <ListItemIcon>
                                    <LogoutIcon />
                                </ListItemIcon>
                                <ListItemText primary="Sair" />
                            </ListItemButton>
                        </ListItem>
                    </List>
                </Box>
            </Drawer>

            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    bgcolor: 'background.default',
                    p: { xs: 2, sm: 3 },
                    width: { xs: '100%', sm: `calc(100% - ${open ? drawerWidth : 0}px)` },
                    ml: { xs: 0, sm: `${open ? drawerWidth : 0}px` },
                    transition: theme.transitions.create(['margin', 'width'], {
                        easing: theme.transitions.easing.sharp,
                        duration: theme.transitions.duration.leavingScreen,
                    }),
                    height: '100vh',
                    overflow: 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                }}
            >
                <Toolbar />
                <Container
                    maxWidth="xl"
                    sx={{
                        px: { xs: 0, sm: 2 },
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        py: 2,
                    }}
                >
                    {renderContent()}
                </Container>
            </Box>

            {isMobile && (
                <Fab
                    color="primary"
                    aria-label="add"
                    sx={{
                        position: 'fixed',
                        bottom: 16,
                        right: 16,
                        background: mode === 'light'
                        ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                        : 'linear-gradient(135deg, #1e1e1e 0%, #424242 100%)',
                    }}
                    onClick={() => setSelectedSection('add')}
                >
                    <AddIcon />
                </Fab>
            )}
        </Box>
    );
};

export default Dashboard;