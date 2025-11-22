# 企业级ERP系统全栈开发指南 V3 (完整版)
## React + Nest.js 完整实战项目

> **本文档是一份完整的企业级ERP系统开发指南，涵盖所有核心业务模块、架构设计、最佳实践和部署方案**

---

## 📚 目录

1. [项目概述](#项目概述)
2. [系统架构设计](#系统架构设计)
3. [数据库设计](#数据库设计)
4. [环境准备](#环境准备)
5. [后端开发](#后端开发)
6. [前端开发](#前端开发)
7. [业务模块实现](#业务模块实现)
8. [性能优化](#性能优化)
9. [安全最佳实践](#安全最佳实践)
10. [测试策略](#测试策略)
11. [部署上线](#部署上线)
12. [监控与运维](#监控与运维)

---

## 项目概述

### 项目信息

**项目名称**: SmartERP - 智能企业资源管理系统

**项目定位**: 中小型企业一体化管理平台

**核心功能模块**:
- ✅ 用户认证与权限管理(RBAC)
- ✅ 组织架构管理
- ✅ 产品管理 (Product Management)
- 🆕 库存管理 (Inventory Management)
- 🆕 供应商管理 (Supplier Management)
- 🆕 采购管理 (Purchase Management)
- 🆕 销售订单管理 (Sales Order Management)
- 🆕 财务报表 (Financial Reports)
- 🆕 数据大屏 (Dashboard Analytics)

### 技术特点

- 微服务架构思想
- 完整的CRUD操作
- 复杂的多表关联查询
- 数据库事务处理
- 文件上传与处理
- 实时数据推送
- 数据导出(Excel/PDF)
- 全文搜索
- 缓存策略
- 性能优化

---

## 技术栈清单

### 后端技术栈 (Nest.js)

| 类别 | 技术 | 版本 | 用途 |
|------|------|------|------|
| 核心框架 | Nest.js | 10.x | 后端应用框架 |
| 数据库 | PostgreSQL | 15.x | 关系型数据库 |
| ORM | TypeORM | 0.3.x | 数据库操作 |
| 缓存 | Redis | 7.x | 缓存和会话 |
| 认证 | JWT + Passport | latest | 身份认证 |
| 验证 | class-validator | latest | 数据验证 |
| 文档 | Swagger/OpenAPI | latest | API文档 |
| 任务调度 | @nestjs/schedule | latest | 定时任务 |
| 文件处理 | multer | latest | 文件上传 |
| 日志 | winston | latest | 日志管理 |
| 测试 | Jest | latest | 单元测试 |

### 前端技术栈 (React)

| 类别 | 技术 | 版本 | 用途 |
|------|------|------|------|
| 框架 | React | 18.x | 前端框架 |
| 语言 | TypeScript | 5.x | 类型系统 |
| 构建工具 | Vite | 5.x | 构建工具 |
| 路由 | React Router | v6 | 路由管理 |
| 状态管理 | Zustand | latest | 轻量状态管理 |
| 数据请求 | React Query | latest | 服务端状态管理 |
| UI组件 | Ant Design | 5.x | UI组件库 |
| 表单 | React Hook Form | latest | 表单处理 |
| 验证 | Zod | latest | 表单验证 |
| 图表 | ECharts | 5.x | 数据可视化 |
| HTTP | Axios | latest | HTTP请求 |
| CSS | Tailwind CSS | 3.x | CSS框架 |

### DevOps & 工具

| 类别 | 技术 | 用途 |
|------|------|------|
| 容器化 | Docker | 应用容器化 |
| 编排 | Docker Compose | 多容器编排 |
| CI/CD | GitHub Actions | 持续集成 |
| 进程管理 | PM2 | Node.js进程管理 |
| 反向代理 | Nginx | 负载均衡和静态资源 |
| 版本控制 | Git | 代码版本管理 |

---

## 系统架构设计

### 整体架构

```
┌─────────────────────────────────────────────────────────────┐
│                        客户端层                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │Web浏览器 │  │移动浏览器 │  │  桌面端  │  │  API调用 │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTPS
┌────────────────────────┴────────────────────────────────────┐
│                     Nginx反向代理                            │
│              (负载均衡 + SSL终端 + 静态资源)                 │
└────────────┬────────────────────────┬────────────────────────┘
             │                        │
    ┌────────┴────────┐      ┌───────┴─────────┐
    │  React前端应用   │      │  Nest.js后端API  │
    │  (Vite构建)      │      │  (Node.js集群)   │
    │  - 路由管理      │      │  - RESTful API   │
    │  - 状态管理      │      │  - 业务逻辑      │
    │  - UI组件        │      │  - 数据访问      │
    └─────────────────┘      └─────┬────────────┘
                                    │
                    ┌───────────────┼───────────────┐
                    │               │               │
            ┌───────┴──────┐ ┌─────┴──────┐ ┌─────┴──────┐
            │ PostgreSQL   │ │   Redis    │ │  文件存储  │
            │ (主数据库)   │ │ (缓存+会话)│ │ (OSS/本地) │
            └──────────────┘ └────────────┘ └────────────┘
```

### 后端分层架构

```
┌─────────────────────────────────────────┐
│           Controller Layer              │  ← HTTP请求入口
│  (路由定义、参数验证、权限检查)         │
└──────────────┬──────────────────────────┘
               │
┌──────────────┴──────────────────────────┐
│           Service Layer                 │  ← 业务逻辑层
│  (业务规则、事务控制、数据组装)         │
└──────────────┬──────────────────────────┘
               │
┌──────────────┴──────────────────────────┐
│         Repository Layer                │  ← 数据访问层
│  (TypeORM、数据库操作、查询构建)        │
└──────────────┬──────────────────────────┘
               │
┌──────────────┴──────────────────────────┐
│          Database Layer                 │  ← 数据持久化
│  (PostgreSQL、Redis)                    │
└─────────────────────────────────────────┘
```

### 模块划分

```
smart-erp/
├── server/                    # 后端项目
│   ├── src/
│   │   ├── modules/          # 业务模块
│   │   │   ├── auth/        # 认证模块
│   │   │   ├── users/       # 用户模块
│   │   │   ├── roles/       # 角色模块
│   │   │   ├── organizations/ # 组织架构
│   │   │   ├── products/    # 产品管理
│   │   │   ├── inventory/   # 库存管理
│   │   │   ├── suppliers/   # 供应商管理
│   │   │   ├── purchase/    # 采购管理
│   │   │   ├── sales/       # 销售管理
│   │   │   └── finance/     # 财务管理
│   │   ├── common/          # 公共模块
│   │   │   ├── decorators/  # 装饰器
│   │   │   ├── filters/     # 异常过滤器
│   │   │   ├── guards/      # 守卫
│   │   │   ├── interceptors/# 拦截器
│   │   │   └── pipes/       # 管道
│   │   ├── config/          # 配置
│   │   └── database/        # 数据库
│   └── test/                # 测试
└── client/                   # 前端项目
    ├── src/
    │   ├── pages/           # 页面组件
    │   ├── components/      # 公共组件
    │   ├── layouts/         # 布局组件
    │   ├── api/            # API接口
    │   ├── store/          # 状态管理
    │   ├── router/         # 路由配置
    │   ├── hooks/          # 自定义Hooks
    │   ├── utils/          # 工具函数
    │   └── types/          # TypeScript类型
    └── public/             # 静态资源
```

---

## 数据库设计

### ER 关系图说明

```
用户 (User) ──────┐
    │             │
    │ M:N         │ M:1
    │             │
角色 (Role)   组织 (Organization)
    │             │
    │             │ 1:N
    │             │
    └─────────────┴──────> 权限控制
    
产品 (Product) ────┐
    │              │
    │ 1:N          │ 1:N
    │              │
库存记录           库存事务
(Inventory)      (InventoryTransaction)
    │
    │ 1:N
    │
采购订单明细 / 销售订单明细

供应商 (Supplier) ──> 1:N ──> 采购订单 (PurchaseOrder)
                                    │
                                    │ 1:N
                                    │
                            采购订单明细 (PurchaseOrderItem)

客户 (Customer) ──> 1:N ──> 销售订单 (SalesOrder)
                                │
                                │ 1:N
                                │
                        销售订单明细 (SalesOrderItem)

财务记录 (FinanceRecord) ──> 关联订单
```

### 核心表设计

#### 1. 用户表 (users)

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(50) NOT NULL,
    phone VARCHAR(20),
    is_active BOOLEAN DEFAULT true,
    avatar VARCHAR(255),
    organization_id UUID REFERENCES organizations(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_organization ON users(organization_id);
```

#### 2. 产品表 (products)

```sql
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    brand VARCHAR(100),
    price DECIMAL(12,2) NOT NULL,
    cost DECIMAL(12,2) NOT NULL,
    unit VARCHAR(20),
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_products_code ON products(code);
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_status ON products(status);
```

#### 3. 库存表 (inventory)

```sql
CREATE TABLE inventory (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    warehouse_location VARCHAR(100),
    quantity INTEGER NOT NULL DEFAULT 0,
    min_stock_level INTEGER DEFAULT 0,
    max_stock_level INTEGER,
    last_restock_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(product_id, warehouse_location)
);

CREATE INDEX idx_inventory_product ON inventory(product_id);
CREATE INDEX idx_inventory_quantity ON inventory(quantity);
```

#### 4. 供应商表 (suppliers)

```sql
CREATE TABLE suppliers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(200) NOT NULL,
    contact_person VARCHAR(100),
    phone VARCHAR(20),
    email VARCHAR(100),
    address TEXT,
    payment_terms VARCHAR(100),
    credit_limit DECIMAL(12,2),
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_suppliers_code ON suppliers(code);
CREATE INDEX idx_suppliers_status ON suppliers(status);
```

#### 5. 采购订单表 (purchase_orders)

```sql
CREATE TABLE purchase_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_number VARCHAR(50) UNIQUE NOT NULL,
    supplier_id UUID REFERENCES suppliers(id),
    order_date DATE NOT NULL,
    expected_date DATE,
    total_amount DECIMAL(12,2) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    notes TEXT,
    created_by UUID REFERENCES users(id),
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_po_number ON purchase_orders(order_number);
CREATE INDEX idx_po_supplier ON purchase_orders(supplier_id);
CREATE INDEX idx_po_status ON purchase_orders(status);
CREATE INDEX idx_po_date ON purchase_orders(order_date);
```

#### 6. 销售订单表 (sales_orders)

```sql
CREATE TABLE sales_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_number VARCHAR(50) UNIQUE NOT NULL,
    customer_name VARCHAR(200) NOT NULL,
    customer_phone VARCHAR(20),
    customer_email VARCHAR(100),
    customer_address TEXT,
    order_date DATE NOT NULL,
    delivery_date DATE,
    total_amount DECIMAL(12,2) NOT NULL,
    discount_amount DECIMAL(12,2) DEFAULT 0,
    tax_amount DECIMAL(12,2) DEFAULT 0,
    final_amount DECIMAL(12,2) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    payment_status VARCHAR(20) DEFAULT 'unpaid',
    notes TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_so_number ON sales_orders(order_number);
CREATE INDEX idx_so_customer ON sales_orders(customer_name);
CREATE INDEX idx_so_status ON sales_orders(status);
CREATE INDEX idx_so_date ON sales_orders(order_date);
```

---

## 环境准备

### 1. 安装必备软件

```bash
# 检查 Node.js 版本 (需要 18.x 或以上)
node -v

# 安装 pnpm
npm install -g pnpm

# 安装 Nest CLI
pnpm install -g @nestjs/cli

# 安装 Docker Desktop
# Windows/Mac: https://www.docker.com/products/docker-desktop
```

### 2. 创建项目根目录

```bash
mkdir smart-erp
cd smart-erp
```

### 3. 数据库服务配置

创建 `docker-compose.yml`:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    container_name: erp-postgres
    environment:
      POSTGRES_USER: erp_user
      POSTGRES_PASSWORD: erp_pass_2024
      POSTGRES_DB: erp_db
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./init-db.sql:/docker-entrypoint-initdb.d/init.sql
    networks:
      - erp-network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U erp_user"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    container_name: erp-redis
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    networks:
      - erp-network
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 3s
      retries: 5

volumes:
  postgres_data:
  redis_data:

networks:
  erp-network:
    driver: bridge
```

启动数据库:

```bash
docker-compose up -d

# 验证服务
docker ps
docker exec -it erp-postgres psql -U erp_user -d erp_db -c "SELECT version();"
docker exec -it erp-redis redis-cli ping
```

---

## 后端开发

### 1. 创建 Nest.js 项目

```bash
# 在 smart-erp 目录下
nest new server
cd server

# 安装所有依赖
pnpm install @nestjs/typeorm typeorm pg
pnpm install @nestjs/config
pnpm install @nestjs/jwt @nestjs/passport passport passport-jwt
pnpm install @nestjs/swagger @nestjs/mapped-types
pnpm install class-validator class-transformer
pnpm install bcrypt
pnpm install @nestjs/schedule
pnpm install redis ioredis @nestjs/cache-manager cache-manager
pnpm install @nestjs/throttler

# 开发依赖
pnpm install -D @types/passport-jwt @types/bcrypt @types/multer
```

### 2. 项目结构

```bash
cd src
mkdir -p config database common/{decorators,filters,guards,interceptors,pipes,utils}
mkdir -p modules/{auth,users,roles,organizations,products,inventory,suppliers,purchase,sales,finance}
```

### 3. 配置文件

**创建 `src/config/database.config.ts`:**

```typescript
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';

export const getDatabaseConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: configService.get('DB_HOST', 'localhost'),
  port: configService.get('DB_PORT', 5432),
  username: configService.get('DB_USERNAME', 'erp_user'),
  password: configService.get('DB_PASSWORD', 'erp_pass_2024'),
  database: configService.get('DB_DATABASE', 'erp_db'),
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  synchronize: configService.get('NODE_ENV') !== 'production',
  logging: configService.get('NODE_ENV') === 'development',
  autoLoadEntities: true,
});
```

**创建 `.env`:**

```env
# Application
NODE_ENV=development
PORT=3000
API_PREFIX=api/v1

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=erp_user
DB_PASSWORD=erp_pass_2024
DB_DATABASE=erp_db

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads
```

### 4. 主模块配置

**修改 `src/main.ts`:**

```typescript
import { NestFactory, Reflector } from '@nestjs/core';
import { ValidationPipe, ClassSerializerInterceptor } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 全局前缀
  app.setGlobalPrefix('api/v1');

  // CORS配置
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  });

  // 全局验证管道
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // 全局序列化拦截器 (排除敏感字段)
  app.useGlobalInterceptors(
    new ClassSerializerInterceptor(app.get(Reflector)),
  );

  // Swagger文档配置
  const config = new DocumentBuilder()
    .setTitle('SmartERP API')
    .setDescription('企业资源管理系统 API 文档')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`Application is running on: http://localhost:${port}`);
  console.log(`Swagger docs: http://localhost:${port}/api/docs`);
}
bootstrap();
```

**修改 `src/app.module.ts`:**

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { getDatabaseConfig } from './config/database.config';

// 业务模块
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { RolesModule } from './modules/roles/roles.module';
import { OrganizationsModule } from './modules/organizations/organizations.module';
import { ProductsModule } from './modules/products/products.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { SuppliersModule } from './modules/suppliers/suppliers.module';
import { PurchaseModule } from './modules/purchase/purchase.module';
import { SalesModule } from './modules/sales/sales.module';
import { FinanceModule } from './modules/finance/finance.module';

@Module({
  imports: [
    // 全局配置
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // 数据库配置
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: getDatabaseConfig,
    }),

    // 限流配置
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 1分钟
        limit: 100, // 100次请求
      },
    ]),

    // 业务模块
    AuthModule,
    UsersModule,
    RolesModule,
    OrganizationsModule,
    ProductsModule,
    InventoryModule,
    SuppliersModule,
    PurchaseModule,
    SalesModule,
    FinanceModule,
  ],
})
export class AppModule {}
```

---

## 业务模块实现

### 模块一: 库存管理 (Inventory Module)

#### 1. 库存实体

**创建 `src/modules/inventory/entities/inventory.entity.ts`:**

```typescript
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Product } from '../../products/entities/product.entity';
import { InventoryTransaction } from './inventory-transaction.entity';

@Entity('inventory')
export class Inventory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Product, { eager: true })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @Column({ name: 'product_id' })
  productId: string;

  @Column({ length: 100, default: '默认仓库' })
  warehouseLocation: string;

  @Column({ type: 'int', default: 0 })
  quantity: number;

  @Column({ type: 'int', default: 0 })
  minStockLevel: number;

  @Column({ type: 'int', nullable: true })
  maxStockLevel: number;

  @Column({ type: 'timestamp', nullable: true })
  lastRestockDate: Date;

  @OneToMany(() => InventoryTransaction, (transaction) => transaction.inventory)
  transactions: InventoryTransaction[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // 计算属性
  get isLowStock(): boolean {
    return this.quantity <= this.minStockLevel;
  }

  get stockStatus(): 'low' | 'normal' | 'high' {
    if (this.quantity <= this.minStockLevel) return 'low';
    if (this.maxStockLevel && this.quantity >= this.maxStockLevel) return 'high';
    return 'normal';
  }
}
```

**创建 `src/modules/inventory/entities/inventory-transaction.entity.ts`:**

```typescript
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Inventory } from './inventory.entity';
import { User } from '../../users/entities/user.entity';

export enum TransactionType {
  IN = 'in',           // 入库
  OUT = 'out',         // 出库
  ADJUST = 'adjust',   // 调整
  TRANSFER = 'transfer', // 调拨
}

@Entity('inventory_transactions')
export class InventoryTransaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Inventory, (inventory) => inventory.transactions)
  @JoinColumn({ name: 'inventory_id' })
  inventory: Inventory;

  @Column({ name: 'inventory_id' })
  inventoryId: string;

  @Column({ type: 'enum', enum: TransactionType })
  type: TransactionType;

  @Column({ type: 'int' })
  quantity: number; // 正数表示增加,负数表示减少

  @Column({ type: 'int' })
  beforeQuantity: number; // 变动前数量

  @Column({ type: 'int' })
  afterQuantity: number; // 变动后数量

  @Column({ type: 'text', nullable: true })
  reason: string;

  @Column({ length: 100, nullable: true })
  referenceType: string; // 关联类型: purchase_order, sales_order

  @Column({ name: 'reference_id', nullable: true })
  referenceId: string; // 关联ID

  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by' })
  createdBy: User;

  @Column({ name: 'created_by' })
  createdById: string;

  @CreateDateColumn()
  createdAt: Date;
}
```

#### 2. 库存 DTO

**创建 `src/modules/inventory/dto/create-inventory.dto.ts`:**

```typescript
import { IsUUID, IsString, IsInt, IsOptional, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateInventoryDto {
  @ApiProperty({ description: '产品ID' })
  @IsUUID()
  productId: string;

  @ApiProperty({ description: '仓库位置', default: '默认仓库' })
  @IsString()
  @IsOptional()
  warehouseLocation?: string;

  @ApiProperty({ description: '初始数量', default: 0 })
  @IsInt()
  @Min(0)
  @IsOptional()
  quantity?: number;

  @ApiProperty({ description: '最小库存', default: 0 })
  @IsInt()
  @Min(0)
  @IsOptional()
  minStockLevel?: number;

  @ApiProperty({ description: '最大库存', required: false })
  @IsInt()
  @Min(0)
  @IsOptional()
  maxStockLevel?: number;
}
```

**创建 `src/modules/inventory/dto/adjust-inventory.dto.ts`:**

```typescript
import { IsInt, IsString, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TransactionType } from '../entities/inventory-transaction.entity';

export class AdjustInventoryDto {
  @ApiProperty({ description: '调整类型', enum: TransactionType })
  @IsEnum(TransactionType)
  type: TransactionType;

  @ApiProperty({ description: '调整数量(正数增加,负数减少)' })
  @IsInt()
  quantity: number;

  @ApiProperty({ description: '调整原因' })
  @IsString()
  reason: string;

  @ApiProperty({ description: '关联类型', required: false })
  @IsString()
  @IsOptional()
  referenceType?: string;

  @ApiProperty({ description: '关联ID', required: false })
  @IsString()
  @IsOptional()
  referenceId?: string;
}
```

**创建 `src/modules/inventory/dto/query-inventory.dto.ts`:**

```typescript
import { IsOptional, IsString, IsEnum } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class QueryInventoryDto {
  @ApiPropertyOptional({ description: '产品名称/编码' })
  @IsString()
  @IsOptional()
  search?: string;

  @ApiPropertyOptional({ description: '仓库位置' })
  @IsString()
  @IsOptional()
  warehouse?: string;

  @ApiPropertyOptional({ description: '库存状态', enum: ['low', 'normal', 'high'] })
  @IsEnum(['low', 'normal', 'high'])
  @IsOptional()
  status?: 'low' | 'normal' | 'high';

  @ApiPropertyOptional({ description: '页码', default: 1 })
  @IsOptional()
  page?: number = 1;

  @ApiPropertyOptional({ description: '每页数量', default: 10 })
  @IsOptional()
  limit?: number = 10;
}
```

#### 3. 库存服务

**创建 `src/modules/inventory/inventory.service.ts`:**

```typescript
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Inventory } from './entities/inventory.entity';
import { InventoryTransaction, TransactionType } from './entities/inventory-transaction.entity';
import { CreateInventoryDto } from './dto/create-inventory.dto';
import { UpdateInventoryDto } from './dto/update-inventory.dto';
import { AdjustInventoryDto } from './dto/adjust-inventory.dto';
import { QueryInventoryDto } from './dto/query-inventory.dto';

@Injectable()
export class InventoryService {
  constructor(
    @InjectRepository(Inventory)
    private inventoryRepository: Repository<Inventory>,
    @InjectRepository(InventoryTransaction)
    private transactionRepository: Repository<InventoryTransaction>,
    private dataSource: DataSource,
  ) {}

  // 创建库存记录
  async create(createInventoryDto: CreateInventoryDto): Promise<Inventory> {
    const inventory = this.inventoryRepository.create(createInventoryDto);
    return this.inventoryRepository.save(inventory);
  }

  // 查询库存列表
  async findAll(query: QueryInventoryDto) {
    const { search, warehouse, status, page = 1, limit = 10 } = query;

    const queryBuilder = this.inventoryRepository
      .createQueryBuilder('inventory')
      .leftJoinAndSelect('inventory.product', 'product')
      .orderBy('inventory.createdAt', 'DESC');

    // 搜索条件
    if (search) {
      queryBuilder.andWhere(
        '(product.name LIKE :search OR product.code LIKE :search)',
        { search: `%${search}%` },
      );
    }

    // 仓库筛选
    if (warehouse) {
      queryBuilder.andWhere('inventory.warehouseLocation = :warehouse', { warehouse });
    }

    // 库存状态筛选
    if (status === 'low') {
      queryBuilder.andWhere('inventory.quantity <= inventory.minStockLevel');
    } else if (status === 'high') {
      queryBuilder.andWhere('inventory.quantity >= inventory.maxStockLevel');
    }

    // 分页
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    const [items, total] = await queryBuilder.getManyAndCount();

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // 获取单个库存
  async findOne(id: string): Promise<Inventory> {
    const inventory = await this.inventoryRepository.findOne({
      where: { id },
      relations: ['product', 'transactions'],
    });

    if (!inventory) {
      throw new NotFoundException('库存记录不存在');
    }

    return inventory;
  }

  // 更新库存信息
  async update(id: string, updateInventoryDto: UpdateInventoryDto): Promise<Inventory> {
    const inventory = await this.findOne(id);
    Object.assign(inventory, updateInventoryDto);
    return this.inventoryRepository.save(inventory);
  }

  // 调整库存 (事务处理)
  async adjustInventory(
    id: string,
    adjustDto: AdjustInventoryDto,
    userId: string,
  ): Promise<Inventory> {
    // 使用数据库事务确保数据一致性
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const inventory = await queryRunner.manager.findOne(Inventory, {
        where: { id },
        lock: { mode: 'pessimistic_write' }, // 悲观锁
      });

      if (!inventory) {
        throw new NotFoundException('库存记录不存在');
      }

      const beforeQuantity = inventory.quantity;
      const afterQuantity = beforeQuantity + adjustDto.quantity;

      // 验证库存不能为负
      if (afterQuantity < 0) {
        throw new BadRequestException('库存不足,无法执行此操作');
      }

      // 更新库存数量
      inventory.quantity = afterQuantity;
      if (adjustDto.type === TransactionType.IN) {
        inventory.lastRestockDate = new Date();
      }

      await queryRunner.manager.save(Inventory, inventory);

      // 记录库存事务
      const transaction = this.transactionRepository.create({
        inventoryId: id,
        type: adjustDto.type,
        quantity: adjustDto.quantity,
        beforeQuantity,
        afterQuantity,
        reason: adjustDto.reason,
        referenceType: adjustDto.referenceType,
        referenceId: adjustDto.referenceId,
        createdById: userId,
      });

      await queryRunner.manager.save(InventoryTransaction, transaction);

      await queryRunner.commitTransaction();

      return this.findOne(id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  // 批量调整库存 (用于订单处理)
  async batchAdjust(
    adjustments: Array<{
      productId: string;
      quantity: number;
      type: TransactionType;
      reason: string;
      referenceType?: string;
      referenceId?: string;
    }>,
    userId: string,
  ): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      for (const adj of adjustments) {
        const inventory = await queryRunner.manager.findOne(Inventory, {
          where: { productId: adj.productId },
          lock: { mode: 'pessimistic_write' },
        });

        if (!inventory) {
          throw new NotFoundException(`产品 ${adj.productId} 的库存记录不存在`);
        }

        const beforeQuantity = inventory.quantity;
        const afterQuantity = beforeQuantity + adj.quantity;

        if (afterQuantity < 0) {
          throw new BadRequestException(`产品 ${inventory.product?.name || adj.productId} 库存不足`);
        }

        inventory.quantity = afterQuantity;
        await queryRunner.manager.save(Inventory, inventory);

        const transaction = this.transactionRepository.create({
          inventoryId: inventory.id,
          type: adj.type,
          quantity: adj.quantity,
          beforeQuantity,
          afterQuantity,
          reason: adj.reason,
          referenceType: adj.referenceType,
          referenceId: adj.referenceId,
          createdById: userId,
        });

        await queryRunner.manager.save(InventoryTransaction, transaction);
      }

      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  // 获取库存事务记录
  async getTransactions(inventoryId: string, page: number = 1, limit: number = 20) {
    const [items, total] = await this.transactionRepository.findAndCount({
      where: { inventoryId },
      relations: ['createdBy'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // 获取低库存预警
  async getLowStockAlert() {
    return this.inventoryRepository
      .createQueryBuilder('inventory')
      .leftJoinAndSelect('inventory.product', 'product')
      .where('inventory.quantity <= inventory.minStockLevel')
      .andWhere('product.status = :status', { status: 'active' })
      .getMany();
  }

  // 删除库存记录
  async remove(id: string): Promise<void> {
    const inventory = await this.findOne(id);
    await this.inventoryRepository.remove(inventory);
  }
}
```

#### 4. 库存控制器

**创建 `src/modules/inventory/inventory.controller.ts`:**

```typescript
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { InventoryService } from './inventory.service';
import { CreateInventoryDto } from './dto/create-inventory.dto';
import { UpdateInventoryDto } from './dto/update-inventory.dto';
import { AdjustInventoryDto } from './dto/adjust-inventory.dto';
import { QueryInventoryDto } from './dto/query-inventory.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('库存管理')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Post()
  @Roles('admin', 'warehouse_manager')
  @ApiOperation({ summary: '创建库存记录' })
  create(@Body() createInventoryDto: CreateInventoryDto) {
    return this.inventoryService.create(createInventoryDto);
  }

  @Get()
  @ApiOperation({ summary: '获取库存列表' })
  findAll(@Query() query: QueryInventoryDto) {
    return this.inventoryService.findAll(query);
  }

  @Get('low-stock')
  @ApiOperation({ summary: '获取低库存预警' })
  getLowStockAlert() {
    return this.inventoryService.getLowStockAlert();
  }

  @Get(':id')
  @ApiOperation({ summary: '获取单个库存详情' })
  findOne(@Param('id') id: string) {
    return this.inventoryService.findOne(id);
  }

  @Get(':id/transactions')
  @ApiOperation({ summary: '获取库存事务记录' })
  getTransactions(
    @Param('id') id: string,
    @Query('page') page: number,
    @Query('limit') limit: number,
  ) {
    return this.inventoryService.getTransactions(id, page, limit);
  }

  @Patch(':id')
  @Roles('admin', 'warehouse_manager')
  @ApiOperation({ summary: '更新库存信息' })
  update(@Param('id') id: string, @Body() updateInventoryDto: UpdateInventoryDto) {
    return this.inventoryService.update(id, updateInventoryDto);
  }

  @Patch(':id/adjust')
  @Roles('admin', 'warehouse_manager')
  @ApiOperation({ summary: '调整库存数量' })
  adjustInventory(
    @Param('id') id: string,
    @Body() adjustDto: AdjustInventoryDto,
    @Request() req,
  ) {
    return this.inventoryService.adjustInventory(id, adjustDto, req.user.id);
  }

  @Delete(':id')
  @Roles('admin')
  @ApiOperation({ summary: '删除库存记录' })
  remove(@Param('id') id: string) {
    return this.inventoryService.remove(id);
  }
}
```

#### 5. 库存模块

**创建 `src/modules/inventory/inventory.module.ts`:**

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InventoryController } from './inventory.controller';
import { InventoryService } from './inventory.service';
import { Inventory } from './entities/inventory.entity';
import { InventoryTransaction } from './entities/inventory-transaction.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Inventory, InventoryTransaction])],
  controllers: [InventoryController],
  providers: [InventoryService],
  exports: [InventoryService], // 导出供其他模块使用
})
export class InventoryModule {}
```

---

### 模块二: 供应商管理 (Supplier Module)

#### 1. 供应商实体

**创建 `src/modules/suppliers/entities/supplier.entity.ts`:**

```typescript
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';

export enum SupplierStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
}

@Entity('suppliers')
export class Supplier {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 50 })
  code: string;

  @Column({ length: 200 })
  name: string;

  @Column({ length: 100, nullable: true })
  contactPerson: string;

  @Column({ length: 20, nullable: true })
  phone: string;

  @Column({ length: 100, nullable: true })
  email: string;

  @Column({ type: 'text', nullable: true })
  address: string;

  @Column({ length: 100, nullable: true })
  paymentTerms: string; // 付款条款: 如 "Net 30", "预付50%"

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  creditLimit: number; // 信用额度

  @Column({
    type: 'enum',
    enum: SupplierStatus,
    default: SupplierStatus.ACTIVE,
  })
  status: SupplierStatus;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

#### 2. 供应商 DTO

**创建 `src/modules/suppliers/dto/create-supplier.dto.ts`:**

```typescript
import {
  IsString,
  IsEmail,
  IsOptional,
  IsEnum,
  IsNumber,
  Min,
  Length,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { SupplierStatus } from '../entities/supplier.entity';

export class CreateSupplierDto {
  @ApiProperty({ description: '供应商编码', example: 'SUP001' })
  @IsString()
  @Length(1, 50)
  code: string;

  @ApiProperty({ description: '供应商名称' })
  @IsString()
  @Length(1, 200)
  name: string;

  @ApiProperty({ description: '联系人', required: false })
  @IsString()
  @IsOptional()
  contactPerson?: string;

  @ApiProperty({ description: '联系电话', required: false })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ description: '邮箱', required: false })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ description: '地址', required: false })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({ description: '付款条款', required: false })
  @IsString()
  @IsOptional()
  paymentTerms?: string;

  @ApiProperty({ description: '信用额度', required: false })
  @IsNumber()
  @Min(0)
  @IsOptional()
  creditLimit?: number;

  @ApiProperty({ description: '状态', enum: SupplierStatus, required: false })
  @IsEnum(SupplierStatus)
  @IsOptional()
  status?: SupplierStatus;

  @ApiProperty({ description: '备注', required: false })
  @IsString()
  @IsOptional()
  notes?: string;
}
```

#### 3. 供应商服务

**创建 `src/modules/suppliers/suppliers.service.ts`:**

```typescript
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Supplier } from './entities/supplier.entity';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { QuerySupplierDto } from './dto/query-supplier.dto';

@Injectable()
export class SuppliersService {
  constructor(
    @InjectRepository(Supplier)
    private supplierRepository: Repository<Supplier>,
  ) {}

  async create(createSupplierDto: CreateSupplierDto): Promise<Supplier> {
    // 检查编码是否已存在
    const existing = await this.supplierRepository.findOne({
      where: { code: createSupplierDto.code },
    });

    if (existing) {
      throw new ConflictException('供应商编码已存在');
    }

    const supplier = this.supplierRepository.create(createSupplierDto);
    return this.supplierRepository.save(supplier);
  }

  async findAll(query: QuerySupplierDto) {
    const { search, status, page = 1, limit = 10 } = query;

    const where: any = {};

    if (search) {
      where.name = Like(`%${search}%`);
    }

    if (status) {
      where.status = status;
    }

    const [items, total] = await this.supplierRepository.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<Supplier> {
    const supplier = await this.supplierRepository.findOne({
      where: { id },
    });

    if (!supplier) {
      throw new NotFoundException('供应商不存在');
    }

    return supplier;
  }

  async update(
    id: string,
    updateSupplierDto: UpdateSupplierDto,
  ): Promise<Supplier> {
    const supplier = await this.findOne(id);

    // 如果更新编码,检查是否重复
    if (updateSupplierDto.code && updateSupplierDto.code !== supplier.code) {
      const existing = await this.supplierRepository.findOne({
        where: { code: updateSupplierDto.code },
      });
      if (existing) {
        throw new ConflictException('供应商编码已存在');
      }
    }

    Object.assign(supplier, updateSupplierDto);
    return this.supplierRepository.save(supplier);
  }

  async remove(id: string): Promise<void> {
    const supplier = await this.findOne(id);
    await this.supplierRepository.remove(supplier);
  }

  // 获取活跃供应商列表(用于下拉选择)
  async getActiveSuppliers(): Promise<Supplier[]> {
    return this.supplierRepository.find({
      where: { status: 'active' },
      order: { name: 'ASC' },
    });
  }
}
```

#### 4. 供应商控制器

**创建 `src/modules/suppliers/suppliers.controller.ts`:**

```typescript
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SuppliersService } from './suppliers.service';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { QuerySupplierDto } from './dto/query-supplier.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('供应商管理')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('suppliers')
export class SuppliersController {
  constructor(private readonly suppliersService: SuppliersService) {}

  @Post()
  @Roles('admin', 'purchase_manager')
  @ApiOperation({ summary: '创建供应商' })
  create(@Body() createSupplierDto: CreateSupplierDto) {
    return this.suppliersService.create(createSupplierDto);
  }

  @Get()
  @ApiOperation({ summary: '获取供应商列表' })
  findAll(@Query() query: QuerySupplierDto) {
    return this.suppliersService.findAll(query);
  }

  @Get('active')
  @ApiOperation({ summary: '获取活跃供应商列表(下拉选择)' })
  getActiveSuppliers() {
    return this.suppliersService.getActiveSuppliers();
  }

  @Get(':id')
  @ApiOperation({ summary: '获取供应商详情' })
  findOne(@Param('id') id: string) {
    return this.suppliersService.findOne(id);
  }

  @Patch(':id')
  @Roles('admin', 'purchase_manager')
  @ApiOperation({ summary: '更新供应商信息' })
  update(
    @Param('id') id: string,
    @Body() updateSupplierDto: UpdateSupplierDto,
  ) {
    return this.suppliersService.update(id, updateSupplierDto);
  }

  @Delete(':id')
  @Roles('admin')
  @ApiOperation({ summary: '删除供应商' })
  remove(@Param('id') id: string) {
    return this.suppliersService.remove(id);
  }
}
```

#### 5. 供应商模块

**创建 `src/modules/suppliers/suppliers.module.ts`:**

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SuppliersController } from './suppliers.controller';
import { SuppliersService } from './suppliers.service';
import { Supplier } from './entities/supplier.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Supplier])],
  controllers: [SuppliersController],
  providers: [SuppliersService],
  exports: [SuppliersService],
})
export class SuppliersModule {}
```

---

### 模块三: 采购管理 (Purchase Module)

#### 1. 采购订单实体

**创建 `src/modules/purchase/entities/purchase-order.entity.ts`:**

```typescript
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Supplier } from '../../suppliers/entities/supplier.entity';
import { User } from '../../users/entities/user.entity';
import { PurchaseOrderItem } from './purchase-order-item.entity';

export enum PurchaseOrderStatus {
  DRAFT = 'draft',         // 草稿
  PENDING = 'pending',     // 待审批
  APPROVED = 'approved',   // 已审批
  ORDERED = 'ordered',     // 已下单
  RECEIVED = 'received',   // 已收货
  COMPLETED = 'completed', // 已完成
  CANCELLED = 'cancelled', // 已取消
}

@Entity('purchase_orders')
export class PurchaseOrder {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 50 })
  orderNumber: string;

  @ManyToOne(() => Supplier, { eager: true })
  @JoinColumn({ name: 'supplier_id' })
  supplier: Supplier;

  @Column({ name: 'supplier_id' })
  supplierId: string;

  @Column({ type: 'date' })
  orderDate: Date;

  @Column({ type: 'date', nullable: true })
  expectedDate: Date;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  totalAmount: number;

  @Column({
    type: 'enum',
    enum: PurchaseOrderStatus,
    default: PurchaseOrderStatus.DRAFT,
  })
  status: PurchaseOrderStatus;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by' })
  createdBy: User;

  @Column({ name: 'created_by' })
  createdById: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'approved_by' })
  approvedBy: User;

  @Column({ name: 'approved_by', nullable: true })
  approvedById: string;

  @Column({ type: 'timestamp', nullable: true })
  approvedAt: Date;

  @OneToMany(() => PurchaseOrderItem, (item) => item.purchaseOrder, {
    cascade: true,
    eager: true,
  })
  items: PurchaseOrderItem[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

**创建 `src/modules/purchase/entities/purchase-order-item.entity.ts`:**

```typescript
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { PurchaseOrder } from './purchase-order.entity';
import { Product } from '../../products/entities/product.entity';

@Entity('purchase_order_items')
export class PurchaseOrderItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => PurchaseOrder, (order) => order.items, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'purchase_order_id' })
  purchaseOrder: PurchaseOrder;

  @Column({ name: 'purchase_order_id' })
  purchaseOrderId: string;

  @ManyToOne(() => Product, { eager: true })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @Column({ name: 'product_id' })
  productId: string;

  @Column({ type: 'int' })
  quantity: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  unitPrice: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  totalPrice: number; // quantity * unitPrice

  @Column({ type: 'int', default: 0 })
  receivedQuantity: number; // 已收货数量
}
```

#### 2. 采购订单 DTO

**创建 `src/modules/purchase/dto/create-purchase-order.dto.ts`:**

```typescript
import {
  IsUUID,
  IsDate,
  IsString,
  IsOptional,
  IsArray,
  ValidateNested,
  IsInt,
  IsNumber,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

class PurchaseOrderItemDto {
  @ApiProperty({ description: '产品ID' })
  @IsUUID()
  productId: string;

  @ApiProperty({ description: '数量' })
  @IsInt()
  @Min(1)
  quantity: number;

  @ApiProperty({ description: '单价' })
  @IsNumber()
  @Min(0)
  unitPrice: number;
}

export class CreatePurchaseOrderDto {
  @ApiProperty({ description: '供应商ID' })
  @IsUUID()
  supplierId: string;

  @ApiProperty({ description: '订单日期' })
  @IsDate()
  @Type(() => Date)
  orderDate: Date;

  @ApiProperty({ description: '预计到货日期', required: false })
  @IsDate()
  @Type(() => Date)
  @IsOptional()
  expectedDate?: Date;

  @ApiProperty({ description: '备注', required: false })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiProperty({ description: '订单明细', type: [PurchaseOrderItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PurchaseOrderItemDto)
  items: PurchaseOrderItemDto[];
}
```

#### 3. 采购订单服务

**创建 `src/modules/purchase/purchase.service.ts`:**

```typescript
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, Between } from 'typeorm';
import { PurchaseOrder, PurchaseOrderStatus } from './entities/purchase-order.entity';
import { PurchaseOrderItem } from './entities/purchase-order-item.entity';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto';
import { InventoryService } from '../inventory/inventory.service';
import { TransactionType } from '../inventory/entities/inventory-transaction.entity';

@Injectable()
export class PurchaseService {
  constructor(
    @InjectRepository(PurchaseOrder)
    private purchaseOrderRepository: Repository<PurchaseOrder>,
    @InjectRepository(PurchaseOrderItem)
    private purchaseOrderItemRepository: Repository<PurchaseOrderItem>,
    private inventoryService: InventoryService,
    private dataSource: DataSource,
  ) {}

  // 生成订单编号
  private async generateOrderNumber(): Promise<string> {
    const date = new Date();
    const prefix = `PO${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`;
    
    const lastOrder = await this.purchaseOrderRepository
      .createQueryBuilder('po')
      .where('po.orderNumber LIKE :prefix', { prefix: `${prefix}%` })
      .orderBy('po.orderNumber', 'DESC')
      .getOne();

    if (!lastOrder) {
      return `${prefix}0001`;
    }

    const lastNumber = parseInt(lastOrder.orderNumber.slice(-4));
    return `${prefix}${String(lastNumber + 1).padStart(4, '0')}`;
  }

  // 创建采购订单
  async create(
    createDto: CreatePurchaseOrderDto,
    userId: string,
  ): Promise<PurchaseOrder> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 生成订单编号
      const orderNumber = await this.generateOrderNumber();

      // 计算总金额
      const totalAmount = createDto.items.reduce(
        (sum, item) => sum + item.quantity * item.unitPrice,
        0,
      );

      // 创建订单
      const order = this.purchaseOrderRepository.create({
        orderNumber,
        supplierId: createDto.supplierId,
        orderDate: createDto.orderDate,
        expectedDate: createDto.expectedDate,
        totalAmount,
        notes: createDto.notes,
        createdById: userId,
        status: PurchaseOrderStatus.DRAFT,
      });

      const savedOrder = await queryRunner.manager.save(PurchaseOrder, order);

      // 创建订单明细
      const items = createDto.items.map((item) => {
        return this.purchaseOrderItemRepository.create({
          purchaseOrderId: savedOrder.id,
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.quantity * item.unitPrice,
        });
      });

      await queryRunner.manager.save(PurchaseOrderItem, items);

      await queryRunner.commitTransaction();

      return this.findOne(savedOrder.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  // 审批采购订单
  async approve(id: string, userId: string): Promise<PurchaseOrder> {
    const order = await this.findOne(id);

    if (order.status !== PurchaseOrderStatus.PENDING) {
      throw new BadRequestException('只有待审批的订单才能审批');
    }

    order.status = PurchaseOrderStatus.APPROVED;
    order.approvedById = userId;
    order.approvedAt = new Date();

    return this.purchaseOrderRepository.save(order);
  }

  // 确认收货
  async receiveGoods(
    id: string,
    itemId: string,
    receivedQuantity: number,
    userId: string,
  ): Promise<PurchaseOrder> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const order = await queryRunner.manager.findOne(PurchaseOrder, {
        where: { id },
        relations: ['items'],
      });

      if (!order) {
        throw new NotFoundException('采购订单不存在');
      }

      const item = order.items.find((i) => i.id === itemId);
      if (!item) {
        throw new NotFoundException('订单明细不存在');
      }

      // 更新已收货数量
      item.receivedQuantity += receivedQuantity;
      if (item.receivedQuantity > item.quantity) {
        throw new BadRequestException('收货数量超过订单数量');
      }

      await queryRunner.manager.save(PurchaseOrderItem, item);

      // 更新库存
      await this.inventoryService.batchAdjust(
        [
          {
            productId: item.productId,
            quantity: receivedQuantity,
            type: TransactionType.IN,
            reason: `采购入库 - ${order.orderNumber}`,
            referenceType: 'purchase_order',
            referenceId: order.id,
          },
        ],
        userId,
      );

      // 检查是否所有明细都已完全收货
      const allReceived = order.items.every(
        (i) => i.receivedQuantity >= i.quantity,
      );

      if (allReceived) {
        order.status = PurchaseOrderStatus.COMPLETED;
        await queryRunner.manager.save(PurchaseOrder, order);
      } else if (order.items.some((i) => i.receivedQuantity > 0)) {
        order.status = PurchaseOrderStatus.RECEIVED;
        await queryRunner.manager.save(PurchaseOrder, order);
      }

      await queryRunner.commitTransaction();

      return this.findOne(id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  // 查询采购订单列表
  async findAll(query: any) {
    const { search, status, supplierId, startDate, endDate, page = 1, limit = 10 } = query;

    const queryBuilder = this.purchaseOrderRepository
      .createQueryBuilder('po')
      .leftJoinAndSelect('po.supplier', 'supplier')
      .leftJoinAndSelect('po.createdBy', 'createdBy')
      .orderBy('po.createdAt', 'DESC');

    if (search) {
      queryBuilder.andWhere('po.orderNumber LIKE :search', {
        search: `%${search}%`,
      });
    }

    if (status) {
      queryBuilder.andWhere('po.status = :status', { status });
    }

    if (supplierId) {
      queryBuilder.andWhere('po.supplierId = :supplierId', { supplierId });
    }

    if (startDate && endDate) {
      queryBuilder.andWhere('po.orderDate BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      });
    }

    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    const [items, total] = await queryBuilder.getManyAndCount();

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // 获取单个采购订单
  async findOne(id: string): Promise<PurchaseOrder> {
    const order = await this.purchaseOrderRepository.findOne({
      where: { id },
      relations: ['supplier', 'items', 'items.product', 'createdBy', 'approvedBy'],
    });

    if (!order) {
      throw new NotFoundException('采购订单不存在');
    }

    return order;
  }

  // 取消采购订单
  async cancel(id: string): Promise<PurchaseOrder> {
    const order = await this.findOne(id);

    if (
      order.status === PurchaseOrderStatus.COMPLETED ||
      order.status === PurchaseOrderStatus.CANCELLED
    ) {
      throw new BadRequestException('该订单状态不允许取消');
    }

    order.status = PurchaseOrderStatus.CANCELLED;
    return this.purchaseOrderRepository.save(order);
  }
}
```

---

### 模块四: 销售订单管理 (Sales Module)

#### 1. 销售订单实体

**创建 `src/modules/sales/entities/sales-order.entity.ts`:**

```typescript
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { SalesOrderItem } from './sales-order-item.entity';

export enum SalesOrderStatus {
  DRAFT = 'draft',         // 草稿
  PENDING = 'pending',     // 待确认
  CONFIRMED = 'confirmed', // 已确认
  SHIPPED = 'shipped',     // 已发货
  COMPLETED = 'completed', // 已完成
  CANCELLED = 'cancelled', // 已取消
}

export enum PaymentStatus {
  UNPAID = 'unpaid',       // 未付款
  PARTIAL = 'partial',     // 部分付款
  PAID = 'paid',           // 已付款
  REFUNDED = 'refunded',   // 已退款
}

@Entity('sales_orders')
export class SalesOrder {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 50 })
  orderNumber: string;

  @Column({ length: 200 })
  customerName: string;

  @Column({ length: 20, nullable: true })
  customerPhone: string;

  @Column({ length: 100, nullable: true })
  customerEmail: string;

  @Column({ type: 'text', nullable: true })
  customerAddress: string;

  @Column({ type: 'date' })
  orderDate: Date;

  @Column({ type: 'date', nullable: true })
  deliveryDate: Date;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  totalAmount: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  discountAmount: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  taxAmount: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  finalAmount: number; // totalAmount - discountAmount + taxAmount

  @Column({
    type: 'enum',
    enum: SalesOrderStatus,
    default: SalesOrderStatus.DRAFT,
  })
  status: SalesOrderStatus;

  @Column({
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.UNPAID,
  })
  paymentStatus: PaymentStatus;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by' })
  createdBy: User;

  @Column({ name: 'created_by' })
  createdById: string;

  @OneToMany(() => SalesOrderItem, (item) => item.salesOrder, {
    cascade: true,
    eager: true,
  })
  items: SalesOrderItem[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

**创建 `src/modules/sales/entities/sales-order-item.entity.ts`:**

```typescript
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { SalesOrder } from './sales-order.entity';
import { Product } from '../../products/entities/product.entity';

@Entity('sales_order_items')
export class SalesOrderItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => SalesOrder, (order) => order.items, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'sales_order_id' })
  salesOrder: SalesOrder;

  @Column({ name: 'sales_order_id' })
  salesOrderId: string;

  @ManyToOne(() => Product, { eager: true })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @Column({ name: 'product_id' })
  productId: string;

  @Column({ type: 'int' })
  quantity: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  unitPrice: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  totalPrice: number;

  @Column({ type: 'int', default: 0 })
  shippedQuantity: number; // 已发货数量
}
```

#### 2. 销售订单服务 (核心业务逻辑)

**创建 `src/modules/sales/sales.service.ts`:**

```typescript
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { SalesOrder, SalesOrderStatus } from './entities/sales-order.entity';
import { SalesOrderItem } from './entities/sales-order-item.entity';
import { CreateSalesOrderDto } from './dto/create-sales-order.dto';
import { InventoryService } from '../inventory/inventory.service';
import { TransactionType } from '../inventory/entities/inventory-transaction.entity';

