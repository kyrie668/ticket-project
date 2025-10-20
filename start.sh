#!/bin/bash

echo "🎵 演唱会订票系统启动脚本"
echo "================================"

# 检查是否安装了必要的工具
check_requirements() {
    echo "检查环境要求..."
    
    if ! command -v node &> /dev/null; then
        echo "❌ Node.js 未安装，请先安装 Node.js"
        exit 1
    fi
    
    if ! command -v go &> /dev/null; then
        echo "❌ Go 未安装，请先安装 Go 1.21+"
        exit 1
    fi
    
    if ! command -v mysql &> /dev/null; then
        echo "❌ MySQL 未安装，请先安装 MySQL 8.0+"
        exit 1
    fi
    
    echo "✅ 环境检查通过"
}

# 设置数据库
setup_database() {
    echo "设置数据库..."
    
    # 创建数据库（如果不存在）
    mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS concert_ticket_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;" 2>/dev/null || {
        echo "请输入MySQL root密码来创建数据库..."
        mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS concert_ticket_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
    }
    
    # 初始化数据
    if [ -f "backend/scripts/init_db.sql" ]; then
        echo "初始化数据库数据..."
        mysql -u root -p concert_ticket_system < backend/scripts/init_db.sql 2>/dev/null || {
            echo "请输入MySQL root密码来初始化数据..."
            mysql -u root -p concert_ticket_system < backend/scripts/init_db.sql
        }
    fi
    
    echo "✅ 数据库设置完成"
}

# 安装前端依赖
install_frontend() {
    echo "安装前端依赖..."
    cd /Users/vira/webproject/book-ticket
    npm install
    echo "✅ 前端依赖安装完成"
}

# 安装后端依赖
install_backend() {
    echo "安装后端依赖..."
    cd /Users/vira/webproject/book-ticket/backend
    go mod tidy
    echo "✅ 后端依赖安装完成"
}

# 启动后端服务
start_backend() {
    echo "启动后端服务..."
    cd /Users/vira/webproject/book-ticket/backend
    
    # 检查配置文件
    if [ ! -f "configs/config.yaml" ]; then
        echo "⚠️  配置文件不存在，请检查 backend/configs/config.yaml"
        exit 1
    fi
    
    echo "后端服务将在 http://localhost:8080 启动"
    go run main.go &
    BACKEND_PID=$!
    echo "后端服务PID: $BACKEND_PID"
}

# 启动前端服务
start_frontend() {
    echo "启动前端服务..."
    cd /Users/vira/webproject/book-ticket
    
    echo "前端服务将在 http://localhost:5173 启动"
    npm run dev &
    FRONTEND_PID=$!
    echo "前端服务PID: $FRONTEND_PID"
}

# 清理函数
cleanup() {
    echo ""
    echo "正在停止服务..."
    if [ ! -z "$BACKEND_PID" ]; then
        kill $BACKEND_PID 2>/dev/null
        echo "后端服务已停止"
    fi
    if [ ! -z "$FRONTEND_PID" ]; then
        kill $FRONTEND_PID 2>/dev/null
        echo "前端服务已停止"
    fi
    exit 0
}

# 设置信号处理
trap cleanup SIGINT SIGTERM

# 主流程
main() {
    echo "开始启动演唱会订票系统..."
    
    # 检查环境
    check_requirements
    
    # 询问是否设置数据库
    read -p "是否要设置数据库？(y/n): " setup_db
    if [ "$setup_db" = "y" ] || [ "$setup_db" = "Y" ]; then
        setup_database
    fi
    
    # 询问是否安装依赖
    read -p "是否要安装/更新依赖？(y/n): " install_deps
    if [ "$install_deps" = "y" ] || [ "$install_deps" = "Y" ]; then
        install_frontend
        install_backend
    fi
    
    # 启动服务
    start_backend
    sleep 2
    start_frontend
    
    echo ""
    echo "🎉 演唱会订票系统启动成功！"
    echo "================================"
    echo "前端地址: http://localhost:5173"
    echo "后端地址: http://localhost:8080"
    echo "默认账号: admin / admin123"
    echo ""
    echo "按 Ctrl+C 停止所有服务"
    echo "================================"
    
    # 等待用户中断
    wait
}

# 运行主函数
main
