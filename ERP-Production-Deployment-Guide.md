# SmartERP 生产环境部署实战指南

> **从零到上线 - 完整的云服务器部署流程**

---

## 📋 目录

1. [云服务器选购](#1-云服务器选购)
2. [域名购买与备案](#2-域名购买与备案)
3. [服务器初始化配置](#3-服务器初始化配置)
4. [安装必备软件](#4-安装必备软件)
5. [部署数据库](#5-部署数据库)
6. [部署后端应用](#6-部署后端应用)
7. [部署前端应用](#7-部署前端应用)
8. [域名解析与SSL](#8-域名解析与ssl)
9. [监控与维护](#9-监控与维护)
10. [常见问题排查](#10-常见问题排查)

---

## 1. 云服务器选购

### 推荐配置 (入门级)

**最低配置** (学习/演示项目):
- CPU: 2核
- 内存: 4GB
- 硬盘: 40GB SSD
- 带宽: 5Mbps
- 操作系统: Ubuntu 22.04 LTS / CentOS 7.9
- **预算**: ¥100-150/月

**推荐配置** (小型生产环境):
- CPU: 4核
- 内存: 8GB
- 硬盘: 80GB SSD
- 带宽: 10Mbps
- 操作系统: Ubuntu 22.04 LTS
- **预算**: ¥300-400/月

### 云服务商推荐

#### 国内服务商 (需要备案)

**1. 阿里云 (推荐)**
- 链接: https://www.aliyun.com
- 优势: 稳定性好,文档完善,学生优惠
- 新人优惠: 首年99元起
- 备案: 需要,约15个工作日

**2. 腾讯云**
- 链接: https://cloud.tencent.com
- 优势: 价格便宜,活动多
- 新人优惠: 首年95元起
- 备案: 需要,约15个工作日

**3. 华为云**
- 链接: https://www.huaweicloud.com
- 优势: 稳定性好
- 新人优惠: 首年110元起
- 备案: 需要

#### 海外服务商 (免备案,适合快速上线)

**1. Vultr (推荐新手)**
- 链接: https://www.vultr.com
- 优势: 按小时计费,随时删除
- 价格: $6/月起 (约¥45/月)
- 地区: 东京/新加坡 (中国访问速度快)
- 备案: 不需要 ✅
- 支付: 支持支付宝

**2. DigitalOcean**
- 链接: https://www.digitalocean.com
- 价格: $6/月起
- 地区: 新加坡机房
- 备案: 不需要 ✅

**3. 搬瓦工 (BandwagonHost)**
- 链接: https://bwh81.net
- 优势: 中国优化线路,速度快
- 价格: ¥169/年起
- 备案: 不需要 ✅

### 购买建议

**方案A: 快速上线体验 (推荐初学者)**
- 服务商: Vultr / DigitalOcean
- 优势: 免备案,按小时计费,随时可删
- 适合: 学习测试,快速演示
- **总成本**: ~¥50/月

**方案B: 正式上线 (推荐长期使用)**
- 服务商: 阿里云 / 腾讯云
- 优势: 国内访问快,稳定性好
- 适合: 正式项目,求职展示
- **总成本**: ~¥150/月 (含域名+服务器)

---

## 2. 域名购买与备案

### 域名选择建议

**推荐域名后缀**:
- `.com` - 最流行,国际通用 (¥55-60/年)
- `.cn` - 中国域名,需要实名 (¥29/年)
- `.xyz` - 新兴后缀,便宜 (¥8-15/年)
- `.tech` - 科技感,适合技术项目 (¥45/年)

**域名示例**:
```
smart-erp.com
my-erp-demo.tech
erp-system.xyz
你的名字-erp.com (个人品牌)
```

### 域名注册商

**国内注册商** (需要实名认证):
1. **阿里云万网** - https://wanwang.aliyun.com
   - 价格适中,管理方便
   - 如果买阿里云服务器,建议在这里买域名

2. **腾讯云DNSPod** - https://dnspod.cloud.tencent.com
   - 价格便宜,有时有活动

3. **西部数码** - https://www.west.cn
   - 老牌域名商

**海外注册商** (免实名):
1. **Namesilo** - https://www.namesilo.com
   - 价格便宜,送隐私保护
   - 支持支付宝

2. **Namecheap** - https://www.namecheap.com
   - 界面友好,续费价格稳定

### 备案流程 (仅国内服务器)

**如果使用国内服务器(阿里云/腾讯云),必须备案**

#### 备案准备材料
1. 身份证正反面照片
2. 幕布照片 (服务商提供或快递)
3. 手持身份证照片
4. 域名证书 (域名商提供)
5. 服务器信息 (服务商后台获取)

#### 备案步骤 (以阿里云为例)
```
1. 登录阿里云备案系统
   https://beian.aliyun.com

2. 填写主体信息
   - 个人备案: 填写个人信息
   - 企业备案: 需要营业执照

3. 填写网站信息
   - 网站名称: "智能ERP管理系统"
   - 网站内容: 选择"其他"
   - 网站说明: "个人学习项目,企业资源管理系统"

4. 上传资料
   - 上传准备好的照片

5. 等待初审 (1-2个工作日)

6. 通过后拍摄幕布照片

7. 提交管局审核 (10-20个工作日)

8. 备案完成,获得备案号
```

**备案时间**: 15-20个工作日
**费用**: 免费

**⚠️ 备案期间网站不能访问!**

---

## 3. 服务器初始化配置

### 3.1 连接服务器

**Windows用户 - 使用 PowerShell 或安装 XShell**

```powershell
# 使用 PowerShell SSH (Windows 10+)
ssh root@你的服务器IP

# 首次连接会询问是否信任,输入 yes
# 然后输入服务器密码
```

**Mac/Linux用户 - 使用终端**

```bash
ssh root@你的服务器IP
```

**推荐工具**:
- Windows: MobaXterm (免费) / XShell (学生免费)
- Mac: iTerm2
- 跨平台: Termius

### 3.2 创建新用户 (安全最佳实践)

```bash
# 创建新用户
adduser deploy

# 设置密码 (输入两次)
# 其他信息可以直接回车跳过

# 添加到 sudo 组
usermod -aG sudo deploy

# 切换到新用户
su - deploy

# 测试 sudo 权限
sudo apt update
```

### 3.3 配置 SSH 密钥登录 (更安全)

**在本地电脑生成 SSH 密钥**:

```bash
# Mac/Linux
ssh-keygen -t rsa -b 4096 -C "your_email@example.com"

# 一路回车,使用默认路径
# 密钥生成在 ~/.ssh/id_rsa (私钥) 和 ~/.ssh/id_rsa.pub (公钥)
```

**Windows PowerShell**:
```powershell
ssh-keygen -t rsa -b 4096
```

**复制公钥到服务器**:

```bash
# 方法1: 使用 ssh-copy-id (推荐)
ssh-copy-id deploy@你的服务器IP

# 方法2: 手动复制
# 查看本地公钥
cat ~/.ssh/id_rsa.pub

# 登录服务器,创建 .ssh 目录
mkdir -p ~/.ssh
chmod 700 ~/.ssh

# 将公钥内容添加到 authorized_keys
nano ~/.ssh/authorized_keys
# 粘贴公钥内容,保存退出

# 设置权限
chmod 600 ~/.ssh/authorized_keys
```

**测试密钥登录**:
```bash
# 退出服务器
exit

# 使用密钥重新登录 (应该不需要密码)
ssh deploy@你的服务器IP
```

### 3.4 配置防火墙

```bash
# 启用防火墙
sudo ufw enable

# 允许 SSH (重要! 否则会断开连接)
sudo ufw allow 22/tcp

# 允许 HTTP
sudo ufw allow 80/tcp

# 允许 HTTPS
sudo ufw allow 443/tcp

# 允许后端 API 端口 (可选,如果 Nginx 代理就不需要)
sudo ufw allow 3000/tcp

# 查看状态
sudo ufw status
```

### 3.5 更新系统

```bash
# Ubuntu/Debian
sudo apt update
sudo apt upgrade -y

# CentOS
sudo yum update -y
```

---

## 4. 安装必备软件

### 4.1 安装 Node.js

**推荐使用 nvm 管理 Node 版本**:

```bash
# 安装 nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# 重新加载配置
source ~/.bashrc

# 验证安装
nvm --version

# 安装 Node.js 18
nvm install 18

# 设置默认版本
nvm use 18
nvm alias default 18

# 验证
node -v  # 应该显示 v18.x.x
npm -v
```

### 4.2 安装 pnpm

```bash
npm install -g pnpm

# 验证
pnpm -v
```

### 4.3 安装 PM2

```bash
npm install -g pm2

# 验证
pm2 -v
```

### 4.4 安装 Docker

```bash
# 安装 Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# 将当前用户添加到 docker 组
sudo usermod -aG docker $USER

# 退出并重新登录,使组权限生效
exit
# 重新 ssh 登录

# 验证
docker --version

# 安装 Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# 验证
docker-compose --version
```

### 4.5 安装 Git

```bash
sudo apt install git -y

# 配置 Git
git config --global user.name "Your Name"
git config --global user.email "your_email@example.com"

# 验证
git --version
```

### 4.6 安装 Nginx

```bash
sudo apt install nginx -y

# 启动 Nginx
sudo systemctl start nginx
sudo systemctl enable nginx

# 验证
sudo systemctl status nginx

# 测试 - 在浏览器访问 http://你的服务器IP
# 应该看到 Nginx 默认页面
```

---

## 5. 部署数据库

### 方案A: 使用 Docker 部署 (推荐)

**创建 docker-compose.yml**:

```bash
# 创建项目目录
mkdir -p /home/deploy/smart-erp
cd /home/deploy/smart-erp

# 创建 docker-compose.yml
nano docker-compose.yml
```

**docker-compose.yml 内容**:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    container_name: erp-postgres
    restart: always
    environment:
      POSTGRES_USER: erp_user
      POSTGRES_PASSWORD: 你的超强密码_改成复杂的
      POSTGRES_DB: erp_db
    ports:
      - "127.0.0.1:5432:5432"  # 只绑定本地,更安全
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - erp-network

  redis:
    image: redis:7-alpine
    container_name: erp-redis
    restart: always
    command: redis-server --requirepass 你的Redis密码_改成复杂的
    ports:
      - "127.0.0.1:6379:6379"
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

**启动数据库**:

```bash
# 启动
docker-compose up -d

# 查看状态
docker-compose ps

# 查看日志
docker-compose logs -f
```

**验证数据库连接**:

```bash
# 测试 PostgreSQL
docker exec -it erp-postgres psql -U erp_user -d erp_db

# 在 psql 中执行
\l  # 列出数据库
\q  # 退出

# 测试 Redis
docker exec -it erp-redis redis-cli
# 输入: AUTH 你的Redis密码
# 输入: PING
# 应该返回: PONG
# 输入: exit
```

### 方案B: 直接安装 (不推荐,但提供方法)

<details>
<summary>点击展开 PostgreSQL 直接安装方法</summary>

```bash
# 安装 PostgreSQL
sudo apt install postgresql postgresql-contrib -y

# 启动服务
sudo systemctl start postgresql
sudo systemctl enable postgresql

# 切换到 postgres 用户
sudo -i -u postgres

# 创建数据库和用户
psql
CREATE USER erp_user WITH PASSWORD '你的密码';
CREATE DATABASE erp_db OWNER erp_user;
GRANT ALL PRIVILEGES ON DATABASE erp_db TO erp_user;
\q
exit
```
</details>

---

## 6. 部署后端应用

### 6.1 上传代码到服务器

**方法1: 使用 Git (推荐)**

```bash
# 在服务器上
cd /home/deploy
git clone https://github.com/你的用户名/smart-erp.git
cd smart-erp/server
```

**方法2: 使用 SCP/SFTP 上传**

```bash
# 在本地电脑
# 先在本地打包
cd smart-erp/server
tar -czf server.tar.gz .

# 上传到服务器
scp server.tar.gz deploy@你的服务器IP:/home/deploy/

# 在服务器上解压
ssh deploy@你的服务器IP
cd /home/deploy
mkdir -p smart-erp/server
tar -xzf server.tar.gz -C smart-erp/server
```

### 6.2 配置环境变量

```bash
cd /home/deploy/smart-erp/server

# 创建 .env 文件
nano .env
```

**.env 文件内容**:

```env
# Application
NODE_ENV=production
PORT=3000
API_PREFIX=api/v1

# Frontend URL (后面配置域名后修改)
FRONTEND_URL=http://你的域名.com

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=erp_user
DB_PASSWORD=你在docker-compose.yml中设置的密码
DB_DATABASE=erp_db

# JWT (生成一个随机的强密钥)
JWT_SECRET=生成一个超级复杂的随机字符串至少32位
JWT_EXPIRES_IN=7d

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=你在docker-compose.yml中设置的Redis密码

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads
```

**生成随机 JWT_SECRET**:

```bash
# 在服务器上执行
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
# 将输出的字符串复制到 JWT_SECRET
```

### 6.3 安装依赖并构建

```bash
cd /home/deploy/smart-erp/server

# 安装依赖
pnpm install --frozen-lockfile

# 构建
pnpm run build

# 验证构建结果
ls -la dist/
```

### 6.4 使用 PM2 启动应用

**创建 ecosystem.config.js**:

```bash
nano ecosystem.config.js
```

**ecosystem.config.js 内容**:

```javascript
module.exports = {
  apps: [
    {
      name: 'smart-erp-api',
      script: './dist/main.js',
      instances: 2,  // 使用2个进程 (根据服务器核心数调整)
      exec_mode: 'cluster',
      env_production: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
      error_file: './logs/err.log',
      out_file: './logs/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
      merge_logs: true,
      autorestart: true,
      max_memory_restart: '500M',
    },
  ],
};
```

**启动应用**:

```bash
# 创建日志目录
mkdir -p logs

# 启动应用
pm2 start ecosystem.config.js --env production

# 查看状态
pm2 status

# 查看日志
pm2 logs

# 保存 PM2 配置
pm2 save

# 设置开机自启
pm2 startup
# 按照提示执行显示的命令
```

**测试后端 API**:

```bash
# 在服务器上测试
curl http://localhost:3000/api/v1/health

# 应该返回健康检查信息
```

---

## 7. 部署前端应用

### 7.1 本地构建前端 (推荐)

**在本地电脑操作**:

```bash
cd smart-erp/client

# 修改 .env.production
nano .env.production
```

**.env.production 内容**:

```env
VITE_API_URL=https://你的域名.com/api/v1
```

```bash
# 构建
pnpm run build

# 打包构建产物
cd dist
tar -czf dist.tar.gz .

# 上传到服务器
scp dist.tar.gz deploy@你的服务器IP:/home/deploy/
```

### 7.2 在服务器上部署

```bash
# 在服务器上
cd /home/deploy

# 创建前端目录
sudo mkdir -p /var/www/smart-erp

# 解压
sudo tar -xzf dist.tar.gz -C /var/www/smart-erp/

# 设置权限
sudo chown -R www-data:www-data /var/www/smart-erp
sudo chmod -R 755 /var/www/smart-erp
```

---

## 8. 域名解析与SSL

### 8.1 配置域名解析

**登录你的域名管理后台 (如阿里云/Namesilo)**

添加 DNS 记录:

```
类型: A
主机记录: @  (或 www)
记录值: 你的服务器IP
TTL: 600 (10分钟)
```

**等待 DNS 生效** (5-30分钟):

```bash
# 测试 DNS 是否生效
ping 你的域名.com

# 或使用 nslookup
nslookup 你的域名.com
```

### 8.2 配置 Nginx

```bash
# 创建 Nginx 配置文件
sudo nano /etc/nginx/sites-available/smart-erp
```

**Nginx 配置内容** (先不配置 SSL):

```nginx
server {
    listen 80;
    server_name 你的域名.com www.你的域名.com;

    # 前端静态文件
    location / {
        root /var/www/smart-erp;
        try_files $uri $uri/ /index.html;
        
        # 缓存策略
        location ~* \.(jpg|jpeg|png|gif|ico|css|js|svg|woff|woff2|ttf)$ {
            expires 7d;
            add_header Cache-Control "public, immutable";
        }
    }

    # 后端 API 代理
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        
        # WebSocket 支持
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        
        # 请求头
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        proxy_cache_bypass $http_upgrade;
        
        # 超时设置
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Gzip 压缩
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_comp_level 6;
    gzip_types text/plain text/css text/xml text/javascript 
               application/x-javascript application/xml+rss 
               application/json application/javascript image/svg+xml;

    # 安全头
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # 日志
    access_log /var/log/nginx/smart-erp-access.log;
    error_log /var/log/nginx/smart-erp-error.log;
}
```

**启用配置**:

```bash
# 创建软链接
sudo ln -s /etc/nginx/sites-available/smart-erp /etc/nginx/sites-enabled/

# 删除默认配置
sudo rm /etc/nginx/sites-enabled/default

# 测试配置
sudo nginx -t

# 重启 Nginx
sudo systemctl restart nginx
```

**测试网站** - 访问 http://你的域名.com

### 8.3 配置 SSL 证书 (Let's Encrypt)

```bash
# 安装 Certbot
sudo apt install certbot python3-certbot-nginx -y

# 自动配置 SSL
sudo certbot --nginx -d 你的域名.com -d www.你的域名.com

# 按提示操作:
# 1. 输入邮箱
# 2. 同意服务条款 (输入 Y)
# 3. 是否接收邮件 (随意)
# 4. 选择重定向 HTTP 到 HTTPS (输入 2)
```

**测试 SSL**:
- 访问 https://你的域名.com
- 应该看到锁标志 🔒

**设置自动续期**:

```bash
# 测试续期
sudo certbot renew --dry-run

# Certbot 会自动添加 cron 任务
# 查看自动续期任务
sudo systemctl status certbot.timer
```

---

## 9. 监控与维护

### 9.1 配置 PM2 监控

```bash
# 实时监控
pm2 monit

# 查看日志
pm2 logs

# 查看详细信息
pm2 show smart-erp-api

# 重启应用
pm2 restart smart-erp-api

# 停止应用
pm2 stop smart-erp-api
```

### 9.2 设置数据库备份

**创建备份脚本**:

```bash
mkdir -p /home/deploy/backups
nano /home/deploy/backups/backup-db.sh
```

**backup-db.sh 内容**:

```bash
#!/bin/bash

BACKUP_DIR="/home/deploy/backups"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="$BACKUP_DIR/erp_backup_$TIMESTAMP.sql.gz"

# 使用 Docker 备份数据库
docker exec erp-postgres pg_dump -U erp_user erp_db | gzip > $BACKUP_FILE

# 保留最近 7 天的备份
find $BACKUP_DIR -name "erp_backup_*.sql.gz" -mtime +7 -delete

echo "Backup completed: $BACKUP_FILE"
```

**设置权限和定时任务**:

```bash
# 设置执行权限
chmod +x /home/deploy/backups/backup-db.sh

# 测试备份脚本
/home/deploy/backups/backup-db.sh

# 设置定时任务 (每天凌晨 3 点备份)
crontab -e

# 添加这一行:
0 3 * * * /home/deploy/backups/backup-db.sh >> /home/deploy/backups/backup.log 2>&1
```

### 9.3 监控磁盘空间

```bash
# 查看磁盘使用情况
df -h

# 查看目录大小
du -sh /home/deploy/*

# 清理 Docker 无用镜像
docker system prune -a --volumes
```

### 9.4 查看系统资源

```bash
# 实时查看系统资源
htop

# 如果没有 htop,安装它
sudo apt install htop -y

# 查看内存使用
free -h

# 查看 CPU 信息
lscpu
```

---

## 10. 常见问题排查

### 问题 1: 网站无法访问

**排查步骤**:

```bash
# 1. 检查 Nginx 状态
sudo systemctl status nginx

# 2. 检查 Nginx 配置
sudo nginx -t

# 3. 查看 Nginx 错误日志
sudo tail -f /var/log/nginx/error.log

# 4. 检查防火墙
sudo ufw status

# 5. 检查端口占用
sudo netstat -tlnp | grep :80
sudo netstat -tlnp | grep :443
```

### 问题 2: 后端 API 无响应

**排查步骤**:

```bash
# 1. 检查 PM2 状态
pm2 status

# 2. 查看应用日志
pm2 logs smart-erp-api --lines 100

# 3. 检查后端端口
curl http://localhost:3000/api/v1/health

# 4. 重启应用
pm2 restart smart-erp-api
```

### 问题 3: 数据库连接失败

**排查步骤**:

```bash
# 1. 检查 Docker 容器状态
docker ps

# 2. 查看数据库日志
docker logs erp-postgres

# 3. 测试数据库连接
docker exec -it erp-postgres psql -U erp_user -d erp_db

# 4. 检查 .env 文件配置
cat /home/deploy/smart-erp/server/.env | grep DB_

# 5. 重启数据库容器
docker-compose restart postgres
```

### 问题 4: SSL 证书问题

**排查步骤**:

```bash
# 1. 检查证书状态
sudo certbot certificates

# 2. 手动续期
sudo certbot renew

# 3. 查看 Certbot 日志
sudo tail -f /var/log/letsencrypt/letsencrypt.log

# 4. 重新申请证书
sudo certbot --nginx -d 你的域名.com --force-renewal
```

### 问题 5: 前端页面空白

**排查步骤**:

```bash
# 1. 检查前端文件是否存在
ls -la /var/www/smart-erp/

# 2. 检查文件权限
ls -l /var/www/smart-erp/index.html

# 3. 查看浏览器控制台错误
# 按 F12 打开开发者工具

# 4. 检查 API 地址配置
# 查看 /var/www/smart-erp/assets/*.js 中的 API 地址

# 5. 清除浏览器缓存,强制刷新 (Ctrl+Shift+R)
```

### 问题 6: 内存不足

```bash
# 1. 查看内存使用
free -h

# 2. 减少 PM2 实例数
pm2 scale smart-erp-api 1

# 3. 重启 PM2
pm2 restart all

# 4. 配置 swap (交换空间)
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile

# 永久启用 swap
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

---

## 📋 部署检查清单

部署完成后,逐项检查:

- [ ] 服务器可以正常 SSH 登录
- [ ] 防火墙已配置 (80, 443, 22 端口开放)
- [ ] Docker 和 Docker Compose 安装成功
- [ ] PostgreSQL 和 Redis 容器运行正常
- [ ] 后端应用通过 PM2 启动成功
- [ ] 前端文件部署到 /var/www/smart-erp
- [ ] Nginx 配置正确,服务运行正常
- [ ] 域名 DNS 解析生效
- [ ] 可以通过域名访问网站 (HTTP)
- [ ] SSL 证书配置成功 (HTTPS)
- [ ] 可以正常登录系统
- [ ] API 接口正常工作
- [ ] 数据库备份脚本配置完成
- [ ] PM2 开机自启配置完成

---

## 💰 成本估算

### 方案 A: 快速上线 (海外服务器)

| 项目 | 费用 | 周期 |
|------|------|------|
| Vultr 服务器 (2核4G) | ¥45 | 月 |
| Namesilo 域名 (.com) | ¥60 | 年 (首年) |
| **首月成本** | **¥105** | - |
| **年度成本** | **¥600** | - |

### 方案 B: 国内服务器

| 项目 | 费用 | 周期 |
|------|------|------|
| 阿里云服务器 (2核4G) | ¥99 | 年 (新人) |
| 阿里云域名 (.com) | ¥55 | 年 |
| 备案费用 | ¥0 | - |
| **首年成本** | **¥154** | - |
| **续费成本** | ~¥300/年 | - |

---

## 🎯 部署后优化建议

### 1. 性能优化
- 启用 Redis 缓存
- 配置 CDN 加速静态资源
- 开启 Gzip 压缩
- 图片压缩优化

### 2. 安全加固
- 定期更新系统和软件
- 配置 fail2ban 防止暴力破解
- 定期备份数据
- 使用强密码

### 3. 监控告警
- 配置服务器监控 (阿里云自带)
- 配置错误日志告警
- 设置磁盘空间告警

---

## 📚 常用命令速查

```bash
# PM2
pm2 list                    # 查看所有应用
pm2 restart app_name        # 重启应用
pm2 logs app_name           # 查看日志
pm2 monit                   # 实时监控

# Docker
docker ps                   # 查看运行中的容器
docker logs container_name  # 查看容器日志
docker-compose restart      # 重启所有容器

# Nginx
sudo systemctl restart nginx    # 重启 Nginx
sudo nginx -t                   # 测试配置
sudo tail -f /var/log/nginx/error.log  # 查看错误日志

# 系统
df -h                       # 查看磁盘空间
free -h                     # 查看内存
htop                        # 系统监控
```

---

## 🎓 下一步学习

完成基础部署后,可以继续学习:

1. **CI/CD 自动部署**
   - GitHub Actions 自动部署
   - 代码提交自动更新生产环境

2. **负载均衡**
   - 多服务器部署
   - Nginx 负载均衡配置

3. **高可用方案**
   - 主从数据库
   - Redis 集群
   - 容器编排 (Kubernetes)

4. **监控体系**
   - Prometheus + Grafana
   - 日志分析 (ELK Stack)

---

## 📞 需要帮助?

部署过程中遇到问题:
1. 查看本文档的"常见问题排查"章节
2. 查看应用和系统日志
3. 搜索具体错误信息
4. 记录问题现象和错误日志,寻求帮助

祝你部署顺利! 🚀

---

**文档版本**: v1.0  
**最后更新**: 2025年11月  
**适用系统**: Ubuntu 22.04 LTS  
**预计部署时间**: 2-4小时
