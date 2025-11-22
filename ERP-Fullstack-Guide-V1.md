# 企业级ERP系统全栈开发指南
## React + Nest.js 完整实战项目

---

## 项目概述

**项目名称**: SmartERP - 智能企业资源管理系统

**核心功能模块**:
- 用户认证与权限管理(RBAC)
- 组织架构管理
- 采购管理
- 库存管理
- 销售订单管理
- 财务报表
- 数据大屏

**技术特点**:
- 微服务架构思想
- 完整的CRUD操作
- 复杂的多表关联查询
- 事务处理
- 文件上传
- 实时通知
- 数据导出
- 性能优化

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
- **CSS**: Tailwind CSS + CSS Modules

### DevOps
- **容器化**: Docker + Docker Compose
- **CI/CD**: GitHub Actions
- **部署**: PM2 / Docker
- **反向代理**: Nginx
- **监控**: (可选) Prometheus + Grafana

---

## 第一阶段: 环境准备

### 1.1 安装必备软件

```bash
# 检查 Node.js 版本 (需要 18.x 或以上)
node -v

# 检查 pnpm (推荐使用)
npm install -g pnpm

# 安装 Nest CLI
pnpm install -g @nestjs/cli

# 安装 Docker Desktop (用于 PostgreSQL 和 Redis)
# macOS: https://www.docker.com/products/docker-desktop
# Windows: https://www.docker.com/products/docker-desktop
# Linux: sudo apt-get install docker.io docker-compose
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

# 安装依赖
pnpm install @nestjs/typeorm typeorm pg
pnpm install @nestjs/config
pnpm install @nestjs/jwt @nestjs/passport passport passport-jwt
pnpm install @nestjs/swagger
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
# 在 server/src 目录下创建模块结构
mkdir -p config database common/decorators common/filters common/guards common/interceptors common/pipes
mkdir -p modules/auth modules/users modules/roles modules/organizations
mkdir -p modules/products modules/inventory modules/purchase modules/sales modules/finance
```

### 2.3 配置数据库连接

**知识点讲解: TypeORM配置**

TypeORM是一个ORM(对象关系映射)框架,类似前端的状态管理,但它管理的是数据库操作。主要概念:
- **Entity(实体)**: 对应数据库表,类似前端的数据模型
- **Repository(仓库)**: 操作Entity的接口,类似前端的API Service
- **Relations(关系)**: 表之间的关联,如一对多、多对多

