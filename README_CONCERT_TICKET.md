# 🎵 演唱会订票后台管理系统

一个基于 Go + React 开发的现代化演唱会订票后台管理系统，提供完整的票务管理功能。

## ✨ 功能特性

### 🎪 核心功能
- **用户管理** - 管理员账户管理，支持角色权限控制
- **演唱会管理** - 演唱会信息管理，支持状态跟踪
- **场馆管理** - 场馆信息维护，容量管理
- **订单管理** - 订单创建、状态跟踪、客户信息管理
- **票务管理** - 票务生成、验证、使用记录
- **座位管理** - 座位配置、状态管理、价格设置

### 📊 数据统计
- **实时仪表盘** - 关键指标展示，数据可视化
- **销售趋势** - 订单趋势分析图表
- **热门演出** - 售票情况统计
- **订单状态** - 订单状态分布统计

### 🔐 安全认证
- **JWT认证** - 安全的用户认证机制
- **权限控制** - 基于角色的访问控制
- **数据验证** - 完整的数据验证和错误处理

## 🛠️ 技术栈

### 后端技术
- **语言**: Go 1.21+
- **Web框架**: Gin
- **数据库**: MySQL 8.0+
- **ORM**: GORM
- **认证**: JWT
- **日志**: Logrus
- **配置管理**: Viper

### 前端技术
- **框架**: React 18 + TypeScript
- **UI组件**: Ant Design
- **样式**: Tailwind CSS
- **状态管理**: Zustand
- **HTTP客户端**: Axios
- **路由**: React Router
- **图表**: ECharts

## 📁 项目结构

```
book-ticket/
├── backend/                 # Go后端服务
│   ├── main.go             # 应用入口
│   ├── go.mod              # Go模块文件
│   ├── configs/            # 配置文件
│   ├── scripts/            # 数据库脚本
│   └── internal/           # 内部包
│       ├── config/         # 配置管理
│       ├── database/       # 数据库连接
│       ├── middleware/     # 中间件
│       ├── models/         # 数据模型
│       └── handlers/       # 请求处理器
├── src/                    # React前端
│   ├── api/                # API接口
│   ├── components/         # 组件
│   ├── pages/              # 页面
│   ├── store/              # 状态管理
│   └── styles/             # 样式文件
├── start.sh               # 启动脚本
└── README_CONCERT_TICKET.md
```

## 🚀 快速开始

### 环境要求
- Node.js 18+
- Go 1.21+
- MySQL 8.0+

### 1. 克隆项目
```bash
git clone <repository-url>
cd book-ticket
```

### 2. 使用启动脚本（推荐）
```bash
chmod +x start.sh
./start.sh
```

启动脚本会自动：
- 检查环境要求
- 设置数据库
- 安装依赖
- 启动前后端服务

### 3. 手动启动

#### 设置数据库
```bash
# 创建数据库
mysql -u root -p -e "CREATE DATABASE concert_ticket_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 初始化数据
mysql -u root -p concert_ticket_system < backend/scripts/init_db.sql
```

#### 配置后端
编辑 `backend/configs/config.yaml`：
```yaml
database:
  host: "localhost"
  port: "3306"
  username: "your_username"
  password: "your_password"
  dbname: "concert_ticket_system"
```

#### 启动后端
```bash
cd backend
go mod tidy
go run main.go
```

#### 启动前端
```bash
npm install
npm run dev
```

### 4. 访问系统
- **前端地址**: http://localhost:5173
- **后端地址**: http://localhost:8080
- **默认账号**: admin / admin123

## 📋 API接口文档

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

## 🎯 系统特色

### 1. 现代化UI设计
- 采用Ant Design组件库，界面美观易用
- 响应式设计，支持多设备访问
- 直观的数据可视化图表

### 2. 高性能后端
- Go语言开发，性能优异
- RESTful API设计，接口规范
- 完整的错误处理和日志记录

### 3. 数据安全
- JWT令牌认证
- 密码加密存储
- 输入数据验证

### 4. 易于扩展
- 模块化架构设计
- 清晰的代码结构
- 完善的文档说明

## 🔧 开发说明

### 添加新功能
1. 在 `backend/internal/models/` 中定义数据模型
2. 在 `backend/internal/handlers/` 中创建处理器
3. 在 `backend/main.go` 中添加路由
4. 在前端 `src/pages/` 中创建页面
5. 在 `src/api/modules/` 中添加API接口

### 数据库迁移
应用启动时会自动执行数据库迁移，创建必要的表结构。

### 配置管理
所有配置都在 `backend/configs/config.yaml` 中管理，支持环境变量覆盖。

## 📝 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request 来改进这个项目！

## 📞 联系方式

如有问题或建议，请通过以下方式联系：
- 提交 GitHub Issue
- 发送邮件至项目维护者

---

**享受使用演唱会订票系统！** 🎵🎫
