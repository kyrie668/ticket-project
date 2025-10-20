import request from '@/request';

// 订单相关API
export default {
  // 获取订单列表
  getOrders: (params?: any) => {
    return request.get('/orders', { params });
  },

  // 获取订单详情
  getOrder: (id: string) => {
    return request.get(`/orders/${id}`);
  },

  // 创建订单
  createOrder: (data: any) => {
    return request.post('/orders', data);
  },

  // 更新订单
  updateOrder: (id: string, data: any) => {
    return request.put(`/orders/${id}`, data);
  },

  // 删除订单
  deleteOrder: (id: string) => {
    return request.delete(`/orders/${id}`);
  },
};
