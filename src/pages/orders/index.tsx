import React, { useState, useEffect } from 'react';
import { Button, Card, Table, Space, Modal, Form, Input, Select, message, Popconfirm, Tag } from 'antd';
import { EyeOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import api from '@/api';
import type { ColumnsType } from 'antd/es/table';

const { TextArea } = Input;
const { Option } = Select;

interface Order {
  id: number;
  order_number: string;
  user: {
    id: number;
    username: string;
    email: string;
  };
  concert: {
    id: number;
    title: string;
    artist: string;
    venue: {
      name: string;
      city: string;
    };
  };
  total_amount: number;
  status: string;
  payment_method: string;
  payment_status: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  notes: string;
  created_at: string;
  tickets: Array<{
    id: number;
    ticket_code: string;
    status: string;
    seat: {
      section: string;
      row: string;
      number: string;
      price: number;
    };
  }>;
}

const OrderManagement: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<string | undefined>(undefined);
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [total, setTotal] = useState<number>(0);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [createVisible, setCreateVisible] = useState(false);
  const [createForm] = Form.useForm();
  const [concertOptions, setConcertOptions] = useState<any[]>([]);
  const [seatOptions, setSeatOptions] = useState<any[]>([]);
  const [form] = Form.useForm();

  // 获取订单列表
  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await api.order.getOrders({
        page,
        page_size: pageSize,
        search: search || undefined,
        status: statusFilter || undefined,
        payment_status: paymentStatusFilter || undefined,
      });
      if (response.data.code === 200) {
        setOrders(response.data.data.orders || []);
        setTotal(response.data.data.total || 0);
      }
    } catch (error) {
      message.error('获取订单列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [page, pageSize, search, statusFilter, paymentStatusFilter]);

  // 处理表单提交
  const handleSubmit = async (values: any) => {
    try {
      await api.order.updateOrder(editingOrder!.id.toString(), values);
      message.success('更新订单成功');
      setModalVisible(false);
      setEditingOrder(null);
      form.resetFields();
      fetchOrders();
    } catch (error) {
      message.error('更新订单失败');
    }
  };

  // 删除订单
  const handleDelete = async (id: number) => {
    try {
      await api.order.deleteOrder(id.toString());
      message.success('删除订单成功');
      fetchOrders();
    } catch (error) {
      message.error('删除订单失败');
    }
  };

  // 编辑订单
  const handleEdit = (order: Order) => {
    setEditingOrder(order);
    form.setFieldsValue({
      status: order.status,
      payment_status: order.payment_status,
      customer_name: order.customer_name,
      customer_email: order.customer_email,
      customer_phone: order.customer_phone,
      notes: order.notes,
    });
    setModalVisible(true);
  };

  // 查看订单详情
  const handleViewDetail = (order: Order) => {
    Modal.info({
      title: '订单详情',
      width: 800,
      content: (
        <div className="space-y-4">
          <div>
            <strong>订单号：</strong>{order.order_number}
          </div>
          <div>
            <strong>演唱会：</strong>{order.concert.title} - {order.concert.artist}
          </div>
          <div>
            <strong>场馆：</strong>{order.concert.venue.name} ({order.concert.venue.city})
          </div>
          <div>
            <strong>客户信息：</strong>
            <div className="ml-4">
              <div>姓名：{order.customer_name}</div>
              <div>邮箱：{order.customer_email}</div>
              <div>电话：{order.customer_phone}</div>
            </div>
          </div>
          <div>
            <strong>票务信息：</strong>
            <div className="ml-4">
              {order.tickets.map(ticket => (
                <div key={ticket.id} className="flex justify-between">
                  <span>座位：{ticket.seat.section} {ticket.seat.row}排{ticket.seat.number}号</span>
                  <span>票号：{ticket.ticket_code}</span>
                  <Tag color={ticket.status === 'valid' ? 'green' : ticket.status === 'used' ? 'blue' : 'red'}>
                    {ticket.status === 'valid' ? '有效' : ticket.status === 'used' ? '已使用' : '已取消'}
                  </Tag>
                </div>
              ))}
            </div>
          </div>
          <div>
            <strong>总金额：</strong>¥{order.total_amount}
          </div>
          <div>
            <strong>支付方式：</strong>{order.payment_method}
          </div>
          {order.notes && (
            <div>
              <strong>备注：</strong>{order.notes}
            </div>
          )}
        </div>
      ),
    });
  };

  // 获取状态标签颜色
  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = {
      pending: 'orange',
      paid: 'green',
      cancelled: 'red',
      refunded: 'blue',
    };
    return colorMap[status] || 'default';
  };

  // 获取支付状态标签颜色
  const getPaymentStatusColor = (status: string) => {
    const colorMap: Record<string, string> = {
      pending: 'orange',
      success: 'green',
      failed: 'red',
    };
    return colorMap[status] || 'default';
  };

  // 表格列定义
  const columns: ColumnsType<Order> = [
    {
      title: '订单号',
      dataIndex: 'order_number',
      key: 'order_number',
      width: 150,
    },
    {
      title: '演唱会',
      key: 'concert',
      render: (_, record) => (
        <div>
          <div className="font-medium">{record.concert.title}</div>
          <div className="text-sm text-gray-500">{record.concert.artist}</div>
        </div>
      ),
    },
    {
      title: '场馆',
      key: 'venue',
      render: (_, record) => `${record.concert.venue.name} (${record.concert.venue.city})`,
    },
    {
      title: '客户信息',
      key: 'customer',
      render: (_, record) => (
        <div>
          <div>{record.customer_name}</div>
          <div className="text-sm text-gray-500">{record.customer_email}</div>
        </div>
      ),
    },
    {
      title: '票数',
      key: 'ticket_count',
      render: (_, record) => record.tickets.length,
      width: 80,
    },
    {
      title: '总金额',
      dataIndex: 'total_amount',
      key: 'total_amount',
      render: (amount) => `¥${amount}`,
      width: 100,
    },
    {
      title: '订单状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={getStatusColor(status)}>
          {status === 'pending' ? '待处理' :
           status === 'paid' ? '已支付' :
           status === 'cancelled' ? '已取消' :
           status === 'refunded' ? '已退款' : status}
        </Tag>
      ),
      width: 100,
    },
    {
      title: '支付状态',
      dataIndex: 'payment_status',
      key: 'payment_status',
      render: (status) => (
        <Tag color={getPaymentStatusColor(status)}>
          {status === 'pending' ? '待支付' :
           status === 'success' ? '支付成功' :
           status === 'failed' ? '支付失败' : status}
        </Tag>
      ),
      width: 100,
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (time) => dayjs(time).format('YYYY-MM-DD HH:mm'),
      width: 150,
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Button type="link" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
            详情
          </Button>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个订单吗？"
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
      width: 150,
    },
  ];

  return (
    <div className="p-6">
      <Card>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">订单管理</h2>
          <div className="flex gap-2 items-center">
            <Input.Search
              placeholder="搜索订单号/客户"
              allowClear
              onSearch={(v) => { setPage(1); setSearch(v.trim()); }}
              style={{ width: 240 }}
            />
            <Select
              allowClear
              placeholder="订单状态"
              style={{ width: 140 }}
              value={statusFilter}
              onChange={(v) => { setPage(1); setStatusFilter(v); }}
            >
              <Option value="pending">待处理</Option>
              <Option value="paid">已支付</Option>
              <Option value="cancelled">已取消</Option>
              <Option value="refunded">已退款</Option>
            </Select>
            <Select
              allowClear
              placeholder="支付状态"
              style={{ width: 140 }}
              value={paymentStatusFilter}
              onChange={(v) => { setPage(1); setPaymentStatusFilter(v); }}
            >
              <Option value="pending">待支付</Option>
              <Option value="success">支付成功</Option>
              <Option value="failed">支付失败</Option>
            </Select>
            <Button onClick={() => { setSearch(''); setStatusFilter(undefined); setPaymentStatusFilter(undefined); setPage(1); }}>重置</Button>
            <Button type="primary" onClick={async () => {
              try {
                const res = await api.concert.getConcerts();
                const list = res?.data?.data?.concerts || res?.data?.data || [];
                setConcertOptions(list);
                setSeatOptions([]);
              } catch {
                message.error('获取演唱会列表失败');
              }
              setCreateVisible(true);
            }}>新建订单</Button>
          </div>
        </div>

        <Table
          columns={columns}
          dataSource={orders}
          loading={loading}
          rowKey="id"
          scroll={{ x: 1200 }}
          pagination={{
            current: page,
            total,
            pageSize,
            showSizeChanger: true,
            showQuickJumper: true,
            onChange: (p, ps) => { setPage(p); setPageSize(ps); },
            showTotal: (t) => `共 ${t} 条记录`,
          }}
        />
      </Card>

      {/* 创建订单 */}
      <Modal
        title="新建订单"
        open={createVisible}
        onCancel={() => { setCreateVisible(false); createForm.resetFields(); }}
        footer={null}
        width={600}
      >
        <Form
          form={createForm}
          layout="vertical"
          onFinish={async (values) => {
            try {
              const payload: any = {
                concert_id: Number(values.concert_id),
                seat_ids: (values.seat_ids || []).map((n: number) => Number(n)),
                customer_name: values.customer_name,
                customer_email: values.customer_email,
                customer_phone: values.customer_phone,
                payment_method: values.payment_method,
                notes: values.notes,
              };
              await api.order.createOrder(payload);
              message.success('创建订单成功');
              setCreateVisible(false);
              createForm.resetFields();
              fetchOrders();
            } catch (e) {
              message.error('创建订单失败');
            }
          }}
        >
          <Form.Item label="演唱会" name="concert_id" rules={[{ required: true, message: '请选择演唱会' }]}>
            <Select
              placeholder="请选择演唱会"
              showSearch
              optionFilterProp="label"
              onChange={async (val) => {
                createForm.setFieldValue('seat_ids', []);
                try {
                  const res = await api.concert.getConcertSeats(String(val));
                  const seats = res?.data?.data?.seats || res?.data?.data || [];
                  const available = seats.filter((s: any) => s.status === 'available');
                  setSeatOptions(available);
                } catch {
                  setSeatOptions([]);
                }
              }}
              options={(concertOptions || []).map((c: any) => ({ label: `${c.title} - ${c.artist}`, value: c.id }))}
            />
          </Form.Item>
          <Form.Item label="座位" name="seat_ids" rules={[{ required: true, message: '请选择至少一个座位' }]}>
            <Select
              mode="multiple"
              placeholder="请选择座位（可多选）"
              options={(seatOptions || []).map((s: any) => ({ label: `${s.section} ${s.row}排${s.number}号 ¥${s.price}`, value: s.id }))}
            />
          </Form.Item>
          <Form.Item label="客户姓名" name="customer_name" rules={[{ required: true, message: '请输入客户姓名' }]}>
            <Input placeholder="请输入客户姓名" />
          </Form.Item>
          <Form.Item label="客户邮箱" name="customer_email" rules={[{ required: true, type: 'email', message: '请输入有效邮箱' }]}>
            <Input placeholder="请输入客户邮箱" />
          </Form.Item>
          <Form.Item label="客户电话" name="customer_phone">
            <Input placeholder="请输入客户电话" />
          </Form.Item>
          <Form.Item label="支付方式" name="payment_method" rules={[{ required: true, message: '请输入支付方式' }]}>
            <Input placeholder="如：alipay、wechat、card 等" />
          </Form.Item>
          <Form.Item label="备注" name="notes">
            <Input.TextArea rows={3} placeholder="可选" />
          </Form.Item>
          <Form.Item className="mb-0">
            <div className="flex justify-end gap-2">
              <Button onClick={() => setCreateVisible(false)}>取消</Button>
              <Button type="primary" htmlType="submit">创建</Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="编辑订单"
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingOrder(null);
          form.resetFields();
        }}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            label="订单状态"
            name="status"
            rules={[{ required: true, message: '请选择订单状态' }]}
          >
            <Select placeholder="请选择订单状态">
              <Option value="pending">待处理</Option>
              <Option value="paid">已支付</Option>
              <Option value="cancelled">已取消</Option>
              <Option value="refunded">已退款</Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="支付状态"
            name="payment_status"
            rules={[{ required: true, message: '请选择支付状态' }]}
          >
            <Select placeholder="请选择支付状态">
              <Option value="pending">待支付</Option>
              <Option value="success">支付成功</Option>
              <Option value="failed">支付失败</Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="客户姓名"
            name="customer_name"
            rules={[{ required: true, message: '请输入客户姓名' }]}
          >
            <Input placeholder="请输入客户姓名" />
          </Form.Item>

          <Form.Item
            label="客户邮箱"
            name="customer_email"
            rules={[
              { required: true, message: '请输入客户邮箱' },
              { type: 'email', message: '请输入有效的邮箱地址' }
            ]}
          >
            <Input placeholder="请输入客户邮箱" />
          </Form.Item>

          <Form.Item
            label="客户电话"
            name="customer_phone"
          >
            <Input placeholder="请输入客户电话" />
          </Form.Item>

          <Form.Item
            label="备注"
            name="notes"
          >
            <TextArea rows={3} placeholder="请输入备注" />
          </Form.Item>

          <Form.Item className="mb-0">
            <div className="flex justify-end space-x-2">
              <Button onClick={() => setModalVisible(false)}>
                取消
              </Button>
              <Button type="primary" htmlType="submit">
                更新
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default OrderManagement;
