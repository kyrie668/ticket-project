import request from '@/request';

// 演唱会相关API
export default {
  // 获取演唱会列表
  getConcerts: (params?: any) => {
    return request.get('/concerts', { params });
  },

  // 获取演唱会详情
  getConcert: (id: string) => {
    return request.get(`/concerts/${id}`);
  },

  // 创建演唱会
  createConcert: (data: any) => {
    return request.post('/concerts', data);
  },

  // 更新演唱会
  updateConcert: (id: string, data: any) => {
    return request.put(`/concerts/${id}`, data);
  },

  // 删除演唱会
  deleteConcert: (id: string) => {
    return request.delete(`/concerts/${id}`);
  },

  // 获取演唱会座位
  getConcertSeats: (id: string) => {
    return request.get(`/concerts/${id}/seats`);
  },
};
