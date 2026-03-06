import axios from 'axios'

const api = axios.create({
    baseURL: '/api',
    headers: { 'Content-Type': 'application/json' },
})

// Attach access token to every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('access_token')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
})

// Auto-refresh token on 401
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true
            try {
                const refresh = localStorage.getItem('refresh_token')
                if (!refresh) throw new Error('No refresh token')
                const res = await axios.post('/api/auth/token/refresh/', { refresh })
                localStorage.setItem('access_token', res.data.access)
                originalRequest.headers.Authorization = `Bearer ${res.data.access}`
                return api(originalRequest)
            } catch {
                localStorage.removeItem('access_token')
                localStorage.removeItem('refresh_token')
                window.location.href = '/login'
            }
        }
        return Promise.reject(error)
    }
)

export const authAPI = {
    register: (data) => api.post('/auth/register/', data),
    login: (data) => api.post('/auth/login/', data),
    logout: (data) => api.post('/auth/logout/', data),
    me: () => api.get('/auth/me/'),
    passwordReset: (data) => api.post('/auth/password-reset/', data),
}

export const airportAPI = {
    search: (q) => api.get(`/airports/?search=${q}`),
}

export const flightAPI = {
    search: (params) => api.get('/flights/search/', { params }),
    detail: (id) => api.get(`/flights/${id}/`),
}

export const bookingAPI = {
    create: (data) => api.post('/bookings/', data),
    list: () => api.get('/bookings/'),
    detail: (id) => api.get(`/bookings/${id}/`),
    cancel: (id) => api.delete(`/bookings/${id}/`),
}

export const paymentAPI = {
    pay: (data) => api.post('/payments/', data),
}

export const adminAPI = {
    listFlights: () => api.get('/admin/flights/'),
    createFlight: (data) => api.post('/admin/flights/', data),
    updateFlight: (id, data) => api.put(`/admin/flights/${id}/`, data),
    deleteFlight: (id) => api.delete(`/admin/flights/${id}/`),
    listBookings: () => api.get('/admin/bookings/'),
    updateBooking: (id, data) => api.patch(`/admin/bookings/${id}/`, data),
    listUsers: () => api.get('/admin/users/'),
}

export default api