创建 `src/config/database.config.ts`:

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
  synchronize: configService.get('NODE_ENV') !== 'production', // 生产环境务必关闭
  logging: configService.get('NODE_ENV') === 'development',
  autoLoadEntities: true,
  timezone: '+08:00',
});
```

创建 `.env` 文件:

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

修改 `src/app.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { getDatabaseConfig } from './config/database.config';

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
  ],
})
export class AppModule {}
```

### 2.4 创建用户认证模块

**知识点讲解: JWT认证流程**

JWT认证类似前端的Token管理:
1. 用户登录 → 后端验证 → 签发Token
2. 前端存储Token → 每次请求携带Token
3. 后端验证Token → 允许/拒绝访问

这就像你前端做的路由守卫,但在后端实现。

#### 2.4.1 创建用户实体

创建 `src/modules/users/entities/user.entity.ts`:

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
  @Exclude() // 序列化时排除密码字段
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

#### 2.4.2 创建角色实体

创建 `src/modules/roles/entities/role.entity.ts`:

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
  permissions: string[]; // ['user:read', 'user:write', 'product:read']

  @ManyToMany(() => User, (user) => user.roles)
  users: User[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

#### 2.4.3 创建组织实体

创建 `src/modules/organizations/entities/organization.entity.ts`:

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

#### 2.4.4 创建用户DTO

**知识点讲解: DTO (Data Transfer Object)**

DTO类似前端的接口类型定义(TypeScript Interface),但它还包含验证逻辑。
前端用Zod或Yup验证表单,后端用class-validator验证请求数据。

创建 `src/modules/users/dto/create-user.dto.ts`:

```typescript
import {
  IsString,
  IsEmail,
  MinLength,
  MaxLength,
  IsOptional,
  IsArray,
  IsUUID,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({ example: 'john_doe', description: '用户名' })
  @IsString()
  @MinLength(3)
  @MaxLength(50)
  username: string;

  @ApiProperty({ example: 'john@example.com', description: '邮箱' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'password123', description: '密码' })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: 'John Doe', description: '全名' })
  @IsString()
  @MaxLength(50)
  fullName: string;

  @ApiProperty({ example: '13800138000', required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ type: [String], required: false, description: '角色ID列表' })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  roleIds?: string[];

  @ApiProperty({ required: false, description: '组织ID' })
  @IsOptional()
  @IsUUID()
  organizationId?: string;
}
```

创建 `src/modules/auth/dto/login.dto.ts`:

```typescript
import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'admin', description: '用户名或邮箱' })
  @IsString()
  usernameOrEmail: string;

  @ApiProperty({ example: 'admin123', description: '密码' })
  @IsString()
  @MinLength(6)
  password: string;
}
```

#### 2.4.5 创建用户服务

**知识点讲解: Service层**

Service层是业务逻辑层,类似前端的自定义Hooks或工具函数。
它负责处理业务逻辑,调用Repository操作数据库。

创建 `src/modules/users/users.service.ts`:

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
    // 检查用户名是否已存在
    const existingUser = await this.usersRepository.findOne({
      where: [
        { username: createUserDto.username },
        { email: createUserDto.email },
      ],
    });

    if (existingUser) {
      throw new ConflictException('用户名或邮箱已存在');
    }

    // 加密密码
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    // 创建用户实例
    const user = this.usersRepository.create({
      ...createUserDto,
      password: hashedPassword,
    });

    // 处理角色关联
    if (createUserDto.roleIds && createUserDto.roleIds.length > 0) {
      const roles = await this.rolesRepository.findBy({
        id: In(createUserDto.roleIds),
      });
      user.roles = roles;
    }

    // 处理组织关联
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

    // 如果要更新密码,需要加密
    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    // 更新角色
    if (updateUserDto.roleIds) {
      const roles = await this.rolesRepository.findBy({
        id: In(updateUserDto.roleIds),
      });
      user.roles = roles;
    }

    // 更新组织
    if (updateUserDto.organizationId) {
      const org = await this.orgsRepository.findOne({
        where: { id: updateUserDto.organizationId },
      });
      user.organization = org;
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

#### 2.4.6 创建认证服务

创建 `src/modules/auth/auth.service.ts`:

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
    // 查找用户
    let user = await this.usersService.findByUsername(
      loginDto.usernameOrEmail,
    );

    if (!user) {
      user = await this.usersService.findByEmail(loginDto.usernameOrEmail);
    }

    if (!user) {
      throw new UnauthorizedException('用户名或密码错误');
    }

    // 验证密码
    const isPasswordValid = await this.usersService.validatePassword(
      loginDto.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('用户名或密码错误');
    }

    // 检查用户是否激活
    if (!user.isActive) {
      throw new UnauthorizedException('用户已被禁用');
    }

    // 生成JWT
    const payload = {
      sub: user.id,
      username: user.username,
      roles: user.roles.map((role) => role.name),
    };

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
    return await this.usersService.findOne(userId);
  }
}
```

#### 2.4.7 创建JWT策略

**知识点讲解: Passport策略**

Passport策略类似前端的认证拦截器,它会在请求到达控制器之前验证Token。
你可以把它理解为axios的请求拦截器,但功能更强大。

创建 `src/modules/auth/strategies/jwt.strategy.ts`:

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
      secretOrKey: configService.get('JWT_SECRET'),
    });
  }

  async validate(payload: any) {
    const user = await this.authService.validateUser(payload.sub);
    if (!user) {
      throw new UnauthorizedException();
    }
    return user;
  }
}
```

#### 2.4.8 创建认证守卫

创建 `src/common/guards/jwt-auth.guard.ts`:

```typescript
import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
```

创建 `src/common/guards/roles.guard.ts`:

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

    const { user } = context.switchToHttp().getRequest();
    return requiredRoles.some((role) =>
      user.roles?.map((r) => r.name).includes(role),
    );
  }
}
```

创建 `src/common/decorators/roles.decorator.ts`:

```typescript
import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
```

#### 2.4.9 创建控制器

**知识点讲解: Controller层**

Controller层类似前端的路由处理函数,它接收HTTP请求,调用Service处理,返回响应。
你可以把它理解为Express的路由处理器,但Nest用装饰器语法更优雅。

创建 `src/modules/auth/auth.controller.ts`:

```typescript
import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@ApiTags('认证')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '用户登录' })
  async login(@Body() loginDto: LoginDto) {
    return await this.authService.login(loginDto);
  }
}
```

创建 `src/modules/users/users.controller.ts`:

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
  ClassSerializerInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('用户管理')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@UseInterceptors(ClassSerializerInterceptor)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Roles('admin')
  @ApiOperation({ summary: '创建用户' })
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  @ApiOperation({ summary: '获取用户列表' })
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: '获取用户详情' })
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @Roles('admin')
  @ApiOperation({ summary: '更新用户' })
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @Roles('admin')
  @ApiOperation({ summary: '删除用户' })
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}
```

#### 2.4.10 注册模块

创建 `src/modules/users/users.module.ts`:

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

创建 `src/modules/auth/auth.module.ts`:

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
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET'),
        signOptions: {
          expiresIn: configService.get('JWT_EXPIRES_IN', '7d'),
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

在 `src/app.module.ts` 中注册:

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { getDatabaseConfig } from './config/database.config';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';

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
  ],
})
export class AppModule {}
```

### 2.5 配置Swagger文档

修改 `src/main.ts`:

```typescript
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 全局验证管道
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // 自动删除非DTO定义的属性
      forbidNonWhitelisted: true, // 如果有非白名单属性,抛出错误
      transform: true, // 自动转换类型
    }),
  );

  // CORS配置
  app.enableCors({
    origin: 'http://localhost:5173', // 前端地址
    credentials: true,
  });

  // Swagger配置
  const config = new DocumentBuilder()
    .setTitle('SmartERP API')
    .setDescription('企业资源管理系统API文档')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document);

  await app.listen(3000);
  console.log(`
    🚀 服务启动成功!
    📝 API文档: http://localhost:3000/api-docs
    🔌 API地址: http://localhost:3000
  `);
}
bootstrap();
```

### 2.6 创建初始化数据脚本

创建 `src/database/seeds/init-data.ts`:

```typescript
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Role } from '../../modules/roles/entities/role.entity';
import { User } from '../../modules/users/entities/user.entity';
import { Organization } from '../../modules/organizations/entities/organization.entity';

export async function seedDatabase(dataSource: DataSource) {
  const roleRepo = dataSource.getRepository(Role);
  const userRepo = dataSource.getRepository(User);
  const orgRepo = dataSource.getRepository(Organization);

  // 创建角色
  const adminRole = roleRepo.create({
    name: 'admin',
    description: '系统管理员',
    permissions: ['*:*'],
  });

  const managerRole = roleRepo.create({
    name: 'manager',
    description: '部门经理',
    permissions: [
      'user:read',
      'product:*',
      'inventory:*',
      'purchase:*',
      'sales:*',
    ],
  });

  const userRole = roleRepo.create({
    name: 'user',
    description: '普通用户',
    permissions: ['user:read', 'product:read', 'inventory:read'],
  });

  await roleRepo.save([adminRole, managerRole, userRole]);
  console.log('✅ 角色创建成功');

  // 创建组织
  const rootOrg = orgRepo.create({
    name: '总公司',
    code: 'HQ',
    description: '集团总部',
  });
  await orgRepo.save(rootOrg);

  const salesDept = orgRepo.create({
    name: '销售部',
    code: 'SALES',
    parent: rootOrg,
  });

  const techDept = orgRepo.create({
    name: '技术部',
    code: 'TECH',
    parent: rootOrg,
  });

  await orgRepo.save([salesDept, techDept]);
  console.log('✅ 组织架构创建成功');

  // 创建管理员用户
  const hashedPassword = await bcrypt.hash('admin123', 10);

  const adminUser = userRepo.create({
    username: 'admin',
    email: 'admin@example.com',
    password: hashedPassword,
    fullName: '系统管理员',
    phone: '13800138000',
    roles: [adminRole],
    organization: rootOrg,
  });

  await userRepo.save(adminUser);
  console.log('✅ 管理员用户创建成功');
  console.log('   用户名: admin');
  console.log('   密码: admin123');
}
```

