import React from 'react';
import { Card, Row, Col, Statistic } from 'antd';
import {
  UserOutlined,
  ShoppingOutlined,
  DollarOutlined,
  ShoppingCartOutlined,
} from '@ant-design/icons';

export const Dashboard: React.FC = () => {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">数据概览</h1>
      
      {/* 统计卡片 */}
      <Row gutter={16} className="mb-6">
        <Col span={6}>
          <Card>
            <Statistic
              title="总用户数"
              value={1128}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="总产品数"
              value={568}
              prefix={<ShoppingOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="总销售额"
              value={9280}
              prefix={<DollarOutlined />}
              valueStyle={{ color: '#cf1322' }}
              suffix="万"
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="待处理订单"
              value={93}
              prefix={<ShoppingCartOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 图表区域 */}
      <Row gutter={16}>
        <Col span={12}>
          <Card title="销售趋势" bordered={false}>
            <div className="h-64 flex items-center justify-center text-gray-400">
              图表区域（可集成 ECharts）
            </div>
          </Card>
        </Col>
        <Col span={12}>
          <Card title="产品分类占比" bordered={false}>
            <div className="h-64 flex items-center justify-center text-gray-400">
              图表区域（可集成 ECharts）
            </div>
          </Card>
        </Col>
      </Row>

      {/* 最近动态 */}
      <Row gutter={16} className="mt-6">
        <Col span={24}>
          <Card title="最近动态" bordered={false}>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <span>用户 admin 登录了系统</span>
                <span className="text-gray-400">2分钟前</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <span>新增产品：iPhone 15 Pro</span>
                <span className="text-gray-400">1小时前</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <span>订单 #12345 已完成</span>
                <span className="text-gray-400">3小时前</span>
              </div>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};