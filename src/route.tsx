import { Navigate } from 'react-router';
import SuspenseLazy from '@/components/suspense-lazy';
import Page404 from './pages/page404';
import React from 'react';
// import Home from './pages/home';
// import About from './pages/about';
// import { Login } from './pages/login';
import {
  Home,
  Calendar,
  Map,
  User,
  Menu,
  X,
  Settings,
  LogOut,
  BarChart3,
  Users,
  Package,
  Music,
  Building,
  ShoppingCart,
  Ticket,
} from 'lucide-react';

const Login = SuspenseLazy(() => import('@/pages/login'));
const Dashboard = SuspenseLazy(() => import('@/pages/dashboard'));
const UserManagement = SuspenseLazy(() => import('@/pages/users'));
const ConcertManagement = SuspenseLazy(() => import('@/pages/concerts'));
const VenueManagement = SuspenseLazy(() => import('@/pages/venues'));
const OrderManagement = SuspenseLazy(() => import('@/pages/orders'));
const TicketManagement = SuspenseLazy(() => import('@/pages/tickets'));

export const routes = [
  {
    path: '/',
    element: <Navigate to="/dashboard" />, // 重定向到仪表盘
    render: false,
  },
  {
    path: '/dashboard',
    name: '仪表盘',
    element: Dashboard,
    render: true,
    icon: BarChart3,
  },
  {
    path: '/users',
    name: '用户管理',
    element: UserManagement,
    render: true,
    icon: Users,
  },
  {
    path: '/concerts',
    name: '演唱会管理',
    element: ConcertManagement,
    render: true,
    icon: Music,
  },
  {
    path: '/venues',
    name: '场馆管理',
    element: VenueManagement,
    render: true,
    icon: Building,
  },
  {
    path: '/orders',
    name: '订单管理',
    element: OrderManagement,
    render: true,
    icon: ShoppingCart,
  },
  {
    path: '/tickets',
    name: '票务管理',
    element: TicketManagement,
    render: true,
    icon: Ticket,
  },
  {
    path: '/login',
    element: Login,
    name: 'login',
    render: false,
  },
  // 未匹配到页面
  {
    path: '*',
    element: <Page404 />,
  },
];
