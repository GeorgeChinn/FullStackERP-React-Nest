import React from 'react';
import { Layout as AntLayout, Menu } from 'antd';
import { Outlet, useNavigate } from 'react-router-dom';
import {
  DashboardOutlined,
  UserOutlined,
  ShoppingOutlined,
  StockOutlined,
} from '@ant-design/icons';

const { Header, Sider, Content } = AntLayout;

export const Layout: React.FC = () => {
  const navigate = useNavigate();

  const menuItems = [
    {
      key: 'dashboard',
      icon: <DashboardOutlined />,
      label: '仪表盘',
      onClick: () => navigate('/dashboard'),
    },
    {
      key: 'users',
      icon: <UserOutlined />,
      label: '用户管理',
      onClick: () => navigate('/users'),
    },
    {
      key: 'products',
      icon: <ShoppingOutlined />,
      label: '产品管理',
      onClick: () => navigate('/products'),
    },
    {
      key: 'inventory',
      icon: <StockOutlined />,
      label: '库存管理',
      onClick: () => navigate('/inventory'),
    },
  ];

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      <Sider>
        <div className="h-16 flex items-center justify-center text-white text-xl font-bold">
          SmartERP
        </div>
        <Menu theme="dark" mode="inline" items={menuItems} />
      </Sider>
      <AntLayout>
        <Header className="bg-white px-4">
          <div className="flex justify-between items-center">
            <h1 className="text-xl font-bold">企业资源管理系统</h1>
          </div>
        </Header>
        <Content className="m-4">
          <div className="bg-white p-6 min-h-full">
            <Outlet />
          </div>
        </Content>
      </AntLayout>
    </AntLayout>
  );
};