import axios from 'axios';

const api = axios.create({
    baseURL: "https://leader-board-yodn.vercel.app",
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

export default api;