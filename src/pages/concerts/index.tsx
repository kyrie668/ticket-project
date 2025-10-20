import React, { useState, useEffect } from 'react';
import { Button, Card, Table, Space, Modal, Form, Input, Select, DatePicker, InputNumber, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import api from '@/api';
import type { ColumnsType } from 'antd/es/table';

const { TextArea } = Input;
const { Option } = Select;

interface Concert {
  id: number;
  title: string;
  artist: string;
  description: string;
  venue: {
    id: number;
    name: string;
    city: string;
  };
  start_time: string;
  end_time: string;
  price: number;
  status: string;
  image_url: string;
  total_seats: number;
  available_seats: number;
}

interface Venue {
  id: number;
  name: string;
  city: string;
}

const ConcertManagement: React.FC = () => {
  const [concerts, setConcerts] = useState<Concert[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingConcert, setEditingConcert] = useState<Concert | null>(null);
  const [form] = Form.useForm();

  // 获取演唱会列表
  const fetchConcerts = async () => {
    setLoading(true);
    try {
      const response = await api.concert.getConcerts();
      if (response.data.code === 200) {
        setConcerts(response.data.data.concerts || []);
      }
    } catch (error) {
      message.error('获取演唱会列表失败');
    } finally {
      setLoading(false);
    }
  };

  // 获取场馆列表
  const fetchVenues = async () => {
    try {
      const response = await api.venue.getVenues();
      if (response.data.code === 200) {
        setVenues(response.data.data.venues || []);
      }
    } catch (error) {
      console.error('获取场馆列表失败:', error);
    }
  };

  useEffect(() => {
    fetchConcerts();
    fetchVenues();
  }, []);

  // 处理表单提交
  const handleSubmit = async (values: any) => {
    try {
      const formData = {
        ...values,
        start_time: values.start_time.format('YYYY-MM-DD HH:mm:ss'),
        end_time: values.end_time.format('YYYY-MM-DD HH:mm:ss'),
      };

      if (editingConcert) {
        await api.concert.updateConcert(editingConcert.id.toString(), formData);
        message.success('更新演唱会成功');
      } else {
        await api.concert.createConcert(formData);
        message.success('创建演唱会成功');
      }

      setModalVisible(false);
      setEditingConcert(null);
      form.resetFields();
      fetchConcerts();
    } catch (error) {
      message.error(editingConcert ? '更新演唱会失败' : '创建演唱会失败');
    }
  };

  // 删除演唱会
  const handleDelete = async (id: number) => {
    try {
      await api.concert.deleteConcert(id.toString());
      message.success('删除演唱会成功');
      fetchConcerts();
    } catch (error) {
      message.error('删除演唱会失败');
    }
  };

  // 编辑演唱会
  const handleEdit = (concert: Concert) => {
    setEditingConcert(concert);
    form.setFieldsValue({
      ...concert,
      start_time: dayjs(concert.start_time),
      end_time: dayjs(concert.end_time),
    });
    setModalVisible(true);
  };

  // 查看座位
  const handleViewSeats = (concert: Concert) => {
    // 这里可以跳转到座位管理页面或打开座位管理模态框
    message.info(`查看演唱会 "${concert.title}" 的座位信息`);
  };

  // 表格列定义
  const columns: ColumnsType<Concert> = [
    {
      title: '演唱会名称',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: '艺术家',
      dataIndex: 'artist',
      key: 'artist',
    },
    {
      title: '场馆',
      key: 'venue',
      render: (_, record) => `${record.venue.name} (${record.venue.city})`,
    },
    {
      title: '开始时间',
      dataIndex: 'start_time',
      key: 'start_time',
      render: (time) => dayjs(time).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '价格',
      dataIndex: 'price',
      key: 'price',
      render: (price) => `¥${price}`,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const statusMap = {
          upcoming: '即将开始',
          ongoing: '进行中',
          ended: '已结束',
          cancelled: '已取消',
        };
        return statusMap[status as keyof typeof statusMap] || status;
      },
    },
    {
      title: '座位信息',
      key: 'seats',
      render: (_, record) => `${record.available_seats}/${record.total_seats}`,
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Button type="link" icon={<EyeOutlined />} onClick={() => handleViewSeats(record)}>
            座位
          </Button>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个演唱会吗？"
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
          <h2 className="text-xl font-bold">演唱会管理</h2>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingConcert(null);
              form.resetFields();
              setModalVisible(true);
            }}
          >
            新增演唱会
          </Button>
        </div>

        <Table
          columns={columns}
          dataSource={concerts}
          loading={loading}
          rowKey="id"
          pagination={{
            total: concerts.length,
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
          }}
        />
      </Card>

      <Modal
        title={editingConcert ? '编辑演唱会' : '新增演唱会'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingConcert(null);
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
            label="演唱会名称"
            name="title"
            rules={[{ required: true, message: '请输入演唱会名称' }]}
          >
            <Input placeholder="请输入演唱会名称" />
          </Form.Item>

          <Form.Item
            label="艺术家"
            name="artist"
            rules={[{ required: true, message: '请输入艺术家名称' }]}
          >
            <Input placeholder="请输入艺术家名称" />
          </Form.Item>

          <Form.Item
            label="描述"
            name="description"
          >
            <TextArea rows={3} placeholder="请输入演唱会描述" />
          </Form.Item>

          <Form.Item
            label="场馆"
            name="venue_id"
            rules={[{ required: true, message: '请选择场馆' }]}
          >
            <Select placeholder="请选择场馆">
              {venues.map(venue => (
                <Option key={venue.id} value={venue.id}>
                  {venue.name} ({venue.city})
                </Option>
              ))}
            </Select>
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              label="开始时间"
              name="start_time"
              rules={[{ required: true, message: '请选择开始时间' }]}
            >
              <DatePicker
                showTime
                format="YYYY-MM-DD HH:mm:ss"
                placeholder="请选择开始时间"
                className="w-full"
              />
            </Form.Item>

            <Form.Item
              label="结束时间"
              name="end_time"
              rules={[{ required: true, message: '请选择结束时间' }]}
            >
              <DatePicker
                showTime
                format="YYYY-MM-DD HH:mm:ss"
                placeholder="请选择结束时间"
                className="w-full"
              />
            </Form.Item>
          </div>

          <Form.Item
            label="价格"
            name="price"
            rules={[{ required: true, message: '请输入价格' }]}
          >
            <InputNumber
              min={0}
              step={0.01}
              placeholder="请输入价格"
              className="w-full"
              addonBefore="¥"
            />
          </Form.Item>

          <Form.Item
            label="状态"
            name="status"
            initialValue="upcoming"
          >
            <Select placeholder="请选择状态">
              <Option value="upcoming">即将开始</Option>
              <Option value="ongoing">进行中</Option>
              <Option value="ended">已结束</Option>
              <Option value="cancelled">已取消</Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="图片URL"
            name="image_url"
          >
            <Input placeholder="请输入图片URL" />
          </Form.Item>

          <Form.Item className="mb-0">
            <div className="flex justify-end space-x-2">
              <Button onClick={() => setModalVisible(false)}>
                取消
              </Button>
              <Button type="primary" htmlType="submit">
                {editingConcert ? '更新' : '创建'}
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ConcertManagement;
