// src/api/damageApi.js

import axios from 'axios';

const API_BASE_URL = "http://192.168.0.60:8080"; 

export const analyzeDamage = async (formData) => {
    try {
        // 🌟 axios.post에 formData를 그대로 넣고, Content-Type을 지정해줘
        const response = await axios.post(`${API_BASE_URL}/api/analyze`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data;
    } catch (error) {
        console.error("API 호출 에러:", error);
        throw error;
    }
};