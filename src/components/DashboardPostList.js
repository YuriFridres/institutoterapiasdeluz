import React from 'react';
import { Box } from '@mui/material';
import PostList from './PostList';

const DashboardPostList = () => {
    return (
        <Box 
            sx={{ 
                maxHeight: '400px',
                overflow: 'auto',
                '&::-webkit-scrollbar': {
                    width: '6px',
                },
                '&::-webkit-scrollbar-track': {
                    background: '#f1f1f1',
                    borderRadius: '3px',
                },
                '&::-webkit-scrollbar-thumb': {
                    background: '#888',
                    borderRadius: '3px',
                    '&:hover': {
                        background: '#555',
                    }
                }
            }}
        >
            <PostList />
        </Box>
    );
};

export default DashboardPostList;