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
  Image,
  Upload,
  InputNumber,
  Divider
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  UploadOutlined,
  ReloadOutlined,
  ExportOutlined,
  ShoppingCartOutlined
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';

const { Option } = Select;
const { TextArea } = Input;

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  status: 'active' | 'inactive';
  image?: string;
  createTime: string;
  updateTime: string;
  sales: number;
}

const ProductManagement: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form] = Form.useForm();

  // 模拟产品数据
  const mockProducts: Product[] = [
    {
      id: '1',
      name: 'iPhone 15 Pro',
      description: 'Apple iPhone 15 Pro 256GB 深空黑色',
      price: 8999,
      stock: 50,
      category: '数码产品',
      status: 'active',
      createTime: '2023-09-15',
      updateTime: '2024-01-20',
      sales: 1234
    },
    {
      id: '2',
      name: 'MacBook Pro',
      description: 'Apple MacBook Pro 14英寸 M3 Pro芯片',
      price: 14999,
      stock: 25,
      category: '电脑',
      status: 'active',
      createTime: '2023-10-20',
      updateTime: '2024-01-19',
      sales: 856
    },
    {
      id: '3',
      name: 'AirPods Pro',
      description: 'Apple AirPods Pro 第三代 主动降噪',
      price: 1899,
      stock: 100,
      category: '配件',
      status: 'inactive',
      createTime: '2023-11-10',
      updateTime: '2024-01-15',
      sales: 2341
    },
    {
      id: '4',
      name: 'iPad Air',
      description: 'Apple iPad Air 第五代 10.9英寸',
      price: 4399,
      stock: 30,
      category: '平板',
      status: 'active',
      createTime: '2023-12-08',
      updateTime: '2024-01-18',
      sales: 567
    }
  ];

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    setTimeout(() => {
      setProducts(mockProducts);
      setLoading(false);
    }, 1000);
  };

  const handleAdd = () => {
    setEditingProduct(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    form.setFieldsValue({
      ...product,
      status: product.status === 'active'
    });
    setModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      setProducts(products.filter(product => product.id !== id));
      message.success('删除成功');
    } catch (error) {
      message.error('删除失败');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const productData = {
        ...values,
        status: values.status ? 'active' : 'inactive',
        id: editingProduct?.id || Date.now().toString(),
        createTime: editingProduct?.createTime || dayjs().format('YYYY-MM-DD'),
        updateTime: dayjs().format('YYYY-MM-DD'),
        sales: editingProduct?.sales || 0
      };

      await new Promise(resolve => setTimeout(resolve, 500));

      if (editingProduct) {
        setProducts(products.map(product => 
          product.id === editingProduct.id ? { ...product, ...productData } : product
        ));
        message.success('更新成功');
      } else {
        setProducts([...products, productData as Product]);
        message.success('添加成功');
      }

      setModalVisible(false);
      form.resetFields();
    } catch (error) {
      message.error('操作失败');
    }
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      '数码产品': 'blue',
      '电脑': 'green',
      '配件': 'orange',
      '平板': 'purple',
      '其他': 'default'
    };
    return colors[category] || 'default';
  };

  const getStatusColor = (status: string) => {
    return status === 'active' ? 'success' : 'default';
  };

  const columns: ColumnsType<Product> = [
    {
      title: '产品图片',
      dataIndex: 'image',
      key: 'image',
      width: 100,
      render: (image) => (
        <Image
          width={60}
          height={60}
          src={image || 'https://via.placeholder.com/60x60?text=No+Image'}
          fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAADDCAYAAADQvc6UAAABRWlDQ1BJQ0MgUHJvZmlsZQAAKJFjYGASSSwoyGFhYGDIzSspCnJ3UoiIjFJgf8LAwSDCIMogwMCcmFxc4BgQ4ANUwgCjUcG3awyMIPqyLsis7PPOq3QdDFcvjV3jOD1boQVTPQrgSkktTgbSf4A4LbmgqISBgTEFyFYuLykAsTuAbJEioKOA7DkgdjqEvQHEToKwj4DVhAQ5A9k3gGyB5IxEoBmML4BsnSQk8XQkNtReEOBxcfXxUQg1Mjc0dyHgXNJBSWpFCYh2zi+oLMpMzyhRcASGUqqCZ16yno6CkYGRAQMDKMwhqj/fAIcloxgHQqxAjIHBEugw5sUIsSQpBobtQPdLciLEVJYzMPBHMDBsayhILEqEO4DxG0txmrERhM29nYGBddr//5/DGRjYNRkY/l7////39v///y4Dmn+LgeHANwDrkl1AuO+pmgAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAwqADAAQAAAABAAAAwwAAAAD9b/HnAAAHlklEQVR4Ae3dP3Ik1xEG8G+JSXcgM6t2nMlh6AoUa5V5VUL7rCsQ4A5k2hEpNk5o2cZUipW5AWXJMrNyprLyrLKXlwf3a/T398J/mZnPGm8kqztPTJPaJ0FAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAORAUQ0AAAAAAAAAAAAAAAAAAAAAAAA="
          style={{ borderRadius: 8 }}
        />
      )
    },
    {
      title: '产品名称',
      dataIndex: 'name',
      key: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
      render: (text) => <a>{text}</a>
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
      width: 200
    },
    {
      title: '价格',
      dataIndex: 'price',
      key: 'price',
      sorter: (a, b) => a.price - b.price,
      render: (price) => `¥${price.toLocaleString()}`
    },
    {
      title: '库存',
      dataIndex: 'stock',
      key: 'stock',
      sorter: (a, b) => a.stock - b.stock,
      render: (stock) => (
        <span style={{ color: stock < 10 ? '#ff4d4f' : stock < 50 ? '#faad14' : '#52c41a' }}>
          {stock}
        </span>
      )
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      render: (category) => (
        <Tag color={getCategoryColor(category)}>
          {category}
        </Tag>
      ),
      filters: [
        { text: '数码产品', value: '数码产品' },
        { text: '电脑', value: '电脑' },
        { text: '配件', value: '配件' },
        { text: '平板', value: '平板' }
      ],
      onFilter: (value, record) => record.category === value
    },
    {
      title: '销量',
      dataIndex: 'sales',
      key: 'sales',
      sorter: (a, b) => a.sales - b.sales,
      render: (sales) => sales.toLocaleString()
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={getStatusColor(status)}>
          {status === 'active' ? '上架' : '下架'}
        </Tag>
      ),
      filters: [
        { text: '上架', value: 'active' },
        { text: '下架', value: 'inactive' }
      ],
      onFilter: (value, record) => record.status === value
    },
    {
      title: '更新时间',
      dataIndex: 'updateTime',
      key: 'updateTime',
      sorter: (a, b) => dayjs(a.updateTime).unix() - dayjs(b.updateTime).unix()
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button
            type="primary"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => message.info('查看详情功能')}
          >
            查看
          </Button>
          <Button
            type="default"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个产品吗？"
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
          <h1 className="text-xl md:text-2xl font-bold mb-4 flex items-center">
            <ShoppingCartOutlined className="mr-2" />
            产品管理
          </h1>
          
          <div className="mb-4 flex justify-between items-center">
            <Space>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={handleAdd}
              >
                添加产品
              </Button>
              <Button
                icon={<ExportOutlined />}
                onClick={() => message.info('导出功能演示')}
              >
                导出数据
              </Button>
            </Space>
            <Button
              icon={<ReloadOutlined />}
              onClick={loadProducts}
              loading={loading}
            >
              刷新
            </Button>
          </div>
        </div>

        <Table
          columns={columns}
          dataSource={products}
          rowKey="id"
          loading={loading}
          pagination={{
            total: products.length,
            pageSize: 10,
            showTotal: (total) => `共 ${total} 条记录`,
            responsive: true,
            showSizeChanger: window.innerWidth > 768,
            showQuickJumper: window.innerWidth > 768,
          }}
          scroll={{ x: 'max-content' }}
          size="middle"
          className="mobile-responsive-table"
        />

        <Modal
          title={editingProduct ? '编辑产品' : '添加产品'}
          open={modalVisible}
          onOk={handleSubmit}
          onCancel={() => {
            setModalVisible(false);
            form.resetFields();
          }}
          width={window.innerWidth < 768 ? '95%' : 800}
          okText="确定"
          cancelText="取消"
          centered
        >
          <Form
            form={form}
            layout="vertical"
            initialValues={{
              status: true,
              stock: 0,
              price: 0
            }}
          >
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="name"
                  label="产品名称"
                  rules={[{ required: true, message: '请输入产品名称' }]}
                >
                  <Input placeholder="请输入产品名称" />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="category"
                  label="产品分类"
                  rules={[{ required: true, message: '请选择产品分类' }]}
                >
                  <Select placeholder="请选择产品分类">
                    <Option value="数码产品">数码产品</Option>
                    <Option value="电脑">电脑</Option>
                    <Option value="配件">配件</Option>
                    <Option value="平板">平板</Option>
                    <Option value="其他">其他</Option>
                  </Select>
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="price"
                  label="价格"
                  rules={[{ required: true, message: '请输入价格' }]}
                >
                  <InputNumber
                    placeholder="请输入价格"
                    min={0}
                    style={{ width: '100%' }}
                    prefix="¥"
                  />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="stock"
                  label="库存数量"
                  rules={[{ required: true, message: '请输入库存数量' }]}
                >
                  <InputNumber
                    placeholder="请输入库存数量"
                    min={0}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item
              name="description"
              label="产品描述"
              rules={[{ required: true, message: '请输入产品描述' }]}
            >
              <TextArea
                rows={4}
                placeholder="请输入产品描述"
                maxLength={500}
                showCount
              />
            </Form.Item>

            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="status"
                  label="状态"
                  valuePropName="checked"
                >
                  <Switch checkedChildren="上架" unCheckedChildren="下架" />
                </Form.Item>
              </Col>
            </Row>

            <Divider />

            <Form.Item
              name="image"
              label="产品图片"
            >
              <Upload
                name="image"
                listType="picture-card"
                className="avatar-uploader"
                showUploadList={false}
                beforeUpload={() => false}
              >
                <div>
                  <UploadOutlined />
                  <div style={{ marginTop: 8 }}>上传图片</div>
                </div>
              </Upload>
            </Form.Item>
          </Form>
        </Modal>
      </Card>
    </div>
  );
};

export default ProductManagement; 