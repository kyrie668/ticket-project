import React, { useEffect, useRef, useState } from 'react';
import { Card, Row, Col, Statistic, Progress, Table, message } from 'antd';
import {
  UserOutlined,
  ShoppingCartOutlined,
  DollarOutlined,
  LineChartOutlined,
  SoundOutlined,
  BankOutlined,
  CreditCardOutlined,
} from '@ant-design/icons';
import * as echarts from 'echarts';
import api from '@/api';

const Dashboard: React.FC = () => {
  const chartRef1 = useRef<HTMLDivElement>(null);
  const chartRef2 = useRef<HTMLDivElement>(null);
  const chartRef3 = useRef<HTMLDivElement>(null);
  
  // 统计数据状态
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalConcerts: 0,
    totalOrders: 0,
    totalRevenue: 0,
  });

  // 获取统计数据
  const fetchStats = async () => {
    try {
      const [usersRes, concertsRes, ordersRes] = await Promise.all([
        api.user.getUsers({ page_size: 1 }),
        api.concert.getConcerts({ page_size: 1 }),
        api.order.getOrders({ page_size: 1 }),
      ]);

      setStats({
        totalUsers: usersRes.data.data?.total || 0,
        totalConcerts: concertsRes.data.data?.total || 0,
        totalOrders: ordersRes.data.data?.total || 0,
        totalRevenue: 0, // 这里可以计算总收入
      });
    } catch (error) {
      console.error('获取统计数据失败:', error);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  // 初始化图表
  useEffect(() => {
    // 销售趋势图
    if (chartRef1.current) {
      const chart1 = echarts.init(chartRef1.current);
      const option1 = {
        title: {
          text: '订单趋势',
          left: 'center',
          textStyle: {
            fontSize: 16,
            fontWeight: 'normal',
          },
        },
        tooltip: {
          trigger: 'axis',
        },
        xAxis: {
          type: 'category',
          data: [
            '1月',
            '2月',
            '3月',
            '4月',
            '5月',
            '6月',
            '7月',
            '8月',
            '9月',
            '10月',
            '11月',
            '12月',
          ],
        },
        yAxis: {
          type: 'value',
        },
        series: [
          {
            name: '订单数量',
            type: 'line',
            smooth: true,
            data: [234, 189, 345, 210, 560, 420, 380, 450, 620, 580, 720, 810],
            itemStyle: {
              color: '#1890ff',
            },
            areaStyle: {
              color: {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [
                  { offset: 0, color: 'rgba(24, 144, 255, 0.3)' },
                  { offset: 1, color: 'rgba(24, 144, 255, 0.05)' },
                ],
              },
            },
          },
        ],
      };
      chart1.setOption(option1);
    }

    // 用户访问量柱状图
    if (chartRef2.current) {
      const chart2 = echarts.init(chartRef2.current);
      const option2 = {
        title: {
          text: '演唱会售票情况',
          left: 'center',
          textStyle: {
            fontSize: 16,
            fontWeight: 'normal',
          },
        },
        tooltip: {
          trigger: 'axis',
        },
        xAxis: {
          type: 'category',
          data: ['周杰伦', '林俊杰', '邓紫棋', '薛之谦', '李荣浩', '毛不易', '华晨宇'],
        },
        yAxis: {
          type: 'value',
        },
        series: [
          {
            name: '售票数量',
            type: 'bar',
            data: [1200, 1900, 3000, 5000, 7000, 3300, 2300],
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: '#83bff6' },
                { offset: 0.5, color: '#188df0' },
                { offset: 1, color: '#188df0' },
              ]),
            },
          },
        ],
      };
      chart2.setOption(option2);
    }

    // 设备占比饼图
    if (chartRef3.current) {
      const chart3 = echarts.init(chartRef3.current);
      const option3 = {
        title: {
          text: '订单状态分布',
          left: 'center',
          textStyle: {
            fontSize: 16,
            fontWeight: 'normal',
          },
        },
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b}: {c} ({d}%)',
        },
        series: [
          {
            name: '订单状态',
            type: 'pie',
            radius: ['40%', '70%'],
            center: ['50%', '60%'],
            data: [
              { value: 1048, name: '已支付', itemStyle: { color: '#52c41a' } },
              { value: 735, name: '待支付', itemStyle: { color: '#faad14' } },
              { value: 580, name: '已取消', itemStyle: { color: '#f5222d' } },
              { value: 484, name: '已退款', itemStyle: { color: '#1890ff' } },
            ],
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.5)',
              },
            },
          },
        ],
      };
      chart3.setOption(option3);
    }

    // 处理窗口大小变化
    const handleResize = () => {
      if (chartRef1.current) echarts.getInstanceByDom(chartRef1.current)?.resize();
      if (chartRef2.current) echarts.getInstanceByDom(chartRef2.current)?.resize();
      if (chartRef3.current) echarts.getInstanceByDom(chartRef3.current)?.resize();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      // 销毁图表实例
      if (chartRef1.current) echarts.getInstanceByDom(chartRef1.current)?.dispose();
      if (chartRef2.current) echarts.getInstanceByDom(chartRef2.current)?.dispose();
      if (chartRef3.current) echarts.getInstanceByDom(chartRef3.current)?.dispose();
    };
  }, []);

  // 表格数据
  const tableData = [
    {
      key: '1',
      concert: '周杰伦2024世界巡回演唱会',
      venue: '国家体育场',
      sales: 1234,
      revenue: '¥1,234,000',
      growth: 12.5,
    },
    {
      key: '2',
      concert: '林俊杰《JJ20》世界巡回演唱会',
      venue: '上海梅赛德斯奔驰文化中心',
      sales: 856,
      revenue: '¥2,568,000',
      growth: 8.3,
    },
    {
      key: '3',
      concert: '邓紫棋《Queen of Hearts》演唱会',
      venue: '广州体育馆',
      sales: 2341,
      revenue: '¥468,200',
      growth: -2.1,
    },
    {
      key: '4',
      concert: '薛之谦《天外来物》演唱会',
      venue: '深圳湾体育中心',
      sales: 567,
      revenue: '¥1,134,000',
      growth: 15.2,
    },
  ];

  const columns = [
    {
      title: '演唱会名称',
      dataIndex: 'concert',
      key: 'concert',
    },
    {
      title: '场馆',
      dataIndex: 'venue',
      key: 'venue',
    },
    {
      title: '售票数',
      dataIndex: 'sales',
      key: 'sales',
      render: (value: number) => value.toLocaleString(),
    },
    {
      title: '收入',
      dataIndex: 'revenue',
      key: 'revenue',
    },
    {
      title: '增长率',
      dataIndex: 'growth',
      key: 'growth',
      render: (value: number) => (
        <span style={{ color: value >= 0 ? '#52c41a' : '#f5222d' }}>
          {value >= 0 ? '+' : ''}
          {value}%
        </span>
      ),
    },
  ];

  return (
    <div className="p-4 md:p-6 bg-gray-50 min-h-screen">
      <h1 className="text-xl md:text-2xl font-bold mb-4 md:mb-6">仪表盘</h1>

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} sm={12} lg={6}>
          <Card className="stats-card">
            <Statistic
              title="总用户数"
              value={stats.totalUsers}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#3f8600' }}
              suffix="人"
            />
            <Progress percent={75} showInfo={false} strokeColor="#52c41a" className="mt-2" />
            <div className="text-sm text-gray-500 mt-2">较上月增长 12%</div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stats-card">
            <Statistic
              title="演唱会总数"
              value={stats.totalConcerts}
              prefix={<SoundOutlined />}
              valueStyle={{ color: '#1890ff' }}
              suffix="场"
            />
            <Progress percent={60} showInfo={false} strokeColor="#1890ff" className="mt-2" />
            <div className="text-sm text-gray-500 mt-2">较上月增长 8%</div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stats-card">
            <Statistic
              title="订单总数"
              value={stats.totalOrders}
              prefix={<ShoppingCartOutlined />}
              valueStyle={{ color: '#faad14' }}
              suffix="单"
            />
            <Progress percent={85} showInfo={false} strokeColor="#faad14" className="mt-2" />
            <div className="text-sm text-gray-500 mt-2">较上月增长 15%</div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stats-card">
            <Statistic
              title="总收入"
              value={112893}
              prefix={<DollarOutlined />}
              valueStyle={{ color: '#f5222d' }}
              suffix="元"
            />
            <Progress percent={32} showInfo={false} strokeColor="#f5222d" className="mt-2" />
            <div className="text-sm text-gray-500 mt-2">较上月增长 2%</div>
          </Card>
        </Col>
      </Row>

      {/* 图表区域 */}
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} lg={12}>
          <Card title="订单趋势" className="h-80 md:h-96">
            <div ref={chartRef1} className="w-full h-64 md:h-80"></div>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="演唱会售票情况" className="h-80 md:h-96">
            <div ref={chartRef2} className="w-full h-64 md:h-80"></div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} lg={12}>
          <Card title="订单状态分布" className="h-80 md:h-96">
            <div ref={chartRef3} className="w-full h-64 md:h-80"></div>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="热门演唱会" className="h-80 md:h-96">
            <div className="overflow-x-auto">
              <Table 
                dataSource={tableData} 
                columns={columns} 
                pagination={false} 
                size="small"
                scroll={{ x: 'max-content' }}
              />
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
