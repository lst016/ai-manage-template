import request from '@/request'

export const getDemo = (params?: object) => request.get('/demo', { params })
