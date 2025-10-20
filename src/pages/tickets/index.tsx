import React, { useEffect, useState } from 'react';
import { Card, Table, Tag, Space, Button, Modal, Form, Select, Input, message, Popconfirm } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import api from '@/api';

const { Option } = Select;

interface Ticket {
  id: number;
  order_id: number;
  seat: {
    section: string;
    row: string;
    number: string;
    price: number;
  };
  ticket_code: string;
  status: 'valid' | 'used' | 'cancelled';
  qr_code?: string;
  used_at?: string | null;
  created_at: string;
  updated_at: string;
}

const TicketsPage: React.FC = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const [orderIdFilter, setOrderIdFilter] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [total, setTotal] = useState<number>(0);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState<Ticket | null>(null);
  const [form] = Form.useForm();
  const [createVisible, setCreateVisible] = useState(false);
  const [createForm] = Form.useForm();
  const [orderOptions, setOrderOptions] = useState<any[]>([]);
  const [seatOptions, setSeatOptions] = useState<any[]>([]);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const res = await api.ticket.getTickets({
        page,
        page_size: pageSize,
        search: search || undefined,
        status: statusFilter || undefined,
        order_id: orderIdFilter || undefined,
      });
      if (res.data.code === 200) {
        setTickets(res.data.data.tickets || []);
        setTotal(res.data.data.total || 0);
      }
    } catch (e) {
      message.error('获取票务列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [page, pageSize, search, statusFilter, orderIdFilter]);

  const handleEdit = (record: Ticket) => {
    setEditing(record);
    form.setFieldsValue({ status: record.status });
    setModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await api.ticket.deleteTicket(String(id));
      message.success('删除票务成功');
      fetchTickets();
    } catch (e) {
      message.error('删除票务失败');
    }
  };

  const handleSubmit = async (values: any) => {
    if (!editing) return;
    try {
      await api.ticket.updateTicket(String(editing.id), values);
      message.success('更新票务成功');
      setModalVisible(false);
      setEditing(null);
      form.resetFields();
      fetchTickets();
    } catch (e) {
      message.error('更新票务失败');
    }
  };

  const statusTag = (status: Ticket['status']) => (
    <Tag color={status === 'valid' ? 'green' : status === 'used' ? 'blue' : 'red'}>
      {status === 'valid' ? '有效' : status === 'used' ? '已使用' : '已取消'}
    </Tag>
  );

  const columns: ColumnsType<Ticket> = [
    { title: '票号', dataIndex: 'ticket_code', key: 'ticket_code', width: 200 },
    {
      title: '座位',
      key: 'seat',
      render: (_, r) => `${r.seat.section} ${r.seat.row}排${r.seat.number}号`,
    },
    {
      title: '价格',
      key: 'price',
      render: (_, r) => `¥${r.seat.price}`,
      width: 100,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (s) => statusTag(s),
      width: 100,
    },
    {
      title: '操作',
      key: 'action',
      width: 160,
      render: (_, r) => (
        <Space>
          <Button type="link" onClick={() => handleEdit(r)}>编辑</Button>
          <Popconfirm title="确定删除这张票吗？" onConfirm={() => handleDelete(r.id)}>
            <Button type="link" danger>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="p-6">
      <Card>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">票务管理</h2>
          <div className="flex gap-2 items-center">
            <Input.Search
              placeholder="搜索票号"
              allowClear
              onSearch={(v) => { setPage(1); setSearch(v.trim()); }}
              style={{ width: 200 }}
            />
            <Input
              placeholder="订单ID"
              value={orderIdFilter}
              onChange={(e) => { setPage(1); setOrderIdFilter(e.target.value.trim()); }}
              style={{ width: 120 }}
            />
            <Select
              allowClear
              placeholder="票务状态"
              style={{ width: 140 }}
              value={statusFilter}
              onChange={(v) => { setPage(1); setStatusFilter(v); }}
            >
              <Option value="valid">有效</Option>
              <Option value="used">已使用</Option>
              <Option value="cancelled">已取消</Option>
            </Select>
            <Button onClick={() => { setSearch(''); setStatusFilter(undefined); setOrderIdFilter(''); setPage(1); }}>重置</Button>
            <Button type="primary" onClick={async () => {
              try {
                const res = await api.order.getOrders({ page: 1, page_size: 100 });
                const list = res?.data?.data?.orders || [];
                setOrderOptions(list);
                setSeatOptions([]);
              } catch (e) {
                setOrderOptions([]);
                setSeatOptions([]);
              }
              setCreateVisible(true);
            }}>新建票务</Button>
          </div>
        </div>
        <Table
          rowKey="id"
          columns={columns}
          dataSource={tickets}
          loading={loading}
          pagination={{
            current: page,
            pageSize,
            total,
            showSizeChanger: true,
            showQuickJumper: true,
            onChange: (p, ps) => { setPage(p); setPageSize(ps); },
            showTotal: (t) => `共 ${t} 条记录`,
          }}
        />
      </Card>

      {/* 创建票务 */}
      <Modal
        title="新建票务"
        open={createVisible}
        onCancel={() => { setCreateVisible(false); createForm.resetFields(); }}
        footer={null}
        width={520}
      >
        <Form
          form={createForm}
          layout="vertical"
          onFinish={async (values) => {
            try {
              const payload = {
                order_id: Number(values.order_id),
                seat_id: Number(values.seat_id),
              };
              await api.ticket.createTicket(payload);
              message.success('创建票务成功');
              setCreateVisible(false);
              createForm.resetFields();
              fetchTickets();
            } catch (e) {
              message.error('创建票务失败');
            }
          }}
        >
          <Form.Item label="订单" name="order_id" rules={[{ required: true, message: '请选择订单' }]}>
            <Select
              placeholder="请选择订单"
              showSearch
              optionFilterProp="label"
              onChange={async (val) => {
                createForm.setFieldValue('seat_id', undefined);
                try {
                  const order = (orderOptions || []).find((o: any) => o.id === val);
                  const concertId = order?.concert?.id;
                  if (concertId) {
                    const res = await api.concert.getConcertSeats(String(concertId));
                    const seats = res?.data?.data?.seats || res?.data?.data || [];
                    const available = seats.filter((s: any) => s.status === 'available');
                    setSeatOptions(available);
                  } else {
                    setSeatOptions([]);
                  }
                } catch {
                  setSeatOptions([]);
                }
              }}
              options={(orderOptions || []).map((o: any) => ({ label: `${o.order_number} - ${o.customer_name}`, value: o.id }))}
            />
          </Form.Item>
          <Form.Item label="座位" name="seat_id" rules={[{ required: true, message: '请选择座位' }]}>
            <Select
              placeholder="请选择座位"
              options={(seatOptions || []).map((s: any) => ({ label: `${s.section} ${s.row}排${s.number}号 ¥${s.price}`, value: s.id }))}
            />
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
        title="编辑票务"
        open={modalVisible}
        onCancel={() => { setModalVisible(false); setEditing(null); form.resetFields(); }}
        footer={null}
        width={480}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item label="状态" name="status" rules={[{ required: true, message: '请选择状态' }]}>
            <Select placeholder="请选择状态">
              <Option value="valid">有效</Option>
              <Option value="used">已使用</Option>
              <Option value="cancelled">已取消</Option>
            </Select>
          </Form.Item>
          <Form.Item>
            <div className="flex justify-end gap-2">
              <Button onClick={() => setModalVisible(false)}>取消</Button>
              <Button type="primary" htmlType="submit">更新</Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default TicketsPage;


