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
    Alert,
    Paper,
    Divider,
    Chip
} from '@mui/material';
import {
    CloudUpload as UploadIcon,
    Send as SendIcon,
    Image as ImageIcon,
    Close as CloseIcon,
    FormatBold as BoldIcon,
    Info as InfoIcon,
    Visibility as PreviewIcon
} from '@mui/icons-material';
import { motion } from 'framer-motion';

const CreatePostForm = () => {
    const [title, setTitle] = useState('');
    const [texto, setTexto] = useState('');
    const [imagemArquivo, setImagemArquivo] = useState(null);
    const [scheduleDate, setScheduleDate] = useState('');
    const [imagePreview, setImagePreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [dragActive, setDragActive] = useState(false);
    const [showPreview, setShowPreview] = useState(false);

    // Função para adicionar marcação de título ao texto selecionado
    const addTitleFormatting = () => {
        const textarea = document.getElementById('texto-notificacao');
        if (textarea) {
            const start = textarea.selectionStart;
            const end = textarea.selectionEnd;
            const selectedText = texto.substring(start, end);
            
            if (selectedText) {
                const newText = texto.substring(0, start) + 
                               '**' + selectedText + '**' + 
                               texto.substring(end);
                setTexto(newText);
                
                // Reposiciona o cursor após a formatação
                setTimeout(() => {
                    textarea.focus();
                    textarea.setSelectionRange(end + 4, end + 4);
                }, 0);
            } else {
                // Se nenhum texto estiver selecionado, insere os marcadores
                const newText = texto.substring(0, start) + 
                               '**Título aqui**' + 
                               texto.substring(start);
                setTexto(newText);
                
                setTimeout(() => {
                    textarea.focus();
                    textarea.setSelectionRange(start + 2, start + 13);
                }, 0);
            }
        }
    };

    // Função para renderizar preview do texto formatado
    const renderPreview = () => {
        if (!texto) return 'Nenhum texto para visualizar';
        
        const regex = /\*\*(.*?)\*\*/g;
        const parts = [];
        let lastIndex = 0;
        let match;
        
        while ((match = regex.exec(texto)) !== null) {
            if (match.index > lastIndex) {
                parts.push(
                    <span key={`normal-${lastIndex}`}>
                        {texto.substring(lastIndex, match.index)}
                    </span>
                );
            }
            
            parts.push(
                <span 
                    key={`title-${match.index}`}
                    style={{ 
                        fontWeight: 'bold', 
                        fontSize: '1.2em', 
                        color: '#43265F',
                        display: 'block',
                        margin: '10px 0'
                    }}
                >
                    {match[1]}
                </span>
            );
            
            lastIndex = match.index + match[0].length;
        }
        
        if (lastIndex < texto.length) {
            parts.push(
                <span key={`normal-${lastIndex}`}>
                    {texto.substring(lastIndex)}
                </span>
            );
        }
        
        return parts.length > 0 ? parts : texto;
    };

    const handleImageChange = (file) => {
        if (file && file.type.startsWith('image/')) {
            setImagemArquivo(file);
            const reader = new FileReader();
            reader.onloadend = () => setImagePreview(reader.result);
            reader.readAsDataURL(file);
        } else {
            toast.error('Por favor, selecione apenas arquivos de imagem');
        }
    };

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
        else if (e.type === "dragleave") setDragActive(false);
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
        
        if (!texto.trim()) {
            toast.warning('O texto da notificação é obrigatório.');
            return;
        }
        
        setLoading(true);
        setUploadProgress(imagemArquivo ? 20 : 50);
        let imagemUrl = null;

        try {
            if (imagemArquivo) {
                const storageRef = ref(storage, `imagens-posts/${Date.now()}_${imagemArquivo.name}`);
                setUploadProgress(40);
                const uploadTask = await uploadBytes(storageRef, imagemArquivo);
                setUploadProgress(60);
                imagemUrl = await getDownloadURL(uploadTask.ref);
                setUploadProgress(80);
            }
            
            const postData = {
                titulo: title.trim(),
                texto: texto.trim(),
                imagemUrl: imagemUrl,
                createdAt: serverTimestamp(),
            };

            if (scheduleDate) {
                await addDoc(collection(db, 'scheduledPosts'), {
                    ...postData,
                    scheduledAt: new Date(scheduleDate)
                });
                toast.success('Postagem agendada com sucesso!');
            } else {
                await addDoc(collection(db, 'posts'), postData);
                toast.success('Notificação criada com sucesso!');
            }
            
            setUploadProgress(100);
            setTitle('');
            setTexto('');
            removeImage();
            setScheduleDate('');
            setShowPreview(false);
            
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
                label="Título Principal (opcional)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={loading}
                sx={{ mb: 3 }}
                helperText="Este é o título principal da notificação"
            />
            
            {/* Instruções de formatação */}
            <Alert severity="info" sx={{ mb: 2 }}>
                <Typography variant="body2">
                    <InfoIcon sx={{ fontSize: 16, mr: 1, verticalAlign: 'middle' }} />
                    Para adicionar títulos destacados no texto, selecione o texto desejado e clique no botão 
                    <BoldIcon sx={{ fontSize: 16, mx: 0.5, verticalAlign: 'middle' }} /> 
                    ou digite <strong>**seu título**</strong> manualmente.
                </Typography>
            </Alert>
            
            {/* Campo de texto com botão de formatação */}
            <Box sx={{ position: 'relative', mb: 3 }}>
                <TextField
                    id="texto-notificacao"
                    fullWidth
                    multiline
                    rows={6}
                    label="Texto da Notificação"
                    placeholder="Digite o texto da notificação aqui... Use **texto** para criar títulos destacados"
                    value={texto}
                    onChange={(e) => setTexto(e.target.value)}
                    disabled={loading}
                />
                <Box sx={{ mt: 1, display: 'flex', gap: 1 }}>
                    <Button
                        size="small"
                        variant="outlined"
                        startIcon={<BoldIcon />}
                        onClick={addTitleFormatting}
                        disabled={loading}
                    >
                        Adicionar Título
                    </Button>
                    <Button
                        size="small"
                        variant="outlined"
                        startIcon={<PreviewIcon />}
                        onClick={() => setShowPreview(!showPreview)}
                        disabled={loading || !texto}
                    >
                        {showPreview ? 'Ocultar' : 'Visualizar'} Preview
                    </Button>
                </Box>
            </Box>

            {/* Preview do texto formatado */}
            {showPreview && texto && (
                <Paper elevation={2} sx={{ p: 2, mb: 3, backgroundColor: '#f5f5f5' }}>
                    <Typography variant="subtitle2" gutterBottom color="textSecondary">
                        Preview da Formatação:
                    </Typography>
                    <Divider sx={{ mb: 2 }} />
                    {title && (
                        <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold', color: '#2c3e50' }}>
                            {title}
                        </Typography>
                    )}
                    <Typography component="div" sx={{ whiteSpace: 'pre-wrap' }}>
                        {renderPreview()}
                    </Typography>
                </Paper>
            )}

            {/* Upload de imagem */}
            <Box
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                sx={{ 
                    mb: 3, 
                    p: 3, 
                    border: `2px dashed ${dragActive ? '#667eea' : '#ccc'}`,
                    borderRadius: 2,
                    backgroundColor: dragActive ? '#f0f0f0' : 'transparent',
                    transition: 'all 0.3s ease'
                }}
            >
                {!imagePreview ? (
                    <>
                        <input 
                            type="file" 
                            id="image-upload" 
                            onChange={(e) => handleImageChange(e.target.files[0])} 
                            style={{ display: 'none' }} 
                            disabled={loading} 
                            accept="image/*"
                        />
                        <label 
                            htmlFor="image-upload" 
                            style={{ 
                                cursor: 'pointer', 
                                display: 'flex', 
                                flexDirection: 'column', 
                                alignItems: 'center' 
                            }}
                        >
                            <ImageIcon sx={{ fontSize: 48, color: '#999', mb: 2 }} />
                            <Typography>Arraste uma imagem aqui ou clique para selecionar</Typography>
                        </label>
                    </>
                ) : (
                    <Box position="relative" display="inline-block">
                        <img 
                            src={imagePreview} 
                            alt="Preview" 
                            style={{ 
                                maxWidth: '100%', 
                                maxHeight: '200px', 
                                borderRadius: '8px' 
                            }} 
                        />
                        <IconButton 
                            onClick={removeImage} 
                            disabled={loading} 
                            sx={{ 
                                position: 'absolute', 
                                top: -10, 
                                right: -10, 
                                backgroundColor: 'rgba(255,255,255,0.9)',
                                '&:hover': {
                                    backgroundColor: 'rgba(255,255,255,1)',
                                }
                            }}
                        >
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
                    <Typography variant="caption" sx={{ mt: 1 }}>
                        Enviando... {uploadProgress}%
                    </Typography>
                </Box>
            )}
            
            <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={loading || !texto.trim()}
                startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <SendIcon />}
                sx={{ 
                    height: 48,
                    backgroundColor: '#43265F',
                    '&:hover': {
                        backgroundColor: '#5a3480',
                    }
                }}
            >
                {loading ? 'Enviando...' : (scheduleDate ? 'Agendar Notificação' : 'Publicar Agora')}
            </Button>
        </Box>
    );
};

export default CreatePostForm;  