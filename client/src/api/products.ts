import request from "./request";

export interface Product {
  id: string;
  code: string;
  name: string;
  description?: string;
  category?: string;
  brand?: string;
  price: number | string; // PostgreSQL decimal may be serialized as string
  cost: number | string; // PostgreSQL decimal may be serialized as string
  unit?: string;
  stockQuantity: number;
  minStockLevel: number;
  image?: string;
  status: "active" | "inactive" | "discontinued";
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductsResponse {
  items: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const productsApi = {
  getAll: (params?: any): Promise<ProductsResponse> => 
    request.get("/products", { params }),
  getOne: (id: string): Promise<Product> => 
    request.get(`/products/${id}`),
  create: (data: any): Promise<Product> => 
    request.post("/products", data),
  update: (id: string, data: any): Promise<Product> => 
    request.patch(`/products/${id}`, data),
  delete: (id: string): Promise<void> => 
    request.delete(`/products/${id}`),
  getLowStock: (): Promise<Product[]> => 
    request.get("/products/low-stock"),
  getCategories: (): Promise<string[]> => 
    request.get("/products/categories"),
  getBrands: (): Promise<string[]> => 
    request.get("/products/brands"),
};
