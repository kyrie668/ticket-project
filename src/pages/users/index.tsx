import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Switch,
  Space,
  message,
  Popconfirm,
  Card,
  Row,
  Col,
  Tag,
  Avatar,
  DatePicker,
  Upload,
  Divider,
  Tooltip
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  UserOutlined,
  UploadOutlined,
  ReloadOutlined,
  ExportOutlined
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';

const { Option } = Select;
const { RangePicker } = DatePicker;

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'admin' | 'user' | 'editor';
  status: 'active' | 'inactive';
  avatar?: string;
  createTime: string;
  lastLogin: string;
  department: string;
}

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form] = Form.useForm();
  const [searchForm] = Form.useForm();

  // 模拟数据
  const mockUsers: User[] = [
    {
      id: '1',
      name: '张三',
      email: 'zhangsan@example.com',
      phone: '13812345678',
      role: 'admin',
      status: 'active',
      createTime: '2023-01-15',
      lastLogin: '2024-01-20',
      department: '技术部'
    },
    {
      id: '2',
      name: '李四',
      email: 'lisi@example.com',
      phone: '13987654321',
      role: 'user',
      status: 'active',
      createTime: '2023-03-20',
      lastLogin: '2024-01-19',
      department: '销售部'
    },
    {
      id: '3',
      name: '王五',
      email: 'wangwu@example.com',
      phone: '13611112222',
      role: 'editor',
      status: 'inactive',
      createTime: '2023-05-10',
      lastLogin: '2024-01-15',
      department: '运营部'
    },
    {
      id: '4',
      name: '赵六',
      email: 'zhaoliu@example.com',
      phone: '13533334444',
      role: 'user',
      status: 'active',
      createTime: '2023-07-08',
      lastLogin: '2024-01-18',
      department: '市场部'
    },
    {
      id: '5',
      name: '钱七',
      email: 'qianqi@example.com',
      phone: '13555556666',
      role: 'editor',
      status: 'active',
      createTime: '2023-09-12',
      lastLogin: '2024-01-17',
      department: '产品部'
    }
  ];

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    setTimeout(() => {
      setUsers(mockUsers);
      setLoading(false);
    }, 1000);
  };

  const handleAdd = () => {
    setEditingUser(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    form.setFieldsValue({
      ...user,
      status: user.status === 'active'
    });
    setModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      setUsers(users.filter(user => user.id !== id));
      message.success('删除成功');
    } catch (error) {
      message.error('删除失败');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const userData = {
        ...values,
        status: values.status ? 'active' : 'inactive',
        id: editingUser?.id || Date.now().toString(),
        createTime: editingUser?.createTime || dayjs().format('YYYY-MM-DD'),
        lastLogin: editingUser?.lastLogin || dayjs().format('YYYY-MM-DD')
      };

      await new Promise(resolve => setTimeout(resolve, 500));

      if (editingUser) {
        setUsers(users.map(user => 
          user.id === editingUser.id ? { ...user, ...userData } : user
        ));
        message.success('更新成功');
      } else {
        setUsers([...users, userData as User]);
        message.success('添加成功');
      }

      setModalVisible(false);
      form.resetFields();
    } catch (error) {
      message.error('操作失败');
    }
  };

  const handleSearch = async () => {
    const values = await searchForm.validateFields();
    console.log('搜索条件:', values);
    // 这里可以实现搜索逻辑
    message.info('搜索功能演示');
  };

  const handleReset = () => {
    searchForm.resetFields();
    loadUsers();
  };

  const handleExport = () => {
    message.info('导出功能演示');
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'red';
      case 'editor': return 'blue';
      case 'user': return 'green';
      default: return 'default';
    }
  };

  const getStatusColor = (status: string) => {
    return status === 'active' ? 'success' : 'default';
  };

  const columns: ColumnsType<User> = [
    {
      title: '头像',
      dataIndex: 'avatar',
      key: 'avatar',
      width: 80,
      render: (avatar, record) => (
        <Avatar 
          src={avatar} 
          icon={!avatar && <UserOutlined />}
          size="large"
        >
          {!avatar && record.name[0]}
        </Avatar>
      )
    },
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name)
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
      ellipsis: true
    },
    {
      title: '电话',
      dataIndex: 'phone',
      key: 'phone'
    },
    {
      title: '部门',
      dataIndex: 'department',
      key: 'department',
      filters: [
        { text: '技术部', value: '技术部' },
        { text: '销售部', value: '销售部' },
        { text: '运营部', value: '运营部' },
        { text: '市场部', value: '市场部' },
        { text: '产品部', value: '产品部' }
      ],
      onFilter: (value, record) => record.department === value
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      render: (role) => (
        <Tag color={getRoleColor(role)}>
          {role === 'admin' ? '管理员' : role === 'editor' ? '编辑' : '用户'}
        </Tag>
      ),
      filters: [
        { text: '管理员', value: 'admin' },
        { text: '编辑', value: 'editor' },
        { text: '用户', value: 'user' }
      ],
      onFilter: (value, record) => record.role === value
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={getStatusColor(status)}>
          {status === 'active' ? '激活' : '禁用'}
        </Tag>
      ),
      filters: [
        { text: '激活', value: 'active' },
        { text: '禁用', value: 'inactive' }
      ],
      onFilter: (value, record) => record.status === value
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      sorter: (a, b) => dayjs(a.createTime).unix() - dayjs(b.createTime).unix()
    },
    {
      title: '最后登录',
      dataIndex: 'lastLogin',
      key: 'lastLogin',
      sorter: (a, b) => dayjs(a.lastLogin).unix() - dayjs(b.lastLogin).unix()
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button
            type="primary"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个用户吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button
              type="primary"
              danger
              size="small"
              icon={<DeleteOutlined />}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div className="p-4 md:p-6 bg-gray-50 min-h-screen">
      <Card>
        <div className="mb-4">
          <h1 className="text-xl md:text-2xl font-bold mb-4">用户管理</h1>
          
          {/* 搜索表单 */}
          <Card size="small" className="mb-4">
            <Form form={searchForm} layout="inline">
              <Row gutter={[8, 8]} className="w-full">
                <Col xs={12} sm={8} md={6}>
                  <Form.Item name="name" label="姓名" className="mb-2">
                    <Input placeholder="请输入姓名" size="small" />
                  </Form.Item>
                </Col>
                <Col xs={12} sm={8} md={6}>
                  <Form.Item name="email" label="邮箱" className="mb-2">
                    <Input placeholder="请输入邮箱" size="small" />
                  </Form.Item>
                </Col>
                <Col xs={12} sm={8} md={4}>
                  <Form.Item name="role" label="角色" className="mb-2">
                    <Select placeholder="请选择角色" size="small" className="w-full">
                      <Option value="admin">管理员</Option>
                      <Option value="editor">编辑</Option>
                      <Option value="user">用户</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={12} sm={8} md={4}>
                  <Form.Item name="status" label="状态" className="mb-2">
                    <Select placeholder="请选择状态" size="small" className="w-full">
                      <Option value="active">激活</Option>
                      <Option value="inactive">禁用</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={12} sm={8} md={4}>
                  <Form.Item name="dateRange" label="创建时间" className="mb-2">
                    <RangePicker size="small" className="w-full" />
                  </Form.Item>
                </Col>
                <Col xs={12} sm={8} md={6}>
                  <Form.Item label=" " className="mb-2">
                    <Space size="small">
                      <Button
                        type="primary"
                        icon={<SearchOutlined />}
                        onClick={handleSearch}
                        size="small"
                      >
                        搜索
                      </Button>
                      <Button
                        icon={<ReloadOutlined />}
                        onClick={handleReset}
                        size="small"
                      >
                        重置
                      </Button>
                    </Space>
                  </Form.Item>
                </Col>
              </Row>
            </Form>
          </Card>

          {/* 操作按钮 */}
          <div className="mb-4 flex justify-between items-center">
            <Space>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={handleAdd}
              >
                添加用户
              </Button>
              <Button
                icon={<ExportOutlined />}
                onClick={handleExport}
              >
                导出数据
              </Button>
            </Space>
            <Button
              icon={<ReloadOutlined />}
              onClick={loadUsers}
              loading={loading}
            >
              刷新
            </Button>
          </div>
        </div>

        {/* 用户表格 */}
        <Table
          columns={columns}
          dataSource={users}
          rowKey="id"
          loading={loading}
          pagination={{
            total: users.length,
            pageSize: 10,
            showTotal: (total) => `共 ${total} 条记录`,
            // 移动端自适应分页器
            responsive: true,
            // 在小屏幕设备上隐藏这些功能
            showSizeChanger: window.innerWidth > 768,
            showQuickJumper: window.innerWidth > 768,
          }}
          scroll={{ x: 'max-content' }}
          size="middle"
          className="mobile-responsive-table"
        />

        {/* 添加/编辑用户弹窗 */}
        <Modal
          title={editingUser ? '编辑用户' : '添加用户'}
          open={modalVisible}
          onOk={handleSubmit}
          onCancel={() => {
            setModalVisible(false);
            form.resetFields();
          }}
          width={window.innerWidth < 768 ? '90%' : 600}
          okText="确定"
          cancelText="取消"
          centered
        >
          <Form
            form={form}
            layout="vertical"
            initialValues={{
              status: true,
              role: 'user'
            }}
          >
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="name"
                  label="姓名"
                  rules={[{ required: true, message: '请输入姓名' }]}
                >
                  <Input placeholder="请输入姓名" />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="email"
                  label="邮箱"
                  rules={[
                    { required: true, message: '请输入邮箱' },
                    { type: 'email', message: '请输入有效的邮箱地址' }
                  ]}
                >
                  <Input placeholder="请输入邮箱" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="phone"
                  label="电话"
                  rules={[
                    { required: true, message: '请输入电话号码' },
                    { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号码' }
                  ]}
                >
                  <Input placeholder="请输入电话号码" />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="department"
                  label="部门"
                  rules={[{ required: true, message: '请选择部门' }]}
                >
                  <Select placeholder="请选择部门">
                    <Option value="技术部">技术部</Option>
                    <Option value="销售部">销售部</Option>
                    <Option value="运营部">运营部</Option>
                    <Option value="市场部">市场部</Option>
                    <Option value="产品部">产品部</Option>
                  </Select>
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="role"
                  label="角色"
                  rules={[{ required: true, message: '请选择角色' }]}
                >
                  <Select placeholder="请选择角色">
                    <Option value="admin">管理员</Option>
                    <Option value="editor">编辑</Option>
                    <Option value="user">用户</Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="status"
                  label="状态"
                  valuePropName="checked"
                >
                  <Switch checkedChildren="激活" unCheckedChildren="禁用" />
                </Form.Item>
              </Col>
            </Row>

            <Divider />

            <Form.Item
              name="avatar"
              label="头像"
            >
              <Upload
                name="avatar"
                listType="picture-card"
                className="avatar-uploader"
                showUploadList={false}
                beforeUpload={() => false}
              >
                <div>
                  <UploadOutlined />
                  <div style={{ marginTop: 8 }}>上传头像</div>
                </div>
              </Upload>
            </Form.Item>
          </Form>
        </Modal>
      </Card>
    </div>
  );
};

export default UserManagement; 