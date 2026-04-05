// ========================================
// 用户管理处理器
// ========================================
// 功能：处理用户相关的 HTTP 请求
// 路由：/api/v1/users/*
// ========================================

package handlers

import (
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"

	"child-care-backend/internal/middleware"
	"child-care-backend/internal/models"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

// ========================================
// 注册用户相关路由
// ========================================
func SetupUserRoutes(rg *gin.RouterGroup, db *gorm.DB) {
	users := rg.Group("/users")
	{
		// GET /api/v1/users/profile - 获取当前用户信息
		users.GET("/profile", func(c *gin.Context) {
			// 从上下文获取用户ID
			userID, ok := middleware.GetCurrentUserID(c)
			if !ok {
				c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
				return
			}

			// 查询用户
			var user models.User
			if err := db.First(&user, userID).Error; err != nil {
				c.JSON(http.StatusNotFound, gin.H{"error": "用户不存在"})
				return
			}

			c.JSON(http.StatusOK, gin.H{
				"data": gin.H{
					"id":         user.ID,
					"username":   user.Username,
					"nickname":   user.Nickname,
					"age":        user.Age,
					"role":       user.Role,
					"avatar_url": user.AvatarURL,
				},
			})
		})

		// PUT /api/v1/users/profile - 更新用户信息
		users.PUT("/profile", func(c *gin.Context) {
			userID, ok := middleware.GetCurrentUserID(c)
			if !ok {
				c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
				return
			}

			var req struct {
				Nickname string `json:"nickname"`
				Age      int    `json:"age"`
			}

			if err := c.ShouldBindJSON(&req); err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": "请求参数无效"})
				return
			}

			// 更新用户信息
			updates := map[string]interface{}{}
			if req.Nickname != "" {
				updates["nickname"] = req.Nickname
			}
			if req.Age > 0 {
				updates["age"] = req.Age
			}

			if err := db.Model(&models.User{}).Where("id = ?", userID).Updates(updates).Error; err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "更新失败"})
				return
			}

			c.JSON(http.StatusOK, gin.H{"message": "更新成功"})
		})

		// POST /api/v1/users/avatar - 上传头像
		users.POST("/avatar", func(c *gin.Context) {
			userID, ok := middleware.GetCurrentUserID(c)
			if !ok {
				c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
				return
			}

			// 获取上传的文件
			file, err := c.FormFile("avatar")
			if err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": "请选择要上传的图片"})
				return
			}

			// 验证文件类型
			ext := strings.ToLower(filepath.Ext(file.Filename))
			allowedExts := map[string]bool{
				".jpg":  true,
				".jpeg": true,
				".png":  true,
				".gif":  true,
				".webp": true,
			}
			if !allowedExts[ext] {
				c.JSON(http.StatusBadRequest, gin.H{"error": "只支持 jpg、png、gif、webp 格式的图片"})
				return
			}

			// 验证文件大小（最大 2MB）
			if file.Size > 2*1024*1024 {
				c.JSON(http.StatusBadRequest, gin.H{"error": "图片大小不能超过 2MB"})
				return
			}

			// 创建上传目录
			uploadDir := filepath.Join("uploads", "avatars")
			if err := os.MkdirAll(uploadDir, 0755); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "创建上传目录失败"})
				return
			}

			// 生成文件名：用户ID_时间戳.扩展名
			filename := fmt.Sprintf("%d_%d%s", userID, time.Now().Unix(), ext)
			filepath := filepath.Join(uploadDir, filename)

			// 保存文件
			if err := c.SaveUploadedFile(file, filepath); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "保存文件失败"})
				return
			}

			// 生成头像 URL
			avatarURL := fmt.Sprintf("/uploads/avatars/%s", filename)

			// 更新用户头像 URL
			if err := db.Model(&models.User{}).Where("id = ?", userID).Update("avatar_url", avatarURL).Error; err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "更新头像失败"})
				return
			}

			c.JSON(http.StatusOK, gin.H{
				"message": "头像上传成功",
				"data": gin.H{
					"avatar_url": avatarURL,
				},
			})
		})
	}
}
