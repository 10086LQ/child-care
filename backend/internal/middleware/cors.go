// ========================================
// CORS 跨域中间件
// ========================================
// 功能：处理跨域资源共享（CORS），允许前端访问后端 API
// 适用场景：前后端分离项目，前端和后端部署在不同域名/端口
// ========================================

package middleware

import (
	"github.com/gin-gonic/gin"
)

// ========================================
// CORS 中间件函数
// ========================================
// 返回值：gin.HandlerFunc - Gin 框架的中间件函数
// ========================================
func CORS() gin.HandlerFunc {
	return func(c *gin.Context) {
		// ========================================
		// 第一步：设置 CORS 响应头
		// ========================================

		// Access-Control-Allow-Origin: 允许访问的源
		// 开发环境设置为 "*" 表示允许所有来源
		// 生产环境应替换为具体的前端域名，如："https://your-frontend.com"
		c.Header("Access-Control-Allow-Origin", "*")

		// Access-Control-Allow-Methods: 允许的 HTTP 方法
		// 包含常用的 GET, POST, PUT, DELETE, OPTIONS
		c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")

		// Access-Control-Allow-Headers: 允许的请求头
		// Content-Type: 请求体类型（如 application/json）
		// Authorization: 认证令牌（JWT Token）
		c.Header("Access-Control-Allow-Headers", "Content-Type, Authorization")

		// Access-Control-Expose-Headers: 允许前端访问的响应头
		// 前端可以通过响应头获取自定义信息
		c.Header("Access-Control-Expose-Headers", "Content-Length, Access-Control-Allow-Origin")

		// Access-Control-Allow-Credentials: 是否允许携带凭证（Cookie）
		// 如果设置为 true，Access-Control-Allow-Origin 不能为 "*"
		c.Header("Access-Control-Allow-Credentials", "true")

		// ========================================
		// 第二步：处理预检请求（OPTIONS）
		// ========================================
		// 浏览器在发送实际请求前，会先发送 OPTIONS 预检请求
		// 预检请求用于询问服务器是否允许跨域请求
		if c.Request.Method == "OPTIONS" {
			// 如果是 OPTIONS 请求，直接返回 204（无内容）
			// 204 状态码表示请求成功，但没有返回内容
			c.AbortWithStatus(204)
			return
		}

		// ========================================
		// 第三步：继续处理后续请求
		// ========================================
		// c.Next() 将请求传递给下一个中间件或处理函数
		c.Next()
	}
}
