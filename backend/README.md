# 演唱会订票系统后端

基于Go语言开发的演唱会订票后台管理系统后端API。

## 技术栈

- **语言**: Go 1.21+
- **Web框架**: Gin
- **数据库**: MySQL 8.0+
- **ORM**: GORM
- **认证**: JWT
- **日志**: Logrus
- **配置管理**: Viper

## 项目结构

```
backend/
├── main.go                 # 应用入口
├── go.mod                  # Go模块文件
├── configs/                # 配置文件
│   └── config.yaml
├── scripts/                # 数据库脚本
│   └── init_db.sql
├── internal/               # 内部包
│   ├── config/            # 配置管理
│   ├── database/          # 数据库连接
│   ├── middleware/        # 中间件
│   ├── models/            # 数据模型
│   └── handlers/          # 请求处理器
│       ├── auth/          # 认证相关
│       ├── user/          # 用户管理
│       ├── concert/       # 演唱会管理
│       ├── venue/         # 场馆管理
│       ├── order/         # 订单管理
│       └── ticket/        # 票务管理
└── README.md
```

## 功能特性

### 用户管理
- 用户登录认证
- 用户CRUD操作
- 角色权限管理 (admin/manager/staff)

### 演唱会管理
- 演唱会信息管理
- 演唱会状态管理
- 座位配置管理

### 场馆管理
- 场馆信息管理
- 场馆容量管理

### 订单管理
- 订单创建和管理
- 支付状态跟踪
- 订单状态更新

### 票务管理
- 票务生成和验证
- 座位状态管理
- 票务使用记录

## 安装和运行

### 1. 环境要求

- Go 1.21+
- MySQL 8.0+

### 2. 安装依赖

```bash
cd backend
go mod tidy
```

### 3. 配置数据库

1. 创建MySQL数据库：
```sql
CREATE DATABASE concert_ticket_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. 修改配置文件 `configs/config.yaml`：
```yaml
database:
  host: "localhost"
  port: "3306"
  username: "your_username"
  password: "your_password"
  dbname: "concert_ticket_system"
```

### 4. 初始化数据

运行初始化脚本：
```bash
mysql -u your_username -p concert_ticket_system < scripts/init_db.sql
```

### 5. 运行应用

```bash
go run main.go
```

应用将在 `http://localhost:8080` 启动。

### 6. 热重载（Air）

本地开发推荐使用 Air 进行热重载：

```bash
go install github.com/cosmtrek/air@latest
cd backend
air
```

Air 会监听 `.go`/`.yaml` 变更，自动构建并重启 `tmp/server`。请在运行 air 的终端里设置环境变量（如 `DB_PASSWORD`、`JWT_SECRET`），或在开发环境下使用 `.env`。

## API接口

### 认证接口

- `POST /api/v1/auth/login` - 用户登录

### 用户管理

- `GET /api/v1/users` - 获取用户列表
- `POST /api/v1/users` - 创建用户
- `GET /api/v1/users/:id` - 获取用户详情
- `PUT /api/v1/users/:id` - 更新用户
- `DELETE /api/v1/users/:id` - 删除用户

### 演唱会管理

- `GET /api/v1/concerts` - 获取演唱会列表
- `POST /api/v1/concerts` - 创建演唱会
- `GET /api/v1/concerts/:id` - 获取演唱会详情
- `PUT /api/v1/concerts/:id` - 更新演唱会
- `DELETE /api/v1/concerts/:id` - 删除演唱会
- `GET /api/v1/concerts/:id/seats` - 获取演唱会座位

### 场馆管理

- `GET /api/v1/venues` - 获取场馆列表
- `POST /api/v1/venues` - 创建场馆
- `PUT /api/v1/venues/:id` - 更新场馆
- `DELETE /api/v1/venues/:id` - 删除场馆

### 订单管理

- `GET /api/v1/orders` - 获取订单列表
- `POST /api/v1/orders` - 创建订单
- `GET /api/v1/orders/:id` - 获取订单详情
- `PUT /api/v1/orders/:id` - 更新订单
- `DELETE /api/v1/orders/:id` - 删除订单

### 票务管理

- `GET /api/v1/tickets` - 获取票务列表
- `POST /api/v1/tickets` - 创建票务
- `GET /api/v1/tickets/:id` - 获取票务详情
- `PUT /api/v1/tickets/:id` - 更新票务
- `DELETE /api/v1/tickets/:id` - 删除票务

## 默认账号

系统初始化后会创建默认管理员账号：

- 用户名: `admin`
- 密码: `admin123`
- 角色: `admin`

## 开发说明

### 添加新的API接口

1. 在 `internal/models/` 中定义数据模型
2. 在 `internal/handlers/` 中创建处理器
3. 在 `main.go` 中添加路由

### 数据库迁移

应用启动时会自动执行数据库迁移，创建必要的表结构。

### 配置管理

所有配置都在 `configs/config.yaml` 中管理，支持环境变量覆盖。

## 部署

### Docker部署

```bash
# 构建镜像
docker build -t concert-ticket-backend .

# 运行容器
docker run -p 8080:8080 concert-ticket-backend
```

### 生产环境配置

1. 修改JWT密钥
2. 配置数据库连接
3. 设置日志级别
4. 配置HTTPS

## 许可证

MIT License