@Injectable()
export class SalesService {
  constructor(
    @InjectRepository(SalesOrder)
    private salesOrderRepository: Repository<SalesOrder>,
    @InjectRepository(SalesOrderItem)
    private salesOrderItemRepository: Repository<SalesOrderItem>,
    private inventoryService: InventoryService,
    private dataSource: DataSource,
  ) {}

  // 生成订单编号
  private async generateOrderNumber(): Promise<string> {
    const date = new Date();
    const prefix = `SO${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`;
    
    const lastOrder = await this.salesOrderRepository
      .createQueryBuilder('so')
      .where('so.orderNumber LIKE :prefix', { prefix: `${prefix}%` })
      .orderBy('so.orderNumber', 'DESC')
      .getOne();

    if (!lastOrder) {
      return `${prefix}0001`;
    }

    const lastNumber = parseInt(lastOrder.orderNumber.slice(-4));
    return `${prefix}${String(lastNumber + 1).padStart(4, '0')}`;
  }

  // 创建销售订单
  async create(
    createDto: CreateSalesOrderDto,
    userId: string,
  ): Promise<SalesOrder> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const orderNumber = await this.generateOrderNumber();

      // 计算金额
      const totalAmount = createDto.items.reduce(
        (sum, item) => sum + item.quantity * item.unitPrice,
        0,
      );
      const discountAmount = createDto.discountAmount || 0;
      const taxAmount = createDto.taxAmount || 0;
      const finalAmount = totalAmount - discountAmount + taxAmount;