创建 `src/database/seeds/run-seed.ts`:

```typescript
import { DataSource } from 'typeorm';
import { seedDatabase } from './init-data';

const AppDataSource = new DataSource({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'erp_user',
  password: 'erp_pass_2024',
  database: 'erp_db',
  entities: [__dirname + '/../../**/*.entity{.ts,.js}'],
  synchronize: true,
});

async function run() {
  try {
    await AppDataSource.initialize();
    console.log('📦 数据库连接成功');

    await seedDatabase(AppDataSource);
    console.log('🎉 数据初始化完成!');

    await AppDataSource.destroy();
    process.exit(0);
  } catch (error) {
    console.error('❌ 初始化失败:', error);
    process.exit(1);
  }
}

run();
```

在 `package.json` 中添加脚本:

```json
{
  "scripts": {
    "seed": "ts-node src/database/seeds/run-seed.ts"
  }
}
```

运行初始化:

```bash
pnpm run seed
```

### 2.7 测试后端API

启动后端服务:

```bash
pnpm run start:dev
```

访问 http://localhost:3000/api-docs 查看API文档。

使用Postman或curl测试登录:

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "usernameOrEmail": "admin",
    "password": "admin123"
  }'
```

---

## 第三阶段: 业务模块开发

由于文档长度限制,我将核心业务模块(产品、库存、采购、销售)的实现放在后续部分。

这些模块的开发模式与用户模块类似:
1. 创建Entity(数据模型)
2. 创建DTO(数据传输对象)
3. 创建Service(业务逻辑)
4. 创建Controller(API路由)
5. 注册Module

**关键知识点**:
- **事务处理**: 使用 @Transaction() 和 QueryRunner
- **复杂查询**: QueryBuilder + leftJoinAndSelect
- **分页查询**: take() 和 skip()
- **软删除**: @DeleteDateColumn()
- **乐观锁**: @VersionColumn()

我会在下一部分详细讲解这些内容。

---

## 第四阶段: 前端开发 (React)

### 4.1 创建React项目

```bash
# 回到项目根目录
cd ..
pnpm create vite client --template react-ts
cd client
```

### 4.2 安装依赖

```bash
# 核心依赖
pnpm install react-router-dom zustand
pnpm install @tanstack/react-query axios
pnpm install antd @ant-design/icons
pnpm install react-hook-form zod @hookform/resolvers
pnpm install echarts echarts-for-react
pnpm install dayjs

# 开发依赖
pnpm install -D tailwindcss postcss autoprefixer
pnpm install -D @types/node
```

### 4.3 配置Tailwind CSS

```bash
npx tailwindcss init -p
```

配置 `tailwind.config.js`:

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

修改 `src/index.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### 4.4 项目结构

```bash
src/
├── api/              # API请求
├── components/       # 通用组件
├── layouts/          # 布局组件
├── pages/            # 页面组件
├── store/            # 状态管理
├── hooks/            # 自定义Hooks
├── types/            # TypeScript类型
├── utils/            # 工具函数
├── router/           # 路由配置
└── App.tsx
```

### 4.5 配置Axios

创建 `src/api/request.ts`:

```typescript
import axios from 'axios';
import { message } from 'antd';

const request = axios.create({
  baseURL: 'http://localhost:3000',
  timeout: 10000,
});

// 请求拦截器
request.interceptors.request.use(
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

// 响应拦截器
request.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    if (error.response) {
      switch (error.response.status) {
        case 401:
          message.error('未授权,请重新登录');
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
          message.error(error.response.data.message || '请求失败');
      }
    } else {
      message.error('网络错误');
    }
    return Promise.reject(error);
  },
);

export default request;
```

### 4.6 创建API服务

创建 `src/api/auth.ts`:

```typescript
import request from './request';

export interface LoginParams {
  usernameOrEmail: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  user: {
    id: string;
    username: string;
    email: string;
    fullName: string;
    roles: Array<{ name: string }>;
  };
}

export const authApi = {
  login: (data: LoginParams) =>
    request.post<any, LoginResponse>('/auth/login', data),
};
```

