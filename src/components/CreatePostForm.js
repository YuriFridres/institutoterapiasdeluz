import React, { useState } from 'react';
import { db, storage, serverTimestamp } from '../firebaseConfig';
import { collection, addDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { toast } from 'react-toastify';
import {
    Box,
    TextField,
    Button,
    CircularProgress,
    Typography,
    LinearProgress,
    IconButton,
    Chip,
    Alert
} from '@mui/material';
import {
    CloudUpload as UploadIcon,
    Send as SendIcon,
    Image as ImageIcon,
    Close as CloseIcon,
    CheckCircle as SuccessIcon,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

const CreatePostForm = () => {
    const [texto, setTexto] = useState('');
    const [imagemArquivo, setImagemArquivo] = useState(null);
    const [scheduleDate, setScheduleDate] = useState('');
    const [imagePreview, setImagePreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [dragActive, setDragActive] = useState(false);

    const handleImageChange = (file) => {
        if (file && file.type.startsWith('image/')) {
            setImagemArquivo(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        } else {
            toast.error('Por favor, selecione apenas arquivos de imagem');
        }
    };

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleImageChange(e.dataTransfer.files[0]);
        }
    };

    const removeImage = () => {
        setImagemArquivo(null);
        setImagePreview(null);
        const fileInput = document.getElementById('image-upload');
        if(fileInput) fileInput.value = '';
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!texto.trim() || !imagemArquivo) {
            toast.warning('Texto e imagem são obrigatórios.');
            return;
        }
        
        setLoading(true);
        setUploadProgress(20);
        
        try {
            const storageRef = ref(storage, `imagens-posts/${Date.now()}_${imagemArquivo.name}`);
            setUploadProgress(40);
            
            const uploadTask = await uploadBytes(storageRef, imagemArquivo);
            setUploadProgress(60);
            
            const imagemUrl = await getDownloadURL(uploadTask.ref);
            setUploadProgress(80);
            
            // A VARIÁVEL 'postData' É CRIADA AQUI DENTRO
            const postData = {
                texto: texto.trim(),
                imagemUrl: imagemUrl,
                createdAt: serverTimestamp(),
            };

            // A LÓGICA DE AGENDAMENTO É MOVIDA PARA CÁ
            if (scheduleDate) {
                await addDoc(collection(db, 'scheduledPosts'), {
                    ...postData,
                    scheduledAt: new Date(scheduleDate)
                });
                toast.success('Postagem agendada com sucesso!');
            } else {
                await addDoc(collection(db, 'posts'), postData);
                toast.success('Notificação criada com sucesso!', { icon: <SuccessIcon /> });
            }
            
            setUploadProgress(100);
            setTexto('');
            removeImage();
            setScheduleDate('');
            
            setTimeout(() => setUploadProgress(0), 1500);
        } catch (error) {
            console.error('Erro ao criar postagem:', error);
            toast.error('Erro ao criar a notificação. Tente novamente.');
            setUploadProgress(0);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
            <TextField
                fullWidth
                multiline
                rows={4}
                label="Texto da Notificação"
                placeholder="Digite o texto da notificação aqui..."
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                disabled={loading}
                sx={{ mb: 3 }}
            />

            <Box
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                sx={{ mb: 3, p: 3, border: `2px dashed ${dragActive ? '#667eea' : '#ccc'}`, /* ... */ }}
            >
                {!imagePreview ? (
                    <>
                        <input type="file" id="image-upload" onChange={(e) => handleImageChange(e.target.files[0])} style={{ display: 'none' }} disabled={loading} />
                        <label htmlFor="image-upload" style={{ cursor: 'pointer' }}>
                            <ImageIcon sx={{ fontSize: 48, color: '#999', mb: 2 }} />
                            <Typography>Arraste uma imagem aqui ou clique para selecionar</Typography>
                        </label>
                    </>
                ) : (
                    <Box position="relative" display="inline-block">
                        <img src={imagePreview} alt="Preview" style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '8px' }} />
                        <IconButton onClick={removeImage} disabled={loading} sx={{ position: 'absolute', top: -10, right: -10, /* ... */ }}>
                            <CloseIcon fontSize="small" />
                        </IconButton>
                    </Box>
                )}
            </Box>

             <TextField
                fullWidth
                label="Agendar para (opcional)"
                type="datetime-local"
                value={scheduleDate}
                onChange={(e) => setScheduleDate(e.target.value)}
                disabled={loading}
                InputLabelProps={{ shrink: true }}
                sx={{ mb: 3 }}
            />

            {uploadProgress > 0 && uploadProgress < 100 && (
                <Box sx={{ mb: 2 }}>
                    <LinearProgress variant="determinate" value={uploadProgress} />
                    <Typography variant="caption" sx={{ mt: 1 }}>Enviando... {uploadProgress}%</Typography>
                </Box>
            )}

            <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={loading || !texto.trim() || !imagemArquivo}
                startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <SendIcon />}
                sx={{ height: 48, /* ... */ }}
            >
                {loading ? 'Enviando...' : (scheduleDate ? 'Agendar Notificação' : 'Publicar Agora')}
            </Button>
        </Box>
    );
};

export default CreatePostForm;