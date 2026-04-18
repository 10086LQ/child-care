// ========================================
// 童心陪诊 - 后端服务入口文件
// ========================================
// 功能：启动 HTTP 服务器，连接数据库，注册路由
// 端口：默认 8080
// ========================================

package main

import (
	"fmt"
	"log"
	"os"

	"child-care-backend/config"
	"child-care-backend/internal/handlers"
	"child-care-backend/internal/middleware"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
)

func main() {
	// ========================================
	// 第一步：加载环境变量配置
	// ========================================
	err := godotenv.Load()
	if err != nil {
		log.Println("警告：未找到 .env 文件，将使用系统环境变量")
	}

	// ========================================
	// 第二步：初始化数据库连接
	// ========================================
	db, err := config.InitDatabase()
	if err != nil {
		log.Fatalf("数据库连接失败: %v", err)
	}
	defer func() {
		if db != nil {
			sqlDB, _ := db.DB()
			sqlDB.Close()
		}
	}()

	// ========================================
	// 初始化AI配置
	// ========================================
	config.InitAIConfig()

	// ========================================
	// 第三步：创建 Gin 路由引擎
	// ========================================
	r := gin.Default()

	// ========================================
	// 第四步：配置 CORS 跨域中间件
	// ========================================
	r.Use(middleware.CORS())

	// ========================================
	// 配置静态文件服务 - 用于访问上传的头像
	// ========================================
	r.Static("/uploads", "./uploads")

	// ========================================
	// 第五步：注册 API 路由
	// ========================================
	// 健康检查接口
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"status":  "ok",
			"message": "童心陪诊后端服务运行正常",
		})
	})

	// API v1 版本路由组
	v1 := r.Group("/api/v1")
	{
		// ========================================
		// 认证路由（无需认证）
		// ========================================
		handlers.SetupAuthRoutes(v1, db)

		// ========================================
		// 受保护路由（需要认证）
		// ========================================
		protected := v1.Group("")
		protected.Use(middleware.Auth())
		{
			// 用户管理
			handlers.SetupUserRoutes(protected, db)

			// 心情记录
			handlers.SetupMoodRoutes(protected, db)

			// 画册相关
			handlers.SetupGalleryRoutes(protected, db)

			// 视频相关
			handlers.SetupVideoRoutes(protected, db)

			// 绘画作品
			handlers.SetupDrawingRoutes(protected, db)

			// 任务系统
			handlers.SetupTaskRoutes(protected, db)

			// 家庭留言
			handlers.SetupMessageRoutes(protected, db)

			// 情绪记录
			handlers.SetupEmotionRoutes(protected, db)

			// 临床评估
			handlers.SetupAssessmentRoutes(protected, db)

			// 用户设置
			handlers.SetupSettingsRoutes(protected, db)

			// 医生端
			handlers.SetupDoctorRoutes(protected, db)

			// 医生任务发布
			handlers.SetupDoctorTaskRoutes(protected, db)

			// AI叙事疗愈
			handlers.SetupTherapyRoutes(protected, db)

		}
	}

	// ========================================
	// 第六步：启动 HTTP 服务器
	// ========================================
	port := os.Getenv("SERVER_PORT")
	if port == "" {
		port = "8080"
	}

	fmt.Printf("🚀 后端服务启动成功！\n")
	fmt.Printf("📍 服务地址: http://localhost:%s\n", port)
	fmt.Printf("📍 健康检查: http://localhost:%s/health\n", port)
	fmt.Printf("📍 API 基础路径: http://localhost:%s/api/v1\n", port)

	if err := r.Run(":" + port); err != nil {
		log.Fatalf("服务器启动失败: %v", err)
	}
}
