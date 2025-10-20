# 安全配置说明

## 环境变量配置

为了确保生产环境的安全性，所有敏感信息都通过环境变量设置。

### 必需的环境变量

```bash
# 数据库配置
export DB_PASSWORD="your_secure_database_password"
export DB_HOST="your_database_host"
export DB_PORT="3306"
export DB_USERNAME="your_database_username"
export DB_NAME="concert_ticket_system"

# JWT 配置
export JWT_SECRET="your_very_long_and_secure_jwt_secret_key_at_least_32_characters"

# 服务器配置
export SERVER_PORT="8080"
export SERVER_HOST="0.0.0.0"
```

### 安全建议

1. **JWT 密钥**：
   - 至少 32 个字符
   - 包含大小写字母、数字和特殊字符
   - 定期更换

2. **数据库密码**：
   - 使用强密码
   - 定期更换
   - 不要使用默认密码

3. **环境变量管理**：
   - 使用 `.env` 文件（不要提交到版本控制）
   - 生产环境使用容器编排工具的环境变量功能
   - 定期轮换密钥

### 开发环境

开发环境可以使用 `config.dev.yaml` 文件，但请确保：
- 不要将开发配置用于生产环境
- 开发环境的密钥不要与生产环境相同

### 部署检查清单

- [ ] 设置所有必需的环境变量
- [ ] 使用强密码和密钥
- [ ] 确保配置文件不包含敏感信息
- [ ] 检查防火墙和网络安全设置
- [ ] 启用 HTTPS（生产环境）
- [ ] 定期更新依赖包
