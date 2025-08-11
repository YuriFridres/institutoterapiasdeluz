// src/components/PostList.js
import React, { useState, useEffect } from 'react';
import { db, storage } from '../firebaseConfig';
import { collection, query, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { ref, deleteObject } from 'firebase/storage';
import EditPostModal from './EditPostModal'; // Importe o novo componente

const PostList = () => {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingPost, setEditingPost] = useState(null); // Estado para controlar o post em edição

    useEffect(() => {
        const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const postsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setPosts(postsData);
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const handleDelete = async (postId, imageUrl) => {
        if (!window.confirm('Tem certeza?')) return;
        try {
            await deleteDoc(doc(db, 'posts', postId));
            const imageRef = ref(storage, imageUrl);
            await deleteObject(imageRef);
        } catch (error) {
            console.error("Erro ao excluir: ", error);
        }
    };

    if (loading) return <p>Carregando...</p>;

    return (
        <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {posts.map(post => (
                    <div key={post.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', border: '1px solid #ccc', padding: '0.5rem' }}>
                        <img src={post.imagemUrl} alt="preview" style={{ width: '80px', height: '80px' }} />
                        <p style={{ flex: 1 }}>{post.texto}</p>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button onClick={() => setEditingPost(post)}>Editar</button> {/* Abre o modal */}
                            <button onClick={() => handleDelete(post.id, post.imagemUrl)} style={{backgroundColor: '#dc3545', color: 'white'}}>Excluir</button>
                        </div>
                    </div>
                ))}
            </div>
            {editingPost && (
                <EditPostModal
                    post={editingPost}
                    onClose={() => setEditingPost(null)}
                />
            )}
        </>
    );
};

export default PostList;