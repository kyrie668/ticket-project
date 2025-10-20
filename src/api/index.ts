import userApi from './modules/user';
import concertApi from './modules/concert';
import venueApi from './modules/venue';
import orderApi from './modules/order';
import ticketApi from './modules/ticket';

// 定义响应数据的接口
export interface ApiResponse<T = any> {
  code?: number;
  data: T;
  message?: string;
}

// 定义API接口
export interface Api {
  user: typeof userApi;
  concert: typeof concertApi;
  venue: typeof venueApi;
  order: typeof orderApi;
  ticket: typeof ticketApi;
}

// 统一导出所有 API
const api: Api = {
  user: userApi,
  concert: concertApi,
  venue: venueApi,
  order: orderApi,
  ticket: ticketApi,
};

export default api;
