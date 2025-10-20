package config

import (
	"bufio"
	"fmt"
	"log"
	"os"
	"strings"

	"github.com/spf13/viper"
)

type Config struct {
	Server   ServerConfig
	Database DatabaseConfig
	JWT      JWTConfig
}

type ServerConfig struct {
	Port string
	Host string
}

type DatabaseConfig struct {
	Host     string
	Port     string
	Username string
	Password string
	DBName   string
	Charset  string
}

type JWTConfig struct {
	Secret     string
	ExpireTime int // 小时
}

func Load() *Config {
	// 仅在开发环境加载 .env（生产环境请使用进程环境变量或密钥管理服务）
	// APP_ENV 支持：development/dev/local 视为开发环境
	switch strings.ToLower(strings.TrimSpace(os.Getenv("APP_ENV"))) {
	case "", "development", "dev", "local":
		loadDotEnvIfExists(".env")
	default:
		// 生产/测试环境不读取本地 .env 文件，避免将镜像内的文件误当成配置来源
	}

	viper.SetConfigName("config")
	viper.SetConfigType("yaml")
	viper.AddConfigPath("./configs")
	viper.AddConfigPath(".")

	// 设置默认值（仅用于开发环境）
	viper.SetDefault("server.port", "8080")
	viper.SetDefault("server.host", "localhost")
	viper.SetDefault("database.host", "localhost")
	viper.SetDefault("database.port", "3306")
	viper.SetDefault("database.username", "root")
	viper.SetDefault("database.dbname", "concert_ticket_system")
	viper.SetDefault("database.charset", "utf8mb4")
	viper.SetDefault("jwt.expire_time", 24)

	// 设置环境变量映射
	viper.BindEnv("database.password", "DB_PASSWORD")
	viper.BindEnv("jwt.secret", "JWT_SECRET")
	viper.BindEnv("database.host", "DB_HOST")
	viper.BindEnv("database.port", "DB_PORT")
	viper.BindEnv("database.username", "DB_USERNAME")
	viper.BindEnv("database.dbname", "DB_NAME")
	viper.BindEnv("server.port", "SERVER_PORT")
	viper.BindEnv("server.host", "SERVER_HOST")

	// 自动读取环境变量
	viper.AutomaticEnv()

	if err := viper.ReadInConfig(); err != nil {
		if _, ok := err.(viper.ConfigFileNotFoundError); !ok {
			log.Fatalf("读取配置文件失败: %v", err)
		}
	}

	var config Config
	if err := viper.Unmarshal(&config); err != nil {
		log.Fatalf("解析配置失败: %v", err)
	}

	// 验证必需的环境变量
	if err := validateRequiredEnvVars(&config); err != nil {
		log.Fatalf("配置验证失败: %v", err)
	}

	return &config
}

// validateRequiredEnvVars 验证必需的环境变量
func validateRequiredEnvVars(config *Config) error {
	if config.Database.Password == "" {
		return fmt.Errorf("数据库密码未设置，请设置环境变量 DB_PASSWORD")
	}
	if config.JWT.Secret == "" {
		return fmt.Errorf("JWT密钥未设置，请设置环境变量 JWT_SECRET")
	}
	if config.JWT.Secret == "your-secret-key" || len(config.JWT.Secret) < 32 {
		return fmt.Errorf("JWT密钥过于简单，请设置一个至少32位的强密钥")
	}
	return nil
}

// loadDotEnvIfExists 读取简单的 KEY=VALUE 形式的 .env 文件到进程环境变量
// 仅支持最常见的格式：忽略空行和以#开头的注释行；值两端的引号会被剥离
func loadDotEnvIfExists(path string) {
	f, err := os.Open(path)
	if err != nil {
		return
	}
	defer f.Close()

	scanner := bufio.NewScanner(f)
	for scanner.Scan() {
		line := strings.TrimSpace(scanner.Text())
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		// 支持 export KEY=VALUE 形式
		if strings.HasPrefix(line, "export ") {
			line = strings.TrimSpace(strings.TrimPrefix(line, "export "))
		}
		parts := strings.SplitN(line, "=", 2)
		if len(parts) != 2 {
			continue
		}
		key := strings.TrimSpace(parts[0])
		val := strings.TrimSpace(parts[1])
		val = strings.Trim(val, "\"'")
		if key != "" && val != "" {
			// 不覆盖已有的环境变量
			if _, exists := os.LookupEnv(key); !exists {
				_ = os.Setenv(key, val)
			}
		}
	}
}