### 4.7 状态管理

创建 `src/store/auth.ts`:

```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  roles: Array<{ name: string }>;
}

interface AuthStore {
  token: string | null;
  user: User | null;
  setAuth: (token: string, user: User) => void;
  clearAuth: () => void;
  isAuthenticated: () => boolean;
  hasRole: (role: string) => boolean;
}

export const useAuthStore = create<AuthStore>()(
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

### 4.8 创建登录页面

创建 `src/pages/Login.tsx`:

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

### 4.9 路由配置

创建 `src/router/index.tsx`:

```typescript
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { Login } from '../pages/Login';
import { Layout } from '../layouts/Layout';
import { Dashboard } from '../pages/Dashboard';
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
      // 其他路由...
    ],
  },
]);
```

### 4.10 主布局

创建 `src/layouts/Layout.tsx`:

```typescript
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
```

修改 `src/App.tsx`:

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

---

## 第五阶段: 部署上线

### 5.1 生产环境配置

创建 `server/.env.production`:

```env
NODE_ENV=production
PORT=3000

DB_HOST=your-production-db-host
DB_PORT=5432
DB_USERNAME=your-db-user
DB_PASSWORD=your-db-password
DB_DATABASE=erp_db

JWT_SECRET=your-production-jwt-secret-key-very-long-and-random
JWT_EXPIRES_IN=7d

REDIS_HOST=your-redis-host
REDIS_PORT=6379
```

### 5.2 构建后端

```bash
cd server
pnpm run build
```

### 5.3 构建前端

```bash
cd client
pnpm run build
```

### 5.4 使用PM2部署

```bash
# 安装PM2
pnpm install -g pm2

# 启动后端
cd server
pm2 start dist/main.js --name erp-api

# 使用Nginx托管前端
# 将client/dist目录部署到Nginx
```

创建 `ecosystem.config.js`:

```javascript
module.exports = {
  apps: [
    {
      name: 'erp-api',
      script: './dist/main.js',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
```

### 5.5 Nginx配置

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # 前端
    location / {
        root /var/www/erp/client/dist;
        try_files $uri $uri/ /index.html;
    }

    # 后端API
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## 学习路径建议

### 第一周: 后端基础
1. 完成环境搭建
2. 理解Nest.js核心概念(Module, Controller, Service)
3. 掌握TypeORM基本操作(CRUD)
4. 实现用户认证模块

### 第二周: 后端进阶
1. 学习实体关系(一对多、多对多)
2. 掌握事务处理
3. 实现角色权限系统
4. 完成产品和库存模块

### 第三周: 前端集成
1. 搭建React项目
2. 集成Ant Design
3. 实现登录页面和主布局
4. 对接后端API

### 第四周: 业务开发
1. 完成采购模块
2. 完成销售模块
3. 实现数据大屏
4. 优化性能

---

## 常见问题解决

### 1. 数据库连接失败
```bash
# 检查Docker容器状态
docker ps

# 查看PostgreSQL日志
docker logs erp-postgres

# 重启容器
docker-compose restart
```

### 2. 端口被占用
```bash
# 查找占用端口的进程
lsof -i :3000

# 杀死进程
kill -9 <PID>
```

### 3. TypeORM同步问题
- 开发环境: 设置 `synchronize: true`
- 生产环境: 使用Migration,禁用自动同步

---

## 下一步学习资源

- Nest.js官方文档: https://docs.nestjs.com
- TypeORM文档: https://typeorm.io
- React官方文档: https://react.dev
- Ant Design文档: https://ant.design

---

## 总结

这个项目涵盖了企业级开发的核心知识点:

**后端(Nest.js)**
- 依赖注入(DI)
- 装饰器模式
- ORM操作
- JWT认证
- RBAC权限
- 事务处理
- API文档

**前端(React)**

- 路由管理
- 状态管理
- API请求
- 表单处理
- 数据可视化

这个文档给你提供了完整的实施路径,每一步都是可执行的。建议你按照步骤一步步来,遇到问题随时问我!
