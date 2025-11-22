import React from "react";
import {
  Form,
  Input,
  InputNumber,
  Select,
  Button,
  Card,
  message,
  Space,
} from "antd";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { productsApi } from "../../api/products";

const { TextArea } = Input;

export const ProductForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [form] = Form.useForm();

  const { data: product } = useQuery({
    queryKey: ["product", id],
    queryFn: () => productsApi.getOne(id!),
    enabled: !!id,
  });

  React.useEffect(() => {
    if (product) {
      form.setFieldsValue(product);
    }
  }, [product, form]);

  const createMutation = useMutation({
    mutationFn: productsApi.create,
    onSuccess: () => {
      message.success("创建成功");
      navigate("/products");
    },
    onError: () => {
      message.error("创建失败");
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) => productsApi.update(id!, data),
    onSuccess: () => {
      message.success("更新成功");
      navigate("/products");
    },
    onError: () => {
      message.error("更新失败");
    },
  });

  const onFinish = (values: any) => {
    if (id) {
      updateMutation.mutate(values);
    } else {
      createMutation.mutate(values);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <Card title={id ? "编辑产品" : "新建产品"}>
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            status: "active",
            cost: 0,
            stockQuantity: 0,
            minStockLevel: 10,
          }}
        >
          <Form.Item
            label="产品编码"
            name="code"
            rules={[{ required: true, message: "请输入产品编码" }]}
          >
            <Input placeholder="请输入产品编码" />
          </Form.Item>

          <Form.Item
            label="产品名称"
            name="name"
            rules={[{ required: true, message: "请输入产品名称" }]}
          >
            <Input placeholder="请输入产品名称" />
          </Form.Item>

          <Form.Item label="产品描述" name="description">
            <TextArea rows={4} placeholder="请输入产品描述" />
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item label="分类" name="category">
              <Select placeholder="选择分类">
                <Select.Option value="电子产品">电子产品</Select.Option>
                <Select.Option value="办公用品">办公用品</Select.Option>
                <Select.Option value="家具">家具</Select.Option>
              </Select>
            </Form.Item>

            <Form.Item label="品牌" name="brand">
              <Input placeholder="请输入品牌" />
            </Form.Item>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              label="售价"
              name="price"
              rules={[{ required: true, message: "请输入售价" }]}
            >
              <InputNumber
                min={0}
                precision={2}
                placeholder="请输入售价"
                style={{ width: "100%" }}
                addonBefore="¥"
              />
            </Form.Item>

            <Form.Item label="成本" name="cost">
              <InputNumber
                min={0}
                precision={2}
                placeholder="请输入成本"
                style={{ width: "100%" }}
                addonBefore="¥"
              />
            </Form.Item>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item label="单位" name="unit">
              <Input placeholder="如: 个、台、箱" />
            </Form.Item>

            <Form.Item label="状态" name="status">
              <Select>
                <Select.Option value="active">在售</Select.Option>
                <Select.Option value="inactive">停售</Select.Option>
                <Select.Option value="discontinued">停产</Select.Option>
              </Select>
            </Form.Item>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item label="库存数量" name="stockQuantity">
              <InputNumber
                min={0}
                placeholder="请输入库存数量"
                style={{ width: "100%" }}
              />
            </Form.Item>

            <Form.Item label="最小库存" name="minStockLevel">
              <InputNumber
                min={0}
                placeholder="请输入最小库存"
                style={{ width: "100%" }}
              />
            </Form.Item>
          </div>

          <Form.Item>
            <Space>
              <Button
                type="primary"
                htmlType="submit"
                loading={createMutation.isPending || updateMutation.isPending}
              >
                {id ? "更新" : "创建"}
              </Button>
              <Button onClick={() => navigate("/products")}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};