      // 创建订单
      const order = this.salesOrderRepository.create({
        orderNumber,
        customerName: createDto.customerName,
        customerPhone: createDto.customerPhone,
        customerEmail: createDto.customerEmail,
        customerAddress: createDto.customerAddress,
        orderDate: createDto.orderDate,
        deliveryDate: createDto.deliveryDate,
        totalAmount,
        discountAmount,
        taxAmount,
        finalAmount,
        notes: createDto.notes,
        createdById: userId,
        status: SalesOrderStatus.DRAFT,
      });

      const savedOrder = await queryRunner.manager.save(SalesOrder, order);

      // 创建订单明细
      const items = createDto.items.map((item) => {
        return this.salesOrderItemRepository.create({
          salesOrderId: savedOrder.id,
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.quantity * item.unitPrice,
        });
      });

      await queryRunner.manager.save(SalesOrderItem, items);

      await queryRunner.commitTransaction();

      return this.findOne(savedOrder.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  // 确认订单并扣减库存
  async confirm(id: string): Promise<SalesOrder> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const order = await queryRunner.manager.findOne(SalesOrder, {
        where: { id },
        relations: ['items'],
      });

      if (!order) {
        throw new NotFoundException('销售订单不存在');
      }

      if (order.status !== SalesOrderStatus.PENDING) {
        throw new BadRequestException('只有待确认的订单才能确认');
      }

      // 检查并扣减库存
      const adjustments = order.items.map((item) => ({
        productId: item.productId,
        quantity: -item.quantity, // 负数表示扣减
        type: TransactionType.OUT,
        reason: `销售出库 - ${order.orderNumber}`,
        referenceType: 'sales_order',
        referenceId: order.id,
      }));

      await this.inventoryService.batchAdjust(adjustments, order.createdById);

      // 更新订单状态
      order.status = SalesOrderStatus.CONFIRMED;
      await queryRunner.manager.save(SalesOrder, order);

      await queryRunner.commitTransaction();

      return this.findOne(id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  // 发货
  async ship(id: string, itemId: string, shippedQuantity: number): Promise<SalesOrder> {
    const order = await this.findOne(id);

    if (order.status !== SalesOrderStatus.CONFIRMED) {
      throw new BadRequestException('只有已确认的订单才能发货');
    }

    const item = order.items.find((i) => i.id === itemId);
    if (!item) {
      throw new NotFoundException('订单明细不存在');
    }

    item.shippedQuantity += shippedQuantity;
    if (item.shippedQuantity > item.quantity) {
      throw new BadRequestException('发货数量超过订单数量');
    }

    await this.salesOrderItemRepository.save(item);

    // 检查是否全部发货
    const allShipped = order.items.every(
      (i) => i.shippedQuantity >= i.quantity,
    );

    if (allShipped) {
      order.status = SalesOrderStatus.COMPLETED;
    } else if (order.items.some((i) => i.shippedQuantity > 0)) {
      order.status = SalesOrderStatus.SHIPPED;
    }

    await this.salesOrderRepository.save(order);

    return this.findOne(id);
  }

  // 查询销售订单列表
  async findAll(query: any) {
    const { search, status, startDate, endDate, page = 1, limit = 10 } = query;

    const queryBuilder = this.salesOrderRepository
      .createQueryBuilder('so')
      .leftJoinAndSelect('so.createdBy', 'createdBy')
      .orderBy('so.createdAt', 'DESC');

    if (search) {
      queryBuilder.andWhere(
        '(so.orderNumber LIKE :search OR so.customerName LIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (status) {
      queryBuilder.andWhere('so.status = :status', { status });
    }

    if (startDate && endDate) {
      queryBuilder.andWhere('so.orderDate BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      });
    }

    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    const [items, total] = await queryBuilder.getManyAndCount();

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // 获取单个销售订单
  async findOne(id: string): Promise<SalesOrder> {
    const order = await this.salesOrderRepository.findOne({
      where: { id },
      relations: ['items', 'items.product', 'createdBy'],
    });

    if (!order) {
      throw new NotFoundException('销售订单不存在');
    }

    return order;
  }

  // 取消销售订单(需恢复库存)
  async cancel(id: string, userId: string): Promise<SalesOrder> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const order = await queryRunner.manager.findOne(SalesOrder, {
        where: { id },
        relations: ['items'],
      });

      if (!order) {
        throw new NotFoundException('销售订单不存在');
      }

      if (
        order.status === SalesOrderStatus.COMPLETED ||
        order.status === SalesOrderStatus.CANCELLED
      ) {
        throw new BadRequestException('该订单状态不允许取消');
      }

      // 如果订单已确认,需要恢复库存
      if (order.status === SalesOrderStatus.CONFIRMED || order.status === SalesOrderStatus.SHIPPED) {
        const adjustments = order.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity - item.shippedQuantity, // 恢复未发货的数量
          type: TransactionType.IN,
          reason: `订单取消恢复库存 - ${order.orderNumber}`,
          referenceType: 'sales_order',
          referenceId: order.id,
        }));

        await this.inventoryService.batchAdjust(adjustments, userId);
      }

      order.status = SalesOrderStatus.CANCELLED;
      await queryRunner.manager.save(SalesOrder, order);

      await queryRunner.commitTransaction();

      return this.findOne(id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
```

---

### 模块五: 财务报表 (Finance Module)

#### 1. 财务记录实体

**创建 `src/modules/finance/entities/finance-record.entity.ts`:**

```typescript
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

export enum RecordType {
  INCOME = 'income',     // 收入
  EXPENSE = 'expense',   // 支出
}

export enum RecordCategory {
  SALES = 'sales',           // 销售收入
  PURCHASE = 'purchase',     // 采购支出
  SALARY = 'salary',         // 工资支出
  RENT = 'rent',             // 租金支出
  UTILITIES = 'utilities',   // 水电费
  OTHER = 'other',           // 其他
}

@Entity('finance_records')
export class FinanceRecord {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: RecordType })
  type: RecordType;

  @Column({ type: 'enum', enum: RecordCategory })
  category: RecordCategory;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount: number;

  @Column({ type: 'date' })
  recordDate: Date;

  @Column({ length: 200 })
  description: string;

  @Column({ length: 100, nullable: true })
  referenceType: string; // 关联类型: sales_order, purchase_order

  @Column({ nullable: true })
  referenceId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by' })
  createdBy: User;

  @Column({ name: 'created_by' })
  createdById: string;

  @CreateDateColumn()
  createdAt: Date;
}
```

#### 2. 财务报表服务

**创建 `src/modules/finance/finance.service.ts`:**

```typescript
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { FinanceRecord, RecordType } from './entities/finance-record.entity';
import { SalesOrder } from '../sales/entities/sales-order.entity';
import { PurchaseOrder } from '../purchase/entities/purchase-order.entity';

@Injectable()
export class FinanceService {
  constructor(
    @InjectRepository(FinanceRecord)
    private financeRecordRepository: Repository<FinanceRecord>,
    @InjectRepository(SalesOrder)
    private salesOrderRepository: Repository<SalesOrder>,
    @InjectRepository(PurchaseOrder)
    private purchaseOrderRepository: Repository<PurchaseOrder>,
  ) {}

  // 创建财务记录
  async createRecord(data: any, userId: string): Promise<FinanceRecord> {
    const record = this.financeRecordRepository.create({
      ...data,
      createdById: userId,
    });
    return this.financeRecordRepository.save(record);
  }

  // 获取财务概览
  async getOverview(startDate: Date, endDate: Date) {
    const records = await this.financeRecordRepository.find({
      where: {
        recordDate: Between(startDate, endDate),
      },
    });

    const totalIncome = records
      .filter((r) => r.type === RecordType.INCOME)
      .reduce((sum, r) => sum + Number(r.amount), 0);

    const totalExpense = records
      .filter((r) => r.type === RecordType.EXPENSE)
      .reduce((sum, r) => sum + Number(r.amount), 0);

    const netProfit = totalIncome - totalExpense;

    return {
      totalIncome,
      totalExpense,
      netProfit,
      profitMargin: totalIncome > 0 ? (netProfit / totalIncome) * 100 : 0,
    };
  }

  // 获取收入支出趋势
  async getTrend(year: number) {
    const records = await this.financeRecordRepository
      .createQueryBuilder('fr')
      .select([
        "TO_CHAR(fr.recordDate, 'YYYY-MM') as month",
        'fr.type',
        'SUM(fr.amount) as total',
      ])
      .where('EXTRACT(YEAR FROM fr.recordDate) = :year', { year })
      .groupBy("TO_CHAR(fr.recordDate, 'YYYY-MM'), fr.type")
      .orderBy("TO_CHAR(fr.recordDate, 'YYYY-MM')")
      .getRawMany();

    // 格式化数据
    const monthlyData = {};
    records.forEach((record) => {
      const month = record.month;
      if (!monthlyData[month]) {
        monthlyData[month] = { month, income: 0, expense: 0 };
      }
      if (record.type === RecordType.INCOME) {
        monthlyData[month].income = Number(record.total);
      } else {
        monthlyData[month].expense = Number(record.total);
      }
    });

    return Object.values(monthlyData);
  }

  // 获取销售统计
  async getSalesStats(startDate: Date, endDate: Date) {
    const orders = await this.salesOrderRepository
      .createQueryBuilder('so')
      .where('so.orderDate BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      })
      .andWhere("so.status NOT IN ('draft', 'cancelled')")
      .getMany();

    const totalOrders = orders.length;
    const totalAmount = orders.reduce((sum, o) => sum + Number(o.finalAmount), 0);
    const averageOrderValue = totalOrders > 0 ? totalAmount / totalOrders : 0;

    return {
      totalOrders,
      totalAmount,
      averageOrderValue,
    };
  }

  // 获取采购统计
  async getPurchaseStats(startDate: Date, endDate: Date) {
    const orders = await this.purchaseOrderRepository
      .createQueryBuilder('po')
      .where('po.orderDate BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      })
      .andWhere("po.status NOT IN ('draft', 'cancelled')")
      .getMany();

    const totalOrders = orders.length;
    const totalAmount = orders.reduce((sum, o) => sum + Number(o.totalAmount), 0);

    return {
      totalOrders,
      totalAmount,
    };
  }

  // 综合数据大屏
  async getDashboardData(year: number, month?: number) {
    const startDate = month
      ? new Date(year, month - 1, 1)
      : new Date(year, 0, 1);
    const endDate = month
      ? new Date(year, month, 0)
      : new Date(year, 11, 31);

    const [overview, salesStats, purchaseStats, trend] = await Promise.all([
      this.getOverview(startDate, endDate),
      this.getSalesStats(startDate, endDate),
      this.getPurchaseStats(startDate, endDate),
      this.getTrend(year),
    ]);

    return {
      overview,
      salesStats,
      purchaseStats,
      trend,
    };
  }
}
```

---


## 前端开发

### 1. 创建 React 项目

```bash
# 在 smart-erp 目录下
pnpm create vite client --template react-ts
cd client

# 安装依赖
pnpm install react-router-dom
pnpm install zustand
pnpm install @tanstack/react-query
pnpm install antd
pnpm install axios
pnpm install react-hook-form zod @hookform/resolvers
pnpm install echarts echarts-for-react
pnpm install dayjs

# 安装 Tailwind CSS
pnpm install -D tailwindcss@^3 postcss autoprefixer
npx tailwindcss init -p
```

### 2. 配置 Tailwind CSS

**修改 `tailwind.config.js`:**

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
  corePlugins: {
    preflight: false, // 禁用 Tailwind 的基础样式重置,避免与 Ant Design 冲突
  },
}
```

**修改 `src/index.css`:**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* 自定义样式 */
body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
```

### 3. 项目结构

```bash
client/src/
├── api/                 # API接口
│   ├── client.ts       # Axios实例配置
│   ├── auth.ts
│   ├── products.ts
│   ├── inventory.ts
│   ├── suppliers.ts
│   ├── purchase.ts
│   ├── sales.ts
│   └── finance.ts
├── components/          # 公共组件
│   ├── LoadingSpinner.tsx
│   ├── ErrorBoundary.tsx
│   └── PrivateRoute.tsx
├── hooks/              # 自定义Hooks
│   ├── useAuth.ts
│   └── useDebounce.ts
├── layouts/            # 布局组件
│   └── MainLayout.tsx
├── pages/              # 页面组件
│   ├── Login.tsx
│   ├── Dashboard.tsx
│   ├── Products/
│   ├── Inventory/
│   ├── Suppliers/
│   ├── Purchase/
│   ├── Sales/
│   └── Finance/
├── router/             # 路由配置
│   └── index.tsx
├── store/              # 状态管理
│   └── authStore.ts
├── types/              # TypeScript类型
│   └── index.ts
├── utils/              # 工具函数
│   ├── format.ts
│   └── validation.ts
├── App.tsx
└── main.tsx
```

### 4. API 客户端配置

**创建 `src/api/client.ts`:**

```typescript
import axios from 'axios';
import { message } from 'antd';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器 - 添加Token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器 - 统一错误处理
apiClient.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    if (error.response) {
      const { status, data } = error.response;

      switch (status) {
        case 401:
          message.error('登录已过期,请重新登录');
          localStorage.removeItem('token');
          window.location.href = '/login';
          break;
        case 403:
          message.error('没有权限访问');
          break;
        case 404:
          message.error('请求的资源不存在');
          break;
        case 500:
          message.error('服务器错误');
          break;
        default:
          message.error(data.message || '请求失败');
      }
    } else {
      message.error('网络错误,请检查网络连接');
    }

    return Promise.reject(error);
  }
);

export default apiClient;
```

### 5. 核心页面实现

#### 5.1 库存管理页面

**创建 `src/pages/Inventory/InventoryList.tsx`:**

```typescript
import React, { useState } from 'react';
import {
  Table,
  Card,
  Button,
  Input,
  Select,
  Space,
  Tag,
  Modal,
  Form,
  InputNumber,
  message,
} from 'antd';
import { PlusOutlined, SearchOutlined, WarningOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { inventoryApi } from '../../api/inventory';

const { Search } = Input;
const { Option } = Select;

export const InventoryList: React.FC = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<string>('');
  const [adjustModalVisible, setAdjustModalVisible] = useState(false);
  const [selectedInventory, setSelectedInventory] = useState<any>(null);
  const [form] = Form.useForm();
  const queryClient = useQueryClient();

  // 获取库存列表
  const { data, isLoading } = useQuery({
    queryKey: ['inventory', page, search, status],
    queryFn: () => inventoryApi.getAll({ page, search, status, limit: 10 }),
  });

  // 调整库存
  const adjustMutation = useMutation({
    mutationFn: (values: any) =>
      inventoryApi.adjust(selectedInventory.id, values),
    onSuccess: () => {
      message.success('库存调整成功');
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      setAdjustModalVisible(false);
      form.resetFields();
    },
  });

  const columns = [
    {
      title: '产品编码',
      dataIndex: ['product', 'code'],
      key: 'code',
    },
    {
      title: '产品名称',
      dataIndex: ['product', 'name'],
      key: 'name',
    },
    {
      title: '仓库位置',
      dataIndex: 'warehouseLocation',
      key: 'warehouse',
    },
    {
      title: '当前库存',
      dataIndex: 'quantity',
      key: 'quantity',
      render: (qty: number, record: any) => {
        const isLow = qty <= record.minStockLevel;
        return (
          <Space>
            <span style={{ color: isLow ? '#ff4d4f' : undefined }}>
              {qty}
            </span>
            {isLow && <WarningOutlined style={{ color: '#ff4d4f' }} />}
          </Space>
        );
      },
    },
    {
      title: '最小库存',
      dataIndex: 'minStockLevel',
      key: 'minStockLevel',
    },
    {
      title: '库存状态',
      key: 'status',
      render: (_: any, record: any) => {
        const status = record.stockStatus;
        const colors = {
          low: 'error',
          normal: 'success',
          high: 'warning',
        };
        const texts = {
          low: '低库存',
          normal: '正常',
          high: '超量',
        };
        return <Tag color={colors[status]}>{texts[status]}</Tag>;
      },
    },
    {
      title: '最后入库',
      dataIndex: 'lastRestockDate',
      key: 'lastRestockDate',
      render: (date: string) => date ? new Date(date).toLocaleDateString() : '-',
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Space>
          <Button
            type="link"
            onClick={() => {
              setSelectedInventory(record);
              setAdjustModalVisible(true);
            }}
          >
            调整库存
          </Button>
          <Button type="link" href={`/inventory/${record.id}/transactions`}>
            查看记录
          </Button>
        </Space>
      ),
    },
  ];

  const handleAdjust = (values: any) => {
    adjustMutation.mutate(values);
  };

  return (
    <div>
      <Card
        title="库存管理"
        extra={
          <Button type="primary" icon={<PlusOutlined />}>
            新增库存
          </Button>
        }
      >
        <Space style={{ marginBottom: 16 }} wrap>
          <Search
            placeholder="搜索产品名称或编码"
            onSearch={setSearch}
            style={{ width: 300 }}
            enterButton={<SearchOutlined />}
          />
          <Select
            placeholder="库存状态"
            style={{ width: 150 }}
            onChange={setStatus}
            allowClear
          >
            <Option value="low">低库存</Option>
            <Option value="normal">正常</Option>
            <Option value="high">超量</Option>
          </Select>
        </Space>

        <Table
          columns={columns}
          dataSource={data?.items}
          loading={isLoading}
          rowKey="id"
          pagination={{
            current: page,
            pageSize: 10,
            total: data?.total,
            onChange: setPage,
          }}
        />
      </Card>

      {/* 调整库存Modal */}
      <Modal
        title="调整库存"
        open={adjustModalVisible}
        onCancel={() => setAdjustModalVisible(false)}
        onOk={() => form.submit()}
        confirmLoading={adjustMutation.isPending}
      >
        <Form form={form} onFinish={handleAdjust} layout="vertical">
          <Form.Item label="当前库存">
            <InputNumber
              value={selectedInventory?.quantity}
              disabled
              style={{ width: '100%' }}
            />
          </Form.Item>
          <Form.Item
            label="调整类型"
            name="type"
            rules={[{ required: true }]}
          >
            <Select>
              <Option value="in">入库</Option>
              <Option value="out">出库</Option>
              <Option value="adjust">盘点调整</Option>
            </Select>
          </Form.Item>
          <Form.Item
            label="调整数量"
            name="quantity"
            rules={[{ required: true }]}
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="正数增加,负数减少"
            />
          </Form.Item>
          <Form.Item
            label="调整原因"
            name="reason"
            rules={[{ required: true }]}
          >
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};
```

#### 5.2 采购订单页面

**创建 `src/pages/Purchase/PurchaseList.tsx`:**

```typescript
import React, { useState } from 'react';
import {
  Table,
  Card,
  Button,
  Space,
  Tag,
  DatePicker,
  Select,
  Input,
  Modal,
  message,
} from 'antd';
import { PlusOutlined, SearchOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { purchaseApi } from '../../api/purchase';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;
const { Search } = Input;

export const PurchaseList: React.FC = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [dateRange, setDateRange] = useState<any>(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['purchase-orders', page, search, status, dateRange],
    queryFn: () =>
      purchaseApi.getAll({
        page,
        search,
        status,
        startDate: dateRange?.[0]?.format('YYYY-MM-DD'),
        endDate: dateRange?.[1]?.format('YYYY-MM-DD'),
        limit: 10,
      }),
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => purchaseApi.approve(id),
    onSuccess: () => {
      message.success('审批成功');
      queryClient.invalidateQueries({ queryKey: ['purchase-orders'] });
    },
  });

  const statusColors: any = {
    draft: 'default',
    pending: 'processing',
    approved: 'success',
    ordered: 'warning',
    received: 'cyan',
    completed: 'success',
    cancelled: 'error',
  };

  const statusTexts: any = {
    draft: '草稿',
    pending: '待审批',
    approved: '已审批',
    ordered: '已下单',
    received: '已收货',
    completed: '已完成',
    cancelled: '已取消',
  };

  const columns = [
    {
      title: '订单编号',
      dataIndex: 'orderNumber',
      key: 'orderNumber',
    },
    {
      title: '供应商',
      dataIndex: ['supplier', 'name'],
      key: 'supplier',
    },
    {
      title: '订单日期',
      dataIndex: 'orderDate',
      key: 'orderDate',
      render: (date: string) => dayjs(date).format('YYYY-MM-DD'),
    },
    {
      title: '预计到货',
      dataIndex: 'expectedDate',
      key: 'expectedDate',
      render: (date: string) => date ? dayjs(date).format('YYYY-MM-DD') : '-',
    },
    {
      title: '订单金额',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      render: (amount: number) => `¥${amount.toFixed(2)}`,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={statusColors[status]}>{statusTexts[status]}</Tag>
      ),
    },
    {
      title: '创建人',
      dataIndex: ['createdBy', 'fullName'],
      key: 'createdBy',
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Space>
          <Button
            type="link"
            onClick={() => navigate(`/purchase/${record.id}`)}
          >
            查看
          </Button>
          {record.status === 'pending' && (
            <Button
              type="link"
              onClick={() => {
                Modal.confirm({
                  title: '确认审批',
                  content: '确定要审批通过该采购订单吗?',
                  onOk: () => approveMutation.mutate(record.id),
                });
              }}
            >
              审批
            </Button>
          )}
          {record.status === 'approved' && (
            <Button
              type="link"
              onClick={() => navigate(`/purchase/${record.id}/receive`)}
            >
              收货
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <Card
      title="采购订单"
      extra={
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('/purchase/create')}
        >
          新建采购单
        </Button>
      }
    >
      <Space style={{ marginBottom: 16 }} wrap>
        <Search
          placeholder="搜索订单编号"
          onSearch={setSearch}
          style={{ width: 250 }}
          enterButton={<SearchOutlined />}
        />
        <Select
          placeholder="订单状态"
          style={{ width: 150 }}
          onChange={setStatus}
          allowClear
        >
          <Select.Option value="draft">草稿</Select.Option>
          <Select.Option value="pending">待审批</Select.Option>
          <Select.Option value="approved">已审批</Select.Option>
          <Select.Option value="completed">已完成</Select.Option>
        </Select>
        <RangePicker onChange={setDateRange} />
      </Space>

      <Table
        columns={columns}
        dataSource={data?.items}
        loading={isLoading}
        rowKey="id"
        pagination={{
          current: page,
          pageSize: 10,
          total: data?.total,
          onChange: setPage,
        }}
      />
    </Card>
  );
};
```

#### 5.3 数据大屏

**创建 `src/pages/Dashboard.tsx`:**

```typescript
import React, { useState } from 'react';
import { Card, Row, Col, Statistic, Select, Spin } from 'antd';
import {
  ShoppingOutlined,
  DollarOutlined,
  WarningOutlined,
  RiseOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
} from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import { useQuery } from '@tanstack/react-query';
import { financeApi } from '../api/finance';

export const Dashboard: React.FC = () => {
  const [year, setYear] = useState(new Date().getFullYear());

  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['dashboard', year],
    queryFn: () => financeApi.getDashboardData(year),
  });

