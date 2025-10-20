import { FC, useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { Button, Card, Form, Input, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import api from '@/api';

const Login: FC = () => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const { setAuthenticated } = useAuthStore(); // 获取 Zustand 的认证更新方法
  const navigate = useNavigate();
  const params = useParams();
  const [searchParams] = useSearchParams();
  const [form] = Form.useForm();

  const handleLogin = async () => {
    setLoading(true);
    try {
      const response = await api.user.login({ username, password });
      if (response.data.code === 200) {
        // 保存token
        localStorage.setItem('token', response.data.data.token);
        setAuthenticated(true); // 登录成功，更新认证状态
        message.success('登录成功！');
        const returnTo = searchParams.get('returnTo') || '/dashboard';
        navigate(returnTo as string); // 登录后重定向到之前的页面或首页
      } else {
        message.error(response.data.message || '登录失败！');
      }
    } catch (error: any) {
      message.error(error.response?.data?.message || '登录失败！请检查用户名和密码。');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">演唱会订票系统</h1>
          <p className="text-gray-600 mt-2">管理员登录</p>
        </div>
        
        <Form
          form={form}
          layout="vertical"
          onFinish={handleLogin}
          initialValues={{
            username: 'admin',
            password: 'admin123',
          }}
        >
          <Form.Item
            label="用户名"
            name="username"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="请输入用户名"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </Form.Item>

          <Form.Item
            label="密码"
            name="password"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="请输入密码"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Form.Item>

          <Form.Item className="mb-0">
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              className="w-full"
              size="large"
            >
              登录
            </Button>
          </Form.Item>
        </Form>

        <div className="mt-4 text-center text-sm text-gray-500">
          <p>默认账号：admin / admin123</p>
        </div>
      </Card>
    </div>
  );
};

export default Login;
