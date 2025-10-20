import request from '@/request';

// 票务相关API
export default {
  // 获取票务列表
  getTickets: (params?: any) => {
    return request.get('/tickets', { params });
  },

  // 获取票务详情
  getTicket: (id: string) => {
    return request.get(`/tickets/${id}`);
  },

  // 创建票务
  createTicket: (data: any) => {
    return request.post('/tickets', data);
  },

  // 更新票务
  updateTicket: (id: string, data: any) => {
    return request.put(`/tickets/${id}`, data);
  },

  // 删除票务
  deleteTicket: (id: string) => {
    return request.delete(`/tickets/${id}`);
  },
};