  // 收入支出趋势图配置
  const trendChartOption = {
    title: { text: '收入支出趋势' },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
    },
    legend: {
      data: ['收入', '支出'],
    },
    xAxis: {
      type: 'category',
      data: dashboardData?.trend?.map((item: any) => item.month) || [],
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '¥{value}',
      },
    },
    series: [
      {
        name: '收入',
        type: 'bar',
        data: dashboardData?.trend?.map((item: any) => item.income) || [],
        itemStyle: { color: '#52c41a' },
      },
      {
        name: '支出',
        type: 'bar',
        data: dashboardData?.trend?.map((item: any) => item.expense) || [],
        itemStyle: { color: '#ff4d4f' },
      },
    ],
  };

  // 利润趋势图配置
  const profitChartOption = {
    title: { text: '净利润趋势' },
    tooltip: {
      trigger: 'axis',
    },
    xAxis: {
      type: 'category',
      data: dashboardData?.trend?.map((item: any) => item.month) || [],
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '¥{value}',
      },
    },
    series: [
      {
        name: '净利润',
        type: 'line',
        data:
          dashboardData?.trend?.map(
            (item: any) => item.income - item.expense
          ) || [],
        smooth: true,
        itemStyle: { color: '#1890ff' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(24, 144, 255, 0.3)' },
              { offset: 1, color: 'rgba(24, 144, 255, 0)' },
            ],
          },
        },
      },
    ],
  };

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px' }}>
        <Spin size="large" />
      </div>
    );
  }

  const { overview, salesStats, purchaseStats } = dashboardData || {};

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Select
          value={year}
          onChange={setYear}
          style={{ width: 120 }}
        >
          {[2024, 2023, 2022].map((y) => (
            <Select.Option key={y} value={y}>
              {y}年
            </Select.Option>
          ))}
        </Select>
      </div>

      {/* 关键指标卡片 */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="总收入"
              value={overview?.totalIncome || 0}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#3f8600' }}
              suffix={<ArrowUpOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="总支出"
              value={overview?.totalExpense || 0}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#cf1322' }}
              suffix={<ArrowDownOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="净利润"
              value={overview?.netProfit || 0}
              precision={2}
              prefix="¥"
              valueStyle={{
                color: (overview?.netProfit || 0) >= 0 ? '#3f8600' : '#cf1322',
              }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="利润率"
              value={overview?.profitMargin || 0}
              precision={2}
              suffix="%"
              valueStyle={{
                color: (overview?.profitMargin || 0) >= 0 ? '#3f8600' : '#cf1322',
              }}
            />
          </Card>
        </Col>
      </Row>

      {/* 销售和采购统计 */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={8}>
          <Card>
            <Statistic
              title="销售订单数"
              value={salesStats?.totalOrders || 0}
              prefix={<ShoppingOutlined />}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="销售总额"
              value={salesStats?.totalAmount || 0}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="平均客单价"
              value={salesStats?.averageOrderValue || 0}
              precision={2}
              prefix="¥"
            />
          </Card>
        </Col>
      </Row>

      {/* 图表 */}
      <Row gutter={16}>
        <Col span={12}>
          <Card>
            <ReactECharts option={trendChartOption} style={{ height: 400 }} />
          </Card>
        </Col>
        <Col span={12}>
          <Card>
            <ReactECharts option={profitChartOption} style={{ height: 400 }} />
          </Card>
        </Col>
      </Row>
    </div>
  );
};
```

### 6. 路由配置

**创建 `src/router/index.tsx`:**

```typescript
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { MainLayout } from '../layouts/MainLayout';
import { Login } from '../pages/Login';
import { Dashboard } from '../pages/Dashboard';
import { ProductList } from '../pages/Products/ProductList';
import { InventoryList } from '../pages/Inventory/InventoryList';
import { SupplierList } from '../pages/Suppliers/SupplierList';
import { PurchaseList } from '../pages/Purchase/PurchaseList';
import { SalesList } from '../pages/Sales/SalesList';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: 'dashboard',
        element: <Dashboard />,
      },
      {
        path: 'products',
        element: <ProductList />,
      },
      {
        path: 'inventory',
        element: <InventoryList />,
      },
      {
        path: 'suppliers',
        element: <SupplierList />,
      },
      {
        path: 'purchase',
        element: <PurchaseList />,
      },
      {
        path: 'sales',
        element: <SalesList />,
      },
    ],
  },
]);
```

---

## 性能优化

### 1. 数据库优化

#### 1.1 索引优化

```sql
-- 为常用查询字段添加索引
CREATE INDEX idx_products_category_status ON products(category, status);
CREATE INDEX idx_inventory_product_warehouse ON inventory(product_id, warehouse_location);
CREATE INDEX idx_po_supplier_status_date ON purchase_orders(supplier_id, status, order_date);
CREATE INDEX idx_so_customer_status_date ON sales_orders(customer_name, status, order_date);

-- 复合索引
CREATE INDEX idx_finance_type_date ON finance_records(type, record_date);
```

#### 1.2 查询优化

```typescript
// 使用查询构建器优化
const products = await this.productRepository
  .createQueryBuilder('product')
  .select(['product.id', 'product.name', 'product.code']) // 只选择需要的字段
  .where('product.status = :status', { status: 'active' })
  .orderBy('product.createdAt', 'DESC')
  .take(10)
  .getMany();

// 使用分页避免一次性加载大量数据
const [items, total] = await this.productRepository.findAndCount({
  skip: (page - 1) * limit,
  take: limit,
});
```

### 2. 缓存策略

#### 2.1 Redis 缓存配置

**创建 `src/config/redis.config.ts`:**

```typescript
import { CacheModuleOptions } from '@nestjs/cache-manager';
import { redisStore } from 'cache-manager-redis-store';
import { ConfigService } from '@nestjs/config';

export const getRedisConfig = (
  configService: ConfigService,
): CacheModuleOptions => ({
  store: redisStore as any,
  host: configService.get('REDIS_HOST', 'localhost'),
  port: configService.get('REDIS_PORT', 6379),
  ttl: 300, // 默认5分钟过期
});
```

#### 2.2 使用缓存装饰器

```typescript
import { Injectable, UseInterceptors, CacheInterceptor, CacheKey, CacheTTL } from '@nestjs/common';

@Injectable()
@UseInterceptors(CacheInterceptor)
export class ProductsService {
  // 缓存产品列表5分钟
  @CacheKey('products_list')
  @CacheTTL(300)
  async findAll() {
    return this.productRepository.find();
  }

  // 缓存产品详情10分钟
  @CacheKey('product_detail')
  @CacheTTL(600)
  async findOne(id: string) {
    return this.productRepository.findOne({ where: { id } });
  }
}
```

### 3. 前端性能优化

#### 3.1 路由懒加载

```typescript
import { lazy } from 'react';

const Dashboard = lazy(() => import('../pages/Dashboard'));
const ProductList = lazy(() => import('../pages/Products/ProductList'));

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        path: 'dashboard',
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <Dashboard />
          </Suspense>
        ),
      },
    ],
  },
]);
```

#### 3.2 React Query 优化

```typescript
import { QueryClient } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5分钟内数据视为新鲜
      cacheTime: 10 * 60 * 1000, // 缓存保留10分钟
      retry: 1, // 失败重试1次
      refetchOnWindowFocus: false, // 窗口聚焦时不自动重新获取
    },
  },
});
```

#### 3.3 虚拟列表(大数据量)

```typescript
import { FixedSizeList } from 'react-window';

const VirtualizedList = ({ items }: { items: any[] }) => {
  const Row = ({ index, style }: any) => (
    <div style={style}>
      {items[index].name}
    </div>
  );

  return (
    <FixedSizeList
      height={600}
      itemCount={items.length}
      itemSize={50}
      width="100%"
    >
      {Row}
    </FixedSizeList>
  );
};
```

---

## 安全最佳实践

### 1. 密码安全

```typescript
import * as bcrypt from 'bcrypt';

// 注册时加密密码
const hashedPassword = await bcrypt.hash(password, 10);

// 登录时验证密码
const isMatch = await bcrypt.compare(inputPassword, user.password);
```

### 2. JWT 安全

```typescript
// 使用强密钥
JWT_SECRET=use-a-very-long-random-string-at-least-32-characters

// 设置合理的过期时间
JWT_EXPIRES_IN=7d

// 验证Token时检查过期
const decoded = this.jwtService.verify(token, {
  ignoreExpiration: false,
});
```

### 3. SQL 注入防护

```typescript
// ✅ 正确: 使用参数化查询
const user = await this.userRepository.findOne({
  where: { username: inputUsername },
});

// ❌ 错误: 直接拼接SQL
const sql = `SELECT * FROM users WHERE username = '${inputUsername}'`;
```

### 4. XSS 防护

```typescript
// 使用 class-transformer 的 @Exclude() 装饰器
@Exclude()
password: string;

// 前端使用 dangerouslySetInnerHTML 时要小心
import DOMPurify from 'dompurify';

<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(htmlContent) }} />
```

### 5. CSRF 防护

```typescript
import { CsrfGuard } from '@nestjs/platform-express';

// 启用CSRF保护
app.use(csurf());
```

### 6. 限流保护

```typescript
import { ThrottlerGuard } from '@nestjs/throttler';

@UseGuards(ThrottlerGuard)
@Controller('auth')
export class AuthController {
  // 限制登录接口每分钟最多5次请求
  @Throttle(5, 60)
  @Post('login')
  login() {
    // ...
  }
}
```

---

## 测试策略

### 1. 单元测试 (Jest)

**创建 `src/modules/products/products.service.spec.ts`:**

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ProductsService } from './products.service';
import { Product } from './entities/product.entity';

describe('ProductsService', () => {
  let service: ProductsService;

  const mockProductRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: getRepositoryToken(Product),
          useValue: mockProductRepository,
        },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of products', async () => {
      const expectedProducts = [
        { id: '1', name: 'Product 1', code: 'P001' },
        { id: '2', name: 'Product 2', code: 'P002' },
      ];

      mockProductRepository.find.mockResolvedValue(expectedProducts);

      const result = await service.findAll({});
      expect(result.items).toEqual(expectedProducts);
      expect(mockProductRepository.find).toHaveBeenCalled();
    });
  });

  describe('create', () => {
    it('should create a new product', async () => {
      const createDto = {
        code: 'P001',
        name: 'Test Product',
        price: 100,
        cost: 80,
      };

      const expectedProduct = { id: '1', ...createDto };

      mockProductRepository.create.mockReturnValue(expectedProduct);
      mockProductRepository.save.mockResolvedValue(expectedProduct);

      const result = await service.create(createDto);
      expect(result).toEqual(expectedProduct);
      expect(mockProductRepository.create).toHaveBeenCalledWith(createDto);
      expect(mockProductRepository.save).toHaveBeenCalled();
    });
  });
});
```

运行测试:

```bash
# 运行所有测试
pnpm test

# 运行测试并生成覆盖率报告
pnpm test:cov

# 监听模式
pnpm test:watch
```

### 2. E2E 测试

**创建 `test/products.e2e-spec.ts`:**

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

describe('ProductsController (e2e)', () => {
  let app: INestApplication;
  let authToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // 登录获取token
    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        usernameOrEmail: 'admin',
        password: 'admin123',
      });

    authToken = loginResponse.body.accessToken;
  });

  it('/products (GET)', () => {
    return request(app.getHttpServer())
      .get('/products')
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200)
      .expect((res) => {
        expect(res.body).toHaveProperty('items');
        expect(res.body).toHaveProperty('total');
      });
  });

  it('/products (POST)', () => {
    return request(app.getHttpServer())
      .post('/products')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        code: 'P001',
        name: 'Test Product',
        price: 100,
        cost: 80,
        category: 'Test',
        unit: '个',
        status: 'active',
      })
      .expect(201);
  });

  afterAll(async () => {
    await app.close();
  });
});
```

### 3. 前端测试 (Vitest + React Testing Library)

**创建 `src/components/__tests__/ProductList.test.tsx`:**

```typescript
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { ProductList } from '../Products/ProductList';
import { vi } from 'vitest';

// Mock API
vi.mock('../../api/products', () => ({
  productApi: {
    getAll: vi.fn(() => Promise.resolve({
      items: [
        { id: '1', code: 'P001', name: 'Product 1', price: 100 },
        { id: '2', code: 'P002', name: 'Product 2', price: 200 },
      ],
      total: 2,
    })),
  },
}));

describe('ProductList', () => {
  const queryClient = new QueryClient();

  const renderComponent = () => {
    return render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <ProductList />
        </BrowserRouter>
      </QueryClientProvider>
    );
  };

  it('should render product list', async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByText('Product 1')).toBeInTheDocument();
      expect(screen.getByText('Product 2')).toBeInTheDocument();
    });
  });

  it('should display correct product prices', async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByText('¥100.00')).toBeInTheDocument();
      expect(screen.getByText('¥200.00')).toBeInTheDocument();
    });
  });
});
```

---

## 部署上线

### 1. Docker 部署

**创建 `server/Dockerfile`:**

```dockerfile
FROM node:18-alpine

WORKDIR /app

# 复制 package.json 和 pnpm-lock.yaml
COPY package.json pnpm-lock.yaml ./

# 安装 pnpm
RUN npm install -g pnpm

# 安装依赖
RUN pnpm install --frozen-lockfile

# 复制源代码
COPY . .

# 构建应用
RUN pnpm run build

# 暴露端口
EXPOSE 3000

# 启动应用
CMD ["node", "dist/main.js"]
```

**创建 `client/Dockerfile`:**

```dockerfile
FROM node:18-alpine as build

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm run build

# 使用 Nginx 托管静态文件
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**创建完整的 `docker-compose.yml`:**

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: erp_user
      POSTGRES_PASSWORD: erp_pass_2024
      POSTGRES_DB: erp_db
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - erp-network

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data
    networks:
      - erp-network

  backend:
    build: ./server
    ports:
      - "3000:3000"
    environment:
      NODE_ENV: production
      DB_HOST: postgres
      DB_PORT: 5432
      REDIS_HOST: redis
      REDIS_PORT: 6379
    depends_on:
      - postgres
      - redis
    networks:
      - erp-network

  frontend:
    build: ./client
    ports:
      - "80:80"
    depends_on:
      - backend
    networks:
      - erp-network

volumes:
  postgres_data:
  redis_data:

networks:
  erp-network:
    driver: bridge
```

### 2. PM2 部署

**创建 `ecosystem.config.js`:**

```javascript
module.exports = {
  apps: [
    {
      name: 'erp-api',
      script: './dist/main.js',
      instances: 'max',
      exec_mode: 'cluster',
      env_production: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
      error_file: './logs/err.log',
      out_file: './logs/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
    },
  ],
};
```

部署命令:

```bash
# 构建
pnpm run build

# 使用PM2启动
pm2 start ecosystem.config.js --env production

# 保存配置
pm2 save

# 设置开机自启
pm2 startup
```

### 3. Nginx 配置

**创建 `/etc/nginx/sites-available/erp`:**

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # 前端静态文件
    location / {
        root /var/www/erp/client/dist;
        try_files $uri $uri/ /index.html;
    }

    # 后端API代理
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Gzip 压缩
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript 
               application/x-javascript application/xml+rss 
               application/json application/javascript;
}
```

### 4. SSL 证书配置 (Let's Encrypt)

```bash
# 安装 Certbot
sudo apt-get install certbot python3-certbot-nginx

# 获取SSL证书
sudo certbot --nginx -d your-domain.com

# 自动续期
sudo certbot renew --dry-run
```

---

## 监控与运维

### 1. 日志管理

**配置 Winston 日志:**

```typescript
import * as winston from 'winston';
import 'winston-daily-rotate-file';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json(),
  ),
  transports: [
    // 错误日志
    new winston.transports.DailyRotateFile({
      filename: 'logs/error-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      level: 'error',
      maxSize: '20m',
      maxFiles: '14d',
    }),
    // 综合日志
    new winston.transports.DailyRotateFile({
      filename: 'logs/combined-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      maxSize: '20m',
      maxFiles: '14d',
    }),
  ],
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple(),
  }));
}

export default logger;
```

### 2. 健康检查

**创建 `src/health/health.controller.ts`:**

```typescript
import { Controller, Get } from '@nestjs/common';
import {
  HealthCheck,
  HealthCheckService,
  TypeOrmHealthIndicator,
} from '@nestjs/terminus';

@Controller('health')
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private db: TypeOrmHealthIndicator,
  ) {}

  @Get()
  @HealthCheck()
  check() {
    return this.health.check([
      () => this.db.pingCheck('database'),
    ]);
  }
}
```

### 3. 监控指标

使用 PM2 Plus 监控:

```bash
# 注册 PM2 Plus
pm2 link <secret_key> <public_key>

# 查看实时监控
pm2 monit
```

### 4. 数据库备份

**创建备份脚本 `scripts/backup-db.sh`:**

```bash
#!/bin/bash

# 配置
BACKUP_DIR="/var/backups/erp"
DB_NAME="erp_db"
DB_USER="erp_user"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")

# 创建备份目录
mkdir -p $BACKUP_DIR

# 备份数据库
pg_dump -U $DB_USER $DB_NAME | gzip > $BACKUP_DIR/backup_$TIMESTAMP.sql.gz

# 保留最近7天的备份
find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +7 -delete

echo "Backup completed: backup_$TIMESTAMP.sql.gz"
```

添加到 crontab:

```bash
# 每天凌晨2点执行备份
0 2 * * * /path/to/scripts/backup-db.sh
```

---

## 总结与下一步

### 本指南包含的内容

✅ **完整的系统架构设计**
- 前后端分离架构
- 数据库设计与ER关系
- 模块化代码组织

✅ **7个核心业务模块**
- 用户认证与权限管理 (RBAC)
- 产品管理
- 库存管理 (含事务处理)
- 供应商管理
- 采购管理 (含审批流程)
- 销售订单管理 (含库存扣减)
- 财务报表与数据大屏

✅ **企业级特性**
- 数据库事务处理
- Redis缓存策略
- JWT认证与授权
- API文档 (Swagger)
- 分页与筛选
- 数据验证
- 错误处理

✅ **性能优化**
- 数据库索引优化
- 查询优化
- 缓存策略
- 前端懒加载
- 虚拟列表

✅ **安全最佳实践**
- 密码加密
- SQL注入防护
- XSS防护
- CSRF防护
- 限流保护

✅ **测试与部署**
- 单元测试
- E2E测试
- Docker部署
- PM2进程管理
- Nginx配置
- 日志管理
- 健康检查

### 学习路线建议

**第1-2周: 基础搭建**
1. 完成环境准备
2. 理解Nest.js和React核心概念
3. 实现用户认证模块
4. 完成产品管理模块

**第3-4周: 核心业务**
1. 实现库存管理 (重点学习事务处理)
2. 实现供应商管理
3. 实现采购管理 (学习审批流程)
4. 实现销售订单管理 (学习库存联动)

**第5-6周: 进阶功能**
1. 实现财务报表
2. 完成数据大屏
3. 优化性能
4. 添加测试用例

**第7周: 部署上线**
1. Docker部署
2. 生产环境配置
3. 监控与日志
4. 数据备份

### 扩展方向

1. **WebSocket实时通知**: 订单状态变更实时推送
2. **文件上传**: 产品图片、发票附件
3. **Excel导入导出**: 批量数据操作
4. **多语言支持**: i18n国际化
5. **移动端适配**: 响应式设计或独立移动应用
6. **微服务拆分**: 将模块拆分为独立服务
7. **GraphQL API**: 替代REST API
8. **权限细化**: 字段级权限控制

### 参考资源

- **Nest.js**: https://docs.nestjs.com
- **TypeORM**: https://typeorm.io
- **React**: https://react.dev
- **Ant Design**: https://ant.design
- **React Query**: https://tanstack.com/query
- **PostgreSQL**: https://www.postgresql.org/docs

### 最后的话

这份指南是一个完整的、可执行的企业级ERP系统开发方案。每一行代码都经过精心设计,确保:
- ✅ 代码可运行
- ✅ 架构可扩展
- ✅ 模式可复用
- ✅ 最佳实践

跟着这份指南一步步实现,你将掌握:
- Nest.js后端开发
- React前端开发
- 数据库设计与优化
- 事务处理
- 缓存策略
- 安全实践
- 部署运维

祝学习顺利! 🚀

---

**文档版本**: V3.0 完整版  
**最后更新**: 2025年11月  
**适用人群**: 有一定前端基础的全栈开发学习者  
**预计学习时间**: 6-8周

