import React, { useState, useEffect } from 'react';
import { db } from '../firebaseConfig';
import { doc, getDoc, setDoc } from 'firebase/firestore';

const CourseLinkManager = () => {
    const [link, setLink] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchLink = async () => {
            const docRef = doc(db, "config", "appConfig");
            const docSnap = await getDoc(docRef);
            if (docSnap.exists() && docSnap.data().linkCurso) {
                setLink(docSnap.data().linkCurso);
            }
        };
        fetchLink();
    }, []);

    const handleSaveLink = async (e) => {
        e.preventDefault();
        setLoading(true);
        const docRef = doc(db, "config", "appConfig");
        try {
            await setDoc(docRef, { linkCurso: link }, { merge: true });
            alert('Link dos cursos atualizado com sucesso!');
        } catch (error) {
            alert('Erro ao salvar o link.');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSaveLink} style={{ marginTop: '1rem' }}>
            <label htmlFor="course-link" style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                Link da Aba "Cursos": {/* <-- MUDANÇA AQUI */}
            </label>
            <div style={{ display: 'flex', gap: '1rem' }}>
                <input 
                    id="course-link"
                    type="url" 
                    value={link}
                    onChange={e => setLink(e.target.value)}
                    placeholder="https://www.seusite.com/cursos"
                    style={{ flex: 1, padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
                    required
                />
                <button type="submit" disabled={loading} style={{ padding: '10px 20px', cursor: 'pointer' }}>
                    {loading ? 'Salvando...' : 'Salvar Link'}
                </button>
            </div>
        </form>
    );
};

export default CourseLinkManager;