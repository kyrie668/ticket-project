import request from '@/request';

// 场馆相关API
export default {
  // 获取场馆列表
  getVenues: (params?: any) => {
    return request.get('/venues', { params });
  },

  // 创建场馆
  createVenue: (data: any) => {
    return request.post('/venues', data);
  },

  // 更新场馆
  updateVenue: (id: string, data: any) => {
    return request.put(`/venues/${id}`, data);
  },

  // 删除场馆
  deleteVenue: (id: string) => {
    return request.delete(`/venues/${id}`);
  },
};
