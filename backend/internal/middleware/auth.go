// ========================================
// 认证中间件
// ========================================
// 功能：验证 JWT Token，实现用户身份认证和数据隔离
// ========================================

package middleware

import (
	"net/http"
	"strings"

	"child-care-backend/pkg/jwt"

	"github.com/gin-gonic/gin"
)

// ========================================
// JWT 认证中间件
// ========================================
// 验证请求头中的 Token，并将用户信息存入上下文
func Auth() gin.HandlerFunc {
	return func(c *gin.Context) {
		// 从请求头获取 Token
		authHeader := c.GetHeader("Authorization")
		if authHeader == "" {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "未提供认证令牌"})
			c.Abort()
			return
		}

		// 解析 Bearer Token
		parts := strings.SplitN(authHeader, " ", 2)
		if len(parts) != 2 || parts[0] != "Bearer" {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "认证令牌格式无效"})
			c.Abort()
			return
		}

		tokenString := parts[1]

		// 验证 Token
		claims, err := jwt.ValidateToken(tokenString)
		if err != nil {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "认证令牌无效或已过期"})
			c.Abort()
			return
		}

		// 将用户信息存入上下文
		c.Set("userID", claims.UserID)
		c.Set("username", claims.Username)
		c.Set("userRole", claims.Role)

		c.Next()
	}
}

// ========================================
// 角色权限中间件
// ========================================
// 验证用户是否具有指定角色
func RequireRole(roles ...string) gin.HandlerFunc {
	return func(c *gin.Context) {
		userRole, exists := c.Get("userRole")
		if !exists {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
			c.Abort()
			return
		}

		role := userRole.(string)
		allowed := false
		for _, r := range roles {
			if role == r {
				allowed = true
				break
			}
		}

		if !allowed {
			c.JSON(http.StatusForbidden, gin.H{"error": "权限不足"})
			c.Abort()
			return
		}

		c.Next()
	}
}

// ========================================
// 仅患儿可访问
// ========================================
func PatientOnly() gin.HandlerFunc {
	return RequireRole("patient")
}

// ========================================
// 仅医生可访问
// ========================================
func DoctorOnly() gin.HandlerFunc {
	return RequireRole("doctor")
}

// ========================================
// 医生或管理员可访问
// ========================================
func DoctorOrAdmin() gin.HandlerFunc {
	return RequireRole("doctor", "admin")
}

// ========================================
// 从上下文获取当前用户ID
// ========================================
func GetCurrentUserID(c *gin.Context) (uint, bool) {
	userID, exists := c.Get("userID")
	if !exists {
		return 0, false
	}
	return userID.(uint), true
}

// ========================================
// 从上下文获取当前用户角色
// ========================================
func GetCurrentUserRole(c *gin.Context) (string, bool) {
	userRole, exists := c.Get("userRole")
	if !exists {
		return "", false
	}
	return userRole.(string), true
}
