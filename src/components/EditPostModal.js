// src/components/EditPostModal.js
import React, { useState, useEffect } from 'react';
import { db } from '../firebaseConfig';
import { doc, updateDoc } from 'firebase/firestore';

const EditPostModal = ({ post, onClose }) => {
    const [texto, setTexto] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (post) {
            setTexto(post.texto);
        }
    }, [post]);

    const handleSave = async (e) => {
        e.preventDefault();
        if (!texto) return;

        setLoading(true);
        const postRef = doc(db, 'posts', post.id);

        try {
            await updateDoc(postRef, {
                texto: texto
            });
            alert('Postagem atualizada com sucesso!');
            onClose(); // Fecha o modal
        } catch (error) {
            console.error("Erro ao atualizar postagem: ", error);
            alert('Falha ao atualizar a postagem.');
        } finally {
            setLoading(false);
        }
    };

    if (!post) return null;

    // Estilos para o modal
    const modalStyle = {
        position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
        backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex',
        justifyContent: 'center', alignItems: 'center'
    };
    const contentStyle = {
        backgroundColor: 'white', padding: '2rem', borderRadius: '8px',
        width: '500px'
    };

    return (
        <div style={modalStyle} onClick={onClose}>
            <div style={contentStyle} onClick={e => e.stopPropagation()}>
                <h2>Editar Postagem</h2>
                <form onSubmit={handleSave}>
                    <div style={{ marginBottom: '1rem' }}>
                        <label>Texto da Notificação:</label>
                        <textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows="6" style={{ width: '100%' }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                        <button type="button" onClick={onClose}>Cancelar</button>
                        <button type="submit" disabled={loading}>{loading ? 'Salvando...' : 'Salvar Alterações'}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditPostModal;