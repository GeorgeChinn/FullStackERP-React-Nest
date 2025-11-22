import React from "react";
import {
  Table,
  Button,
  Space,
  Input,
  Select,
  message,
  Popconfirm,
  Tag,
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { productsApi } from "../../api/products";
import type { Product, ProductsResponse } from "../../api/products";

export const ProductList: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [filters, setFilters] = React.useState({
    keyword: "",
    category: "",
    status: "",
    page: 1,
    limit: 10,
  });

  const { data, isLoading } = useQuery<ProductsResponse>({
    queryKey: ["products", filters],
    queryFn: () => productsApi.getAll(filters),
  });
  const deleteMutation = useMutation({
    mutationFn: productsApi.delete,
    onSuccess: () => {
      message.success("删除成功");
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
    onError: () => {
      message.error("删除失败");
    },
  });

  const columns = [
    {
      title: "产品编码",
      dataIndex: "code",
      key: "code",
    },
    {
      title: "产品名称",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "分类",
      dataIndex: "category",
      key: "category",
    },
    {
      title: "品牌",
      dataIndex: "brand",
      key: "brand",
    },
    {
      title: "价格",
      dataIndex: "price",
      key: "price",
      render: (price: number | string) => {
        const numPrice = typeof price === 'string' ? parseFloat(price) : price;
        return `¥${(numPrice || 0).toFixed(2)}`;
      },
    },
    {
      title: "库存",
      dataIndex: "stockQuantity",
      key: "stockQuantity",
      render: (stock: number, record: Product) => (
        <span
          style={{ color: stock <= record.minStockLevel ? "red" : "inherit" }}
        >
          {stock}
        </span>
      ),
    },
    {
      title: "状态",
      dataIndex: "status",
      key: "status",
      render: (status: string) => {
        const colors = {
          active: "green",
          inactive: "orange",
          discontinued: "red",
        };
        const labels = {
          active: "在售",
          inactive: "停售",
          discontinued: "停产",
        };
        return (
          <Tag color={colors[status as keyof typeof colors]}>
            {labels[status as keyof typeof labels]}
          </Tag>
        );
      },
    },
    {
      title: "操作",
      key: "action",
      render: (_: any, record: Product) => (
        <Space size="middle">
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => navigate(`/products/${record.id}/edit`)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个产品吗?"
            onConfirm={() => deleteMutation.mutate(record.id)}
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
    <div>
      <div className="mb-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold">产品管理</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate("/products/new")}
        >
          新建产品
        </Button>
      </div>

      <div className="mb-4 flex gap-4">
        <Input
          placeholder="搜索产品名称"
          value={filters.keyword}
          onChange={(e) =>
            setFilters({ ...filters, keyword: e.target.value, page: 1 })
          }
          style={{ width: 200 }}
        />
        <Select
          placeholder="选择分类"
          value={filters.category || undefined}
          onChange={(value) =>
            setFilters({ ...filters, category: value || "", page: 1 })
          }
          style={{ width: 150 }}
          allowClear
        >
          <Select.Option value="电子产品">电子产品</Select.Option>
          <Select.Option value="办公用品">办公用品</Select.Option>
          <Select.Option value="家具">家具</Select.Option>
        </Select>
        <Select
          placeholder="状态"
          value={filters.status || undefined}
          onChange={(value) =>
            setFilters({ ...filters, status: value || "", page: 1 })
          }
          style={{ width: 120 }}
          allowClear
        >
          <Select.Option value="active">在售</Select.Option>
          <Select.Option value="inactive">停售</Select.Option>
          <Select.Option value="discontinued">停产</Select.Option>
        </Select>
      </div>

      <Table
        columns={columns}
        dataSource={data?.items || []}
        loading={isLoading}
        rowKey="id"
        pagination={{
          current: filters.page,
          pageSize: filters.limit,
          total: data?.total || 0,
          onChange: (page, pageSize) => {
            setFilters({ ...filters, page, limit: pageSize });
          },
        }}
      />
    </div>
  );
};
