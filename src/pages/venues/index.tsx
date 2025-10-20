import React, { useState, useEffect } from 'react';
import { Button, Card, Table, Space, Modal, Form, Input, InputNumber, Select, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '@/api';
import type { ColumnsType } from 'antd/es/table';

const { TextArea } = Input;
const { Option } = Select;

interface Venue {
  id: number;
  name: string;
  address: string;
  city: string;
  capacity: number;
  description: string;
  phone: string;
  email: string;
  status: string;
  created_at: string;
  updated_at: string;
}

const VenueManagement: React.FC = () => {
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingVenue, setEditingVenue] = useState<Venue | null>(null);
  const [form] = Form.useForm();

  // 获取场馆列表
  const fetchVenues = async () => {
    setLoading(true);
    try {
      const response = await api.venue.getVenues();
      if (response.data.code === 200) {
        setVenues(response.data.data.venues || []);
      }
    } catch (error) {
      message.error('获取场馆列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVenues();
  }, []);

  // 处理表单提交
  const handleSubmit = async (values: any) => {
    try {
      if (editingVenue) {
        await api.venue.updateVenue(editingVenue.id.toString(), values);
        message.success('更新场馆成功');
      } else {
        await api.venue.createVenue(values);
        message.success('创建场馆成功');
      }

      setModalVisible(false);
      setEditingVenue(null);
      form.resetFields();
      fetchVenues();
    } catch (error) {
      message.error(editingVenue ? '更新场馆失败' : '创建场馆失败');
    }
  };

  // 删除场馆
  const handleDelete = async (id: number) => {
    try {
      await api.venue.deleteVenue(id.toString());
      message.success('删除场馆成功');
      fetchVenues();
    } catch (error) {
      message.error('删除场馆失败');
    }
  };

  // 编辑场馆
  const handleEdit = (venue: Venue) => {
    setEditingVenue(venue);
    form.setFieldsValue(venue);
    setModalVisible(true);
  };

  // 表格列定义
  const columns: ColumnsType<Venue> = [
    {
      title: '场馆名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '城市',
      dataIndex: 'city',
      key: 'city',
    },
    {
      title: '地址',
      dataIndex: 'address',
      key: 'address',
      ellipsis: true,
    },
    {
      title: '容量',
      dataIndex: 'capacity',
      key: 'capacity',
      render: (capacity) => `${capacity.toLocaleString()} 人`,
    },
    {
      title: '联系电话',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <span className={`px-2 py-1 rounded text-sm ${
          status === 'active' 
            ? 'bg-green-100 text-green-800' 
            : 'bg-red-100 text-red-800'
        }`}>
          {status === 'active' ? '启用' : '禁用'}
        </span>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (time) => new Date(time).toLocaleDateString(),
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个场馆吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="p-6">
      <Card>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">场馆管理</h2>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingVenue(null);
              form.resetFields();
              setModalVisible(true);
            }}
          >
            新增场馆
          </Button>
        </div>

        <Table
          columns={columns}
          dataSource={venues}
          loading={loading}
          rowKey="id"
          pagination={{
            total: venues.length,
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
          }}
        />
      </Card>

      <Modal
        title={editingVenue ? '编辑场馆' : '新增场馆'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingVenue(null);
          form.resetFields();
        }}
        footer={null}
        width={800}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            label="场馆名称"
            name="name"
            rules={[{ required: true, message: '请输入场馆名称' }]}
          >
            <Input placeholder="请输入场馆名称" />
          </Form.Item>

          <Form.Item
            label="城市"
            name="city"
            rules={[{ required: true, message: '请输入城市' }]}
          >
            <Input placeholder="请输入城市" />
          </Form.Item>

          <Form.Item
            label="地址"
            name="address"
            rules={[{ required: true, message: '请输入地址' }]}
          >
            <Input placeholder="请输入详细地址" />
          </Form.Item>

          <Form.Item
            label="容量"
            name="capacity"
            rules={[{ required: true, message: '请输入容量' }]}
          >
            <InputNumber
              min={1}
              placeholder="请输入场馆容量"
              className="w-full"
              addonAfter="人"
            />
          </Form.Item>

          <Form.Item
            label="联系电话"
            name="phone"
          >
            <Input placeholder="请输入联系电话" />
          </Form.Item>

          <Form.Item
            label="邮箱"
            name="email"
            rules={[
              { type: 'email', message: '请输入有效的邮箱地址' }
            ]}
          >
            <Input placeholder="请输入邮箱" />
          </Form.Item>

          <Form.Item
            label="描述"
            name="description"
          >
            <TextArea rows={3} placeholder="请输入场馆描述" />
          </Form.Item>

          {editingVenue && (
            <Form.Item
              label="状态"
              name="status"
              rules={[{ required: true, message: '请选择状态' }]}
            >
              <Select placeholder="请选择状态">
                <Option value="active">启用</Option>
                <Option value="inactive">禁用</Option>
              </Select>
            </Form.Item>
          )}

          <Form.Item className="mb-0">
            <div className="flex justify-end space-x-2">
              <Button onClick={() => setModalVisible(false)}>
                取消
              </Button>
              <Button type="primary" htmlType="submit">
                {editingVenue ? '更新' : '创建'}
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default VenueManagement;
