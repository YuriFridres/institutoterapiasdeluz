import React, { useState, useEffect } from 'react';
import { db } from '../firebaseConfig';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { Typography, List, ListItem, ListItemText, ListItemAvatar, Avatar, Paper } from '@mui/material';

const ScheduledPostList = () => {
    const [scheduledPosts, setScheduledPosts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const q = query(collection(db, 'scheduledPosts'), orderBy('scheduledAt', 'asc'));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const postsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setScheduledPosts(postsData);
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    if (loading) return <Typography>Carregando agendamentos...</Typography>;

    if (scheduledPosts.length === 0) {
        return <Typography color="text.secondary">Nenhuma notificação agendada no momento.</Typography>;
    }

    return (
        <List>
            {scheduledPosts.map(post => (
                <Paper key={post.id} variant="outlined" sx={{ mb: 2 }}>
                    <ListItem>

                        {post.imagemUrl && (
                            <ListItemAvatar>
                                <Avatar variant="rounded" src={post.imagemUrl} />
                            </ListItemAvatar>
                        )}


                        <ListItemText
                            primary={post.texto}
                            secondary={`Agendado para: ${new Date(post.scheduledAt.seconds * 1000).toLocaleString('pt-BR')}`}
                        />
                    </ListItem>
                </Paper>
            ))}
        </List>
    );
};

export default ScheduledPostList;