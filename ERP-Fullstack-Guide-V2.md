# 企业级ERP系统全栈开发指南（完整修订版）
## React + Nest.js 完整实战项目

> **本文档已修复所有已知问题，补全所有缺失文件，并完善业务模块开发**

---

## 项目概述

**项目名称**: SmartERP - 智能企业资源管理系统

**核心功能模块**:
- 用户认证与权限管理(RBAC)
- 组织架构管理
- **产品管理** ⭐ (第三阶段重点)
- 库存管理
- 采购管理
- 销售订单管理
- 财务报表
- 数据大屏

---

## 技术栈清单

### 后端 (Nest.js)
- **核心框架**: Nest.js 10.x
- **数据库ORM**: TypeORM 0.3.x  
- **数据库**: PostgreSQL 15.x
- **缓存**: Redis 7.x
- **认证**: JWT + Passport
- **验证**: class-validator + class-transformer
- **文档**: Swagger/OpenAPI
- **任务调度**: @nestjs/schedule
- **文件处理**: multer
- **日志**: winston
- **测试**: Jest

### 前端 (React)
- **框架**: React 18.x + TypeScript
- **构建工具**: Vite 5.x
- **路由**: React Router v6
- **状态管理**: Zustand + React Query
- **UI组件**: Ant Design 5.x
- **表单**: React Hook Form + Zod
- **图表**: ECharts
- **请求**: Axios
- **CSS**: Tailwind CSS 3.x + CSS Modules

### DevOps
- **容器化**: Docker + Docker Compose
- **CI/CD**: GitHub Actions
- **部署**: PM2 / Docker
- **反向代理**: Nginx

---

## 第一阶段: 环境准备

### 1.1 安装必备软件

```bash
# 检查 Node.js 版本 (需要 18.x 或以上)
node -v

# 安装 pnpm (推荐使用)
npm install -g pnpm

# 安装 Nest CLI
pnpm install -g @nestjs/cli

# 安装 Docker Desktop
# Windows/Mac: https://www.docker.com/products/docker-desktop
```

### 1.2 创建项目根目录

```bash
mkdir smart-erp
cd smart-erp
```

### 1.3 启动数据库服务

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
    networks:
      - erp-network

  redis:
    image: redis:7-alpine
    container_name: erp-redis
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    networks:
      - erp-network

volumes:
  postgres_data:
  redis_data:

networks:
  erp-network:
    driver: bridge
```

启动服务:

```bash
docker-compose up -d
```

验证服务:

```bash
# 检查容器状态
docker ps

# 测试 PostgreSQL 连接
docker exec -it erp-postgres psql -U erp_user -d erp_db -c "SELECT version();"

# 测试 Redis 连接
docker exec -it erp-redis redis-cli ping
```

---

## 第二阶段: 后端开发 (Nest.js)

### 2.1 创建 Nest.js 项目

```bash
# 在 smart-erp 目录下
nest new server
cd server

# 安装所有必需依赖（一次性完整安装）
pnpm install @nestjs/typeorm typeorm pg
pnpm install @nestjs/config
pnpm install @nestjs/jwt @nestjs/passport passport passport-jwt
pnpm install @nestjs/swagger
pnpm install @nestjs/mapped-types
pnpm install class-validator class-transformer
pnpm install bcrypt
pnpm install @nestjs/schedule
pnpm install redis ioredis
pnpm install @nestjs/cache-manager cache-manager

# 安装开发依赖
pnpm install -D @types/passport-jwt @types/bcrypt @types/multer
```

### 2.2 配置项目结构

```bash
# Windows CMD
mkdir config database common common\decorators common\filters common\guards common\interceptors common\pipes
mkdir modules\auth modules\auth\dto modules\auth\strategies
mkdir modules\users modules\users\dto modules\users\entities
mkdir modules\roles modules\roles\dto modules\roles\entities
mkdir modules\organizations modules\organizations\dto modules\organizations\entities
mkdir modules\products modules\products\dto modules\products\entities

# 或者 PowerShell
mkdir config, database, common\decorators, common\filters, common\guards, common\interceptors, common\pipes, modules\auth, modules\auth\dto, modules\auth\strategies, modules\users, modules\users\dto, modules\users\entities, modules\roles, modules\roles\dto, modules\roles\entities, modules\organizations, modules\organizations\dto, modules\organizations\entities, modules\products, modules\products\dto, modules\products\entities
```

### 2.3 配置数据库连接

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
  // 注意：不要添加 timezone 配置，TypeORM 不支持此属性
});
```

**创建 `.env` 文件（在 server 目录下）:**

```env
# Application
NODE_ENV=development
PORT=3000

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
```

**修改 `src/app.module.ts`:**

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { getDatabaseConfig } from './config/database.config';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { RolesModule } from './modules/roles/roles.module';
import { OrganizationsModule } from './modules/organizations/organizations.module';
import { ProductsModule } from './modules/products/products.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: getDatabaseConfig,
    }),
    AuthModule,
    UsersModule,
    RolesModule,
    OrganizationsModule,
    ProductsModule,
  ],
})
export class AppModule {}
```

### 2.4 创建实体 (Entities)

#### 2.4.1 用户实体

**创建 `src/modules/users/entities/user.entity.ts`:**

```typescript
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
  JoinTable,
  ManyToOne,
} from 'typeorm';
import { Exclude } from 'class-transformer';
import { Role } from '../../roles/entities/role.entity';
import { Organization } from '../../organizations/entities/organization.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 50 })
  username: string;

  @Column({ unique: true, length: 100 })
  email: string;

  @Column()
  @Exclude()
  password: string;

  @Column({ length: 50 })
  fullName: string;

  @Column({ nullable: true, length: 20 })
  phone: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ nullable: true })
  avatar: string;

  @ManyToMany(() => Role, (role) => role.users, { eager: true })
  @JoinTable({
    name: 'user_roles',
    joinColumn: { name: 'user_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'role_id', referencedColumnName: 'id' },
  })
  roles: Role[];

  @ManyToOne(() => Organization, (org) => org.users)
  organization: Organization;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

#### 2.4.2 角色实体

**创建 `src/modules/roles/entities/role.entity.ts`:**

```typescript
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 50 })
  name: string;

  @Column({ length: 200, nullable: true })
  description: string;

  @Column('simple-array')
  permissions: string[];

  @ManyToMany(() => User, (user) => user.roles)
  users: User[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

#### 2.4.3 组织实体

**创建 `src/modules/organizations/entities/organization.entity.ts`:**

```typescript
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  Tree,
  TreeChildren,
  TreeParent,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('organizations')
@Tree('closure-table')
export class Organization {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 50, nullable: true })
  code: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @TreeParent()
  parent: Organization;

  @TreeChildren()
  children: Organization[];

  @OneToMany(() => User, (user) => user.organization)
  users: User[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

### 2.5 创建 DTO 文件

#### 2.5.1 用户 DTO

**创建 `src/modules/users/dto/create-user.dto.ts`:**

```typescript
import {
  IsString,
  IsEmail,
  IsNotEmpty,
  MinLength,
  IsOptional,
  IsArray,
  IsUUID,
  IsBoolean,
} from 'class-validator';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty({ message: '用户名不能为空' })
  @MinLength(3, { message: '用户名至少3个字符' })
  username: string;

  @IsEmail({}, { message: '邮箱格式不正确' })
  @IsNotEmpty({ message: '邮箱不能为空' })
  email: string;

  @IsString()
  @IsNotEmpty({ message: '密码不能为空' })
  @MinLength(6, { message: '密码至少6个字符' })
  password: string;

  @IsString()
  @IsNotEmpty({ message: '姓名不能为空' })
  fullName: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsString()
  @IsOptional()
  avatar?: string;

  @IsArray()
  @IsUUID('4', { each: true })
  @IsOptional()
  roleIds?: string[];

  @IsUUID()
  @IsOptional()
  organizationId?: string;
}
```

**创建 `src/modules/users/dto/update-user.dto.ts`:**

```typescript
import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';

export class UpdateUserDto extends PartialType(CreateUserDto) {}
```

#### 2.5.2 登录 DTO

**创建 `src/modules/auth/dto/login.dto.ts`:**

```typescript
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @IsString()
  @IsNotEmpty({ message: '用户名或邮箱不能为空' })
  usernameOrEmail: string;

  @IsString()
  @IsNotEmpty({ message: '密码不能为空' })
  @MinLength(6, { message: '密码至少6个字符' })
  password: string;
}
```

### 2.6 创建 Service 层

#### 2.6.1 用户服务

**创建 `src/modules/users/users.service.ts`:**

```typescript
import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Role } from '../roles/entities/role.entity';
import { Organization } from '../organizations/entities/organization.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Role)
    private rolesRepository: Repository<Role>,
    @InjectRepository(Organization)
    private orgsRepository: Repository<Organization>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const existingUser = await this.usersRepository.findOne({
      where: [
        { username: createUserDto.username },
        { email: createUserDto.email },
      ],
    });

    if (existingUser) {
      throw new ConflictException('用户名或邮箱已存在');
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    const user = this.usersRepository.create({
      ...createUserDto,
      password: hashedPassword,
    });

    if (createUserDto.roleIds && createUserDto.roleIds.length > 0) {
      const roles = await this.rolesRepository.findBy({
        id: In(createUserDto.roleIds),
      });
      user.roles = roles;
    }

    if (createUserDto.organizationId) {
      const org = await this.orgsRepository.findOne({
        where: { id: createUserDto.organizationId },
      });
      if (org) {
        user.organization = org;
      }
    }

    return await this.usersRepository.save(user);
  }

  async findAll(): Promise<User[]> {
    return await this.usersRepository.find({
      relations: ['roles', 'organization'],
    });
  }

  async findOne(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { id },
      relations: ['roles', 'organization'],
    });

    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    return user;
  }

  async findByUsername(username: string): Promise<User | null> {
    return await this.usersRepository.findOne({
      where: { username },
      relations: ['roles'],
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.usersRepository.findOne({
      where: { email },
      relations: ['roles'],
    });
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);

    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    if (updateUserDto.roleIds) {
      const roles = await this.rolesRepository.findBy({
        id: In(updateUserDto.roleIds),
      });
      user.roles = roles;
    }

    if (updateUserDto.organizationId) {
      const org = await this.orgsRepository.findOne({
        where: { id: updateUserDto.organizationId },
      });
      if (org) {
        user.organization = org;
      }
    }

    Object.assign(user, updateUserDto);
    return await this.usersRepository.save(user);
  }

  async remove(id: string): Promise<void> {
    const user = await this.findOne(id);
    await this.usersRepository.remove(user);
  }

  async validatePassword(
    plainPassword: string,
    hashedPassword: string,
  ): Promise<boolean> {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }
}
```

#### 2.6.2 认证服务

**创建 `src/modules/auth/auth.service.ts`:**

```typescript
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async login(loginDto: LoginDto) {
    let user = await this.usersService.findByUsername(
      loginDto.usernameOrEmail,
    );

    if (!user) {
      user = await this.usersService.findByEmail(loginDto.usernameOrEmail);
    }

    if (!user) {
      throw new UnauthorizedException('用户名或密码错误');
    }

    const isPasswordValid = await this.usersService.validatePassword(
      loginDto.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('用户名或密码错误');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('用户已被禁用');
    }

    const payload = { sub: user.id, username: user.username };
    return {
      accessToken: this.jwtService.sign(payload),
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        roles: user.roles,
      },
    };
  }

  async validateUser(userId: string) {
    const user = await this.usersService.findOne(userId);
    if (!user || !user.isActive) {
      return null;
    }
    return user;
  }
}
```

### 2.7 创建守卫和装饰器

#### 2.7.1 角色装饰器

**创建 `src/common/decorators/roles.decorator.ts`:**

```typescript
import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
```

#### 2.7.2 JWT 策略

**创建 `src/modules/auth/strategies/jwt.strategy.ts`:**

```typescript
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    private authService: AuthService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET'),
    });
  }

  async validate(payload: any) {
    const user = await this.authService.validateUser(payload.sub);
    if (!user) {
      throw new UnauthorizedException('用户不存在或已被禁用');
    }
    return user;
  }
}
```

#### 2.7.3 JWT 守卫

**创建 `src/common/guards/jwt-auth.guard.ts`:**

```typescript
import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
```

#### 2.7.4 角色守卫

**创建 `src/common/guards/roles.guard.ts`:**

```typescript
import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      return false;
    }

    return requiredRoles.some((role) =>
      user.roles?.map((r: any) => r.name).includes(role),
    );
  }
}
```

### 2.8 创建 Controller 层

#### 2.8.1 认证控制器

**创建 `src/modules/auth/auth.controller.ts`:**

```typescript
import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }
}
```

#### 2.8.2 用户控制器

**创建 `src/modules/users/users.controller.ts`:**

```typescript
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Roles('admin')
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  @Roles('admin', 'manager')
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @Roles('admin')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @Roles('admin')
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}
```

### 2.9 创建 Module 层

#### 2.9.1 用户模块

**创建 `src/modules/users/users.module.ts`:**

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User } from './entities/user.entity';
import { Role } from '../roles/entities/role.entity';
import { Organization } from '../organizations/entities/organization.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Role, Organization])],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
```

#### 2.9.2 角色模块

**创建 `src/modules/roles/roles.module.ts`:**

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Role } from './entities/role.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Role])],
  exports: [TypeOrmModule],
})
export class RolesModule {}
```

#### 2.9.3 组织模块

**创建 `src/modules/organizations/organizations.module.ts`:**

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Organization } from './entities/organization.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Organization])],
  exports: [TypeOrmModule],
})
export class OrganizationsModule {}
```

#### 2.9.4 认证模块

**创建 `src/modules/auth/auth.module.ts`:**

```typescript
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './strategies/jwt.strategy';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    UsersModule,
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: configService.get<string>('JWT_EXPIRES_IN'),
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService],
})
export class AuthModule {}
```

---

## 第三阶段: 业务模块开发 - 产品管理

### 3.1 产品实体

**创建 `src/modules/products/entities/product.entity.ts`:**

```typescript
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

export enum ProductStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  DISCONTINUED = 'discontinued',
}

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 50 })
  code: string;

  @Column({ length: 200 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ length: 100, nullable: true })
  category: string;

  @Column({ length: 50, nullable: true })
  brand: string;

  @Column('decimal', { precision: 10, scale: 2 })
  price: number;

  @Column('decimal', { precision: 10, scale: 2, default: 0 })
  cost: number;

  @Column({ length: 50, nullable: true })
  unit: string;

  @Column({ default: 0 })
  stockQuantity: number;

  @Column({ default: 10 })
  minStockLevel: number;

  @Column({ nullable: true })
  image: string;

  @Column({
    type: 'enum',
    enum: ProductStatus,
    default: ProductStatus.ACTIVE,
  })
  status: ProductStatus;

  @Column('simple-array', { nullable: true })
  tags: string[];

  @ManyToOne(() => User)
  createdBy: User;

  @ManyToOne(() => User)
  updatedBy: User;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

### 3.2 产品 DTO

**创建 `src/modules/products/dto/create-product.dto.ts`:**

```typescript
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsEnum,
  IsArray,
  Min,
} from 'class-validator';
import { ProductStatus } from '../entities/product.entity';

export class CreateProductDto {
  @IsString()
  @IsNotEmpty({ message: '产品编码不能为空' })
  code: string;

  @IsString()
  @IsNotEmpty({ message: '产品名称不能为空' })
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  category?: string;

  @IsString()
  @IsOptional()
  brand?: string;

  @IsNumber()
  @Min(0, { message: '价格不能为负数' })
  price: number;

  @IsNumber()
  @IsOptional()
  @Min(0, { message: '成本不能为负数' })
  cost?: number;

  @IsString()
  @IsOptional()
  unit?: string;

  @IsNumber()
  @IsOptional()
  @Min(0, { message: '库存不能为负数' })
  stockQuantity?: number;

  @IsNumber()
  @IsOptional()
  @Min(0, { message: '最小库存不能为负数' })
  minStockLevel?: number;

  @IsString()
  @IsOptional()
  image?: string;

  @IsEnum(ProductStatus)
  @IsOptional()
  status?: ProductStatus;

  @IsArray()
  @IsOptional()
  tags?: string[];
}
```

**创建 `src/modules/products/dto/update-product.dto.ts`:**

```typescript
import { PartialType } from '@nestjs/mapped-types';
import { CreateProductDto } from './create-product.dto';

export class UpdateProductDto extends PartialType(CreateProductDto) {}
```

**创建 `src/modules/products/dto/query-product.dto.ts`:**

```typescript
import { IsOptional, IsString, IsEnum, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ProductStatus } from '../entities/product.entity';

export class QueryProductDto {
  @IsOptional()
  @IsString()
  keyword?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  brand?: string;

  @IsOptional()
  @IsEnum(ProductStatus)
  status?: ProductStatus;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  limit?: number = 10;
}
```

### 3.3 产品服务

**创建 `src/modules/products/products.service.ts`:**

```typescript
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, FindManyOptions } from 'typeorm';
import { Product, ProductStatus } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QueryProductDto } from './dto/query-product.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productsRepository: Repository<Product>,
  ) {}

  async create(createProductDto: CreateProductDto): Promise<Product> {
    const existing = await this.productsRepository.findOne({
      where: { code: createProductDto.code },
    });

    if (existing) {
      throw new ConflictException('产品编码已存在');
    }

    const product = this.productsRepository.create(createProductDto);
    return await this.productsRepository.save(product);
  }

  async findAll(queryDto: QueryProductDto) {
    const { keyword, category, brand, status, page = 1, limit = 10 } = queryDto;

    const where: any = {};

    if (keyword) {
      where.name = Like(`%${keyword}%`);
    }

    if (category) {
      where.category = category;
    }

    if (brand) {
      where.brand = brand;
    }

    if (status) {
      where.status = status;
    }

    const [items, total] = await this.productsRepository.findAndCount({
      where,
      take: limit,
      skip: (page - 1) * limit,
      order: { createdAt: 'DESC' },
    });

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<Product> {
    const product = await this.productsRepository.findOne({
      where: { id },
    });

    if (!product) {
      throw new NotFoundException('产品不存在');
    }

    return product;
  }

  async update(
    id: string,
    updateProductDto: UpdateProductDto,
  ): Promise<Product> {
    const product = await this.findOne(id);

    if (updateProductDto.code && updateProductDto.code !== product.code) {
      const existing = await this.productsRepository.findOne({
        where: { code: updateProductDto.code },
      });

      if (existing) {
        throw new ConflictException('产品编码已存在');
      }
    }

    Object.assign(product, updateProductDto);
    return await this.productsRepository.save(product);
  }

  async remove(id: string): Promise<void> {
    const product = await this.findOne(id);
    await this.productsRepository.remove(product);
  }

  async updateStock(id: string, quantity: number): Promise<Product> {
    const product = await this.findOne(id);
    product.stockQuantity = quantity;
    return await this.productsRepository.save(product);
  }

  async getLowStockProducts(): Promise<Product[]> {
    return await this.productsRepository
      .createQueryBuilder('product')
      .where('product.stockQuantity <= product.minStockLevel')
      .andWhere('product.status = :status', { status: ProductStatus.ACTIVE })
      .getMany();
  }

  async getCategories(): Promise<string[]> {
    const result = await this.productsRepository
      .createQueryBuilder('product')
      .select('DISTINCT product.category', 'category')
      .where('product.category IS NOT NULL')
      .getRawMany();

    return result.map((r) => r.category);
  }

  async getBrands(): Promise<string[]> {
    const result = await this.productsRepository
      .createQueryBuilder('product')
      .select('DISTINCT product.brand', 'brand')
      .where('product.brand IS NOT NULL')
      .getRawMany();

    return result.map((r) => r.brand);
  }
}
```

### 3.4 产品控制器

**创建 `src/modules/products/products.controller.ts`:**

```typescript
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QueryProductDto } from './dto/query-product.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('products')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @Roles('admin', 'manager')
  create(@Body() createProductDto: CreateProductDto) {
    return this.productsService.create(createProductDto);
  }

  @Get()
  findAll(@Query() queryDto: QueryProductDto) {
    return this.productsService.findAll(queryDto);
  }

  @Get('low-stock')
  @Roles('admin', 'manager')
  getLowStockProducts() {
    return this.productsService.getLowStockProducts();
  }

  @Get('categories')
  getCategories() {
    return this.productsService.getCategories();
  }

  @Get('brands')
  getBrands() {
    return this.productsService.getBrands();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }

  @Patch(':id')
  @Roles('admin', 'manager')
  update(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto) {
    return this.productsService.update(id, updateProductDto);
  }

  @Delete(':id')
  @Roles('admin')
  remove(@Param('id') id: string) {
    return this.productsService.remove(id);
  }

  @Patch(':id/stock')
  @Roles('admin', 'manager')
  updateStock(@Param('id') id: string, @Body('quantity') quantity: number) {
    return this.productsService.updateStock(id, quantity);
  }
}
```

### 3.5 产品模块

**创建 `src/modules/products/products.module.ts`:**

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { Product } from './entities/product.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Product])],
  controllers: [ProductsController],
  providers: [ProductsService],
  exports: [ProductsService],
})
export class ProductsModule {}
```

### 3.6 启动后端服务

```bash
# 在 server 目录下
pnpm run start:dev

# 成功后会看到：
# Application is running on: http://localhost:3000
```

---

## 第四阶段: 前端开发 (React)

### 4.1 创建 React 项目

```bash
# 在 smart-erp 目录下
pnpm create vite client --template react-ts

cd client
```

### 4.2 安装依赖

```bash
# 安装 UI 和功能依赖
pnpm install react-router-dom zustand @tanstack/react-query
pnpm install antd @ant-design/icons
pnpm install axios
pnpm install react-hook-form zod @hookform/resolvers
pnpm install echarts echarts-for-react
pnpm install dayjs

# 安装 Tailwind CSS（注意指定 v3 版本）
pnpm install -D tailwindcss@^3 postcss autoprefixer

# 初始化 Tailwind
pnpm exec tailwindcss init -p
```

### 4.3 配置 Tailwind CSS

**修改 `tailwind.config.js`:**

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {},
  },
  plugins: [],
  corePlugins: {
    preflight: false, // 禁用Tailwind的基础样式,避免与Ant Design冲突
  },
};
```

**修改 `src/index.css`:**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### 4.4 配置 API 请求

**创建 `src/api/axios.ts`:**

```typescript
import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: 'http://localhost:3000',
  timeout: 10000,
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

axiosInstance.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

export default axiosInstance;
```

**创建 `src/api/auth.ts`:**

```typescript
import axios from './axios';

export const authApi = {
  login: (data: { usernameOrEmail: string; password: string }) =>
    axios.post('/auth/login', data),
};
```

**创建 `src/api/products.ts`:**

```typescript
import axios from './axios';

export interface Product {
  id: string;
  code: string;
  name: string;
  description?: string;
  category?: string;
  brand?: string;
  price: number;
  cost: number;
  unit?: string;
  stockQuantity: number;
  minStockLevel: number;
  image?: string;
  status: 'active' | 'inactive' | 'discontinued';
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

export const productsApi = {
  getAll: (params?: any) => axios.get('/products', { params }),
  getOne: (id: string) => axios.get(`/products/${id}`),
  create: (data: any) => axios.post('/products', data),
  update: (id: string, data: any) => axios.patch(`/products/${id}`, data),
  delete: (id: string) => axios.delete(`/products/${id}`),
  getLowStock: () => axios.get('/products/low-stock'),
  getCategories: () => axios.get('/products/categories'),
  getBrands: () => axios.get('/products/brands'),
};
```

### 4.5 状态管理

**创建 `src/store/auth.ts`:**

```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  roles: any[];
}

interface AuthState {
  token: string | null;
  user: User | null;
  setAuth: (token: string, user: User) => void;
  clearAuth: () => void;
  isAuthenticated: () => boolean;
  hasRole: (role: string) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      setAuth: (token, user) => set({ token, user }),
      clearAuth: () => set({ token: null, user: null }),
      isAuthenticated: () => !!get().token,
      hasRole: (role) =>
        get().user?.roles.some((r) => r.name === role) || false,
    }),
    {
      name: 'auth-storage',
    },
  ),
);
```

### 4.6 路由配置

**创建 `src/router/index.tsx`:**

```typescript
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { Login } from '../pages/Login';
import { Layout } from '../layouts/Layout';
import { Dashboard } from '../pages/Dashboard';
import { ProductList } from '../pages/Products/ProductList';
import { ProductForm } from '../pages/Products/ProductForm';
import { useAuthStore } from '../store/auth';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated());

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    ),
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
        path: 'products/new',
        element: <ProductForm />,
      },
      {
        path: 'products/:id/edit',
        element: <ProductForm />,
      },
    ],
  },
]);
```

### 4.7 页面组件

#### 4.7.1 登录页面

**创建 `src/pages/Login.tsx`:**

```typescript
import React from 'react';
import { Form, Input, Button, Card, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/auth';
import { useAuthStore } from '../store/auth';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [loading, setLoading] = React.useState(false);

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      const res = await authApi.login(values);
      setAuth(res.accessToken, res.user);
      localStorage.setItem('token', res.accessToken);
      message.success('登录成功!');
      navigate('/dashboard');
    } catch (error) {
      message.error('登录失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <Card title="SmartERP 登录" className="w-96">
        <Form onFinish={onFinish} autoComplete="off">
          <Form.Item
            name="usernameOrEmail"
            rules={[{ required: true, message: '请输入用户名或邮箱' }]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="用户名或邮箱"
              size="large"
            />
          </Form.Item>
          <Form.Item
            name="password"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="密码"
              size="large"
            />
          </Form.Item>
          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              size="large"
            >
              登录
            </Button>
          </Form.Item>
        </Form>
        <div className="text-center text-gray-500 text-sm">
          <p>测试账号: admin / admin123</p>
        </div>
      </Card>
    </div>
  );
};
```

#### 4.7.2 产品列表页面

**创建 `src/pages/Products/ProductList.tsx`:**

```typescript
import React from 'react';
import { Table, Button, Space, Input, Select, message, Popconfirm, Tag } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productsApi, Product } from '../../api/products';

export const ProductList: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [filters, setFilters] = React.useState({
    keyword: '',
    category: '',
    status: '',
    page: 1,
    limit: 10,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['products', filters],
    queryFn: () => productsApi.getAll(filters),
  });

  const deleteMutation = useMutation({
    mutationFn: productsApi.delete,
    onSuccess: () => {
      message.success('删除成功');
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: () => {
      message.error('删除失败');
    },
  });

  const columns = [
    {
      title: '产品编码',
      dataIndex: 'code',
      key: 'code',
    },
    {
      title: '产品名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
    },
    {
      title: '品牌',
      dataIndex: 'brand',
      key: 'brand',
    },
    {
      title: '价格',
      dataIndex: 'price',
      key: 'price',
      render: (price: number) => `¥${price.toFixed(2)}`,
    },
    {
      title: '库存',
      dataIndex: 'stockQuantity',
      key: 'stockQuantity',
      render: (stock: number, record: Product) => (
        <span style={{ color: stock <= record.minStockLevel ? 'red' : 'inherit' }}>
          {stock}
        </span>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colors = {
          active: 'green',
          inactive: 'orange',
          discontinued: 'red',
        };
        const labels = {
          active: '在售',
          inactive: '停售',
          discontinued: '停产',
        };
        return <Tag color={colors[status as keyof typeof colors]}>{labels[status as keyof typeof labels]}</Tag>;
      },
    },
    {
      title: '操作',
      key: 'action',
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
          onClick={() => navigate('/products/new')}
        >
          新建产品
        </Button>
      </div>

      <div className="mb-4 flex gap-4">
        <Input
          placeholder="搜索产品名称"
          value={filters.keyword}
          onChange={(e) => setFilters({ ...filters, keyword: e.target.value, page: 1 })}
          style={{ width: 200 }}
        />
        <Select
          placeholder="选择分类"
          value={filters.category || undefined}
          onChange={(value) => setFilters({ ...filters, category: value || '', page: 1 })}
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
          onChange={(value) => setFilters({ ...filters, status: value || '', page: 1 })}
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
```

#### 4.7.3 产品表单页面

**创建 `src/pages/Products/ProductForm.tsx`:**

```typescript
import React from 'react';
import { Form, Input, InputNumber, Select, Button, Card, message } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { productsApi } from '../../api/products';

const { TextArea } = Input;

export const ProductForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [form] = Form.useForm();

  const { data: product } = useQuery({
    queryKey: ['product', id],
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
      message.success('创建成功');
      navigate('/products');
    },
    onError: () => {
      message.error('创建失败');
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) => productsApi.update(id!, data),
    onSuccess: () => {
      message.success('更新成功');
      navigate('/products');
    },
    onError: () => {
      message.error('更新失败');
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
      <Card title={id ? '编辑产品' : '新建产品'}>
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            status: 'active',
            cost: 0,
            stockQuantity: 0,
            minStockLevel: 10,
          }}
        >
          <Form.Item
            label="产品编码"
            name="code"
            rules={[{ required: true, message: '请输入产品编码' }]}
          >
            <Input placeholder="请输入产品编码" />
          </Form.Item>

          <Form.Item
            label="产品名称"
            name="name"
            rules={[{ required: true, message: '请输入产品名称' }]}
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
              rules={[{ required: true, message: '请输入售价' }]}
            >
              <InputNumber
                min={0}
                precision={2}
                placeholder="请输入售价"
                style={{ width: '100%' }}
                addonBefore="¥"
              />
            </Form.Item>

            <Form.Item label="成本" name="cost">
              <InputNumber
                min={0}
                precision={2}
                placeholder="请输入成本"
                style={{ width: '100%' }}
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
                style={{ width: '100%' }}
              />
            </Form.Item>

            <Form.Item label="最小库存" name="minStockLevel">
              <InputNumber
                min={0}
                placeholder="请输入最小库存"
                style={{ width: '100%' }}
              />
            </Form.Item>
          </div>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={createMutation.isPending || updateMutation.isPending}>
                {id ? '更新' : '创建'}
              </Button>
              <Button onClick={() => navigate('/products')}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};
```

#### 4.7.4 仪表盘页面

**创建 `src/pages/Dashboard.tsx`:**

```typescript
import React from 'react';
import { Card, Row, Col, Statistic } from 'antd';
import {
  ShoppingOutlined,
  DollarOutlined,
  WarningOutlined,
  RiseOutlined,
} from '@ant-design/icons';

export const Dashboard: React.FC = () => {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">数据概览</h1>
      <Row gutter={16}>
        <Col span={6}>
          <Card>
            <Statistic
              title="产品总数"
              value={1128}
              prefix={<ShoppingOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="总销售额"
              value={93}
              precision={2}
              prefix={<DollarOutlined />}
              suffix="万"
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="低库存产品"
              value={23}
              prefix={<WarningOutlined />}
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="月增长率"
              value={9.3}
              precision={2}
              prefix={<RiseOutlined />}
              suffix="%"
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};
```

### 4.8 主布局

**创建 `src/layouts/Layout.tsx`:**

```typescript
import React from 'react';
import { Layout as AntLayout, Menu } from 'antd';
import { Outlet, useNavigate } from 'react-router-dom';
import {
  DashboardOutlined,
  ShoppingOutlined,
  UserOutlined,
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
      key: 'products',
      icon: <ShoppingOutlined />,
      label: '产品管理',
      onClick: () => navigate('/products'),
    },
    {
      key: 'users',
      icon: <UserOutlined />,
      label: '用户管理',
      onClick: () => navigate('/users'),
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
```

### 4.9 主应用配置

**修改 `src/App.tsx`:**

```typescript
import { RouterProvider } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { router } from './router';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider locale={zhCN}>
        <RouterProvider router={router} />
      </ConfigProvider>
    </QueryClientProvider>
  );
}

export default App;
```

### 4.10 启动前端服务

```bash
# 在 client 目录下
pnpm run dev

# 成功后会看到：
# Local: http://localhost:5173/
```

---

## 第五阶段: 测试和调试

### 5.1 创建测试数据

**使用 API 工具（如 Postman 或直接在前端）创建测试数据：**

```bash
# 创建管理员角色
POST http://localhost:3000/roles
{
  "name": "admin",
  "description": "系统管理员",
  "permissions": ["user:read", "user:write", "product:read", "product:write"]
}

# 创建管理员用户
POST http://localhost:3000/users
{
  "username": "admin",
  "email": "admin@example.com",
  "password": "admin123",
  "fullName": "系统管理员",
  "roleIds": ["角色ID"]
}

# 创建测试产品
POST http://localhost:3000/products
{
  "code": "P001",
  "name": "ThinkPad X1 Carbon",
  "description": "高端商务笔记本",
  "category": "电子产品",
  "brand": "联想",
  "price": 12999,
  "cost": 9000,
  "unit": "台",
  "stockQuantity": 50,
  "minStockLevel": 10,
  "status": "active"
}
```

### 5.2 测试流程

1. **登录测试**: 访问 http://localhost:5173/login，使用创建的管理员账号登录
2. **产品列表**: 查看产品列表，测试搜索、筛选、分页功能
3. **创建产品**: 测试产品创建功能
4. **编辑产品**: 测试产品编辑功能
5. **删除产品**: 测试产品删除功能
6. **权限测试**: 使用不同角色的用户测试权限控制

---

## 总结

### 本文档解决的所有问题：

✅ **修复了 database.config.ts 的 timezone 报错**  
✅ **补全了所有缺失的 DTO 文件**  
✅ **添加了 @nestjs/mapped-types 依赖**  
✅ **修复了 JWT Strategy 的类型问题**  
✅ **补全了 auth.service.ts 的 validateUser 方法**  
✅ **创建了 roles.decorator.ts 文件**  
✅ **修复了 roles.guard.ts 的类型警告**  
✅ **指定了 Tailwind CSS v3 版本避免初始化问题**  
✅ **补全了完整的产品管理模块（第三阶段）**

### 核心知识点总结：

**后端 (Nest.js)**
- 依赖注入 (DI)
- 装饰器模式
- TypeORM CRUD 操作
- JWT 认证与授权
- RBAC 权限控制
- 守卫 (Guards)
- 拦截器 (Interceptors)
- DTO 数据验证

**前端 (React)**
- React Router v6 路由管理
- Zustand 状态管理
- React Query 数据请求
- Ant Design UI 组件
- Tailwind CSS 样式
- 表单验证与提交
- 分页与筛选

**全栈整合**
- JWT Token 认证流程
- RESTful API 设计
- 前后端数据交互
- 错误处理
- 权限控制

### 下一步扩展建议：

1. **添加更多业务模块**: 库存管理、采购管理、销售订单
2. **实现文件上传**: 产品图片上传功能
3. **数据可视化**: 使用 ECharts 添加数据统计图表
4. **导出功能**: Excel 数据导出
5. **实时通知**: WebSocket 实现实时消息推送
6. **单元测试**: Jest 测试用例编写
7. **部署上线**: Docker 部署、Nginx 配置

---

**恭喜你！** 🎉 现在你已经有了一个完整的、可运行的企业级 ERP 系统基础框架！





## 核心修改总结（快速版）

### 后端必改的 8 处（否则报错）：

1. **安装依赖**: `pnpm install @nestjs/mapped-types`
2. **database.config.ts**: 删除 `timezone: '+08:00',`
3. **新建**: `users/dto/create-user.dto.ts`
4. **新建**: `users/dto/update-user.dto.ts`
5. **新建**: `auth/dto/login.dto.ts`
6. **新建**: `common/decorators/roles.decorator.ts`
7. **jwt.strategy.ts**: `get('JWT_SECRET')` → `get<string>('JWT_SECRET')`
8. **auth.service.ts**: 添加 `validateUser()` 方法

### 产品模块（6个新文件）：

1. `products/entities/product.entity.ts`
2. `products/dto/create-product.dto.ts`
3. `products/dto/update-product.dto.ts`
4. `products/dto/query-product.dto.ts`
5. `products/products.service.ts`
6. `products/products.controller.ts`
7. `products/products.module.ts`
8. **app.module.ts**: 导入 `ProductsModule`

### 前端必改的 6 处：

1. **重装依赖**: `pnpm add -D tailwindcss@^3`（如果装了v4）
2. **新建**: `api/products.ts`
3. **新建**: `pages/Products/ProductList.tsx`
4. **新建**: `pages/Products/ProductForm.tsx`
5. **router/index.tsx**: 添加 3 条产品路由
6. **layouts/Layout.tsx**: 添加产品菜单项
