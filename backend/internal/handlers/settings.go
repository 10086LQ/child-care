// ========================================
// 用户设置处理器
// ========================================
// 功能：处理用户设置相关的 HTTP 请求
// 路由：/api/v1/settings/*
// 数据隔离：每个用户只能访问自己的设置
// ========================================

package handlers

import (
	"net/http"

	"child-care-backend/internal/middleware"
	"child-care-backend/internal/models"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

// ========================================
// 注册用户设置相关路由
// ========================================
func SetupSettingsRoutes(rg *gin.RouterGroup, db *gorm.DB) {
	settings := rg.Group("/settings")
	{
		// GET /api/v1/settings - 获取用户设置
		settings.GET("", func(c *gin.Context) {
			getSettings(c, db)
		})

		// PUT /api/v1/settings - 更新用户设置
		settings.PUT("", func(c *gin.Context) {
			updateSettings(c, db)
		})
	}
}

// ========================================
// 获取用户设置
// ========================================
func getSettings(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	var settings models.UserSettings

	result := db.Where("user_id = ?", userID).First(&settings)

	if result.Error != nil {
		// 如果不存在，创建默认设置
		settings = models.UserSettings{
			UserID:        userID,
			Theme:         "light",
			Language:      "zh",
			Notifications: true,
			SoundEffects:  true,
		}
		db.Create(&settings)
	}

	c.JSON(http.StatusOK, gin.H{"data": settings})
}

// ========================================
// 更新用户设置
// ========================================
func updateSettings(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	var req struct {
		Theme         *string `json:"theme"`
		Language      *string `json:"language"`
		Notifications *bool   `json:"notifications"`
		SoundEffects  *bool   `json:"sound_effects"`
		ExtraSettings *string `json:"extra_settings"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求格式错误"})
		return
	}

	var settings models.UserSettings
	result := db.Where("user_id = ?", userID).First(&settings)

	if result.Error != nil {
		// 如果不存在，创建新设置
		settings = models.UserSettings{
			UserID: userID,
		}
	}

	// 更新非空字段
	if req.Theme != nil {
		settings.Theme = *req.Theme
	}
	if req.Language != nil {
		settings.Language = *req.Language
	}
	if req.Notifications != nil {
		settings.Notifications = *req.Notifications
	}
	if req.SoundEffects != nil {
		settings.SoundEffects = *req.SoundEffects
	}
	if req.ExtraSettings != nil {
		settings.ExtraSettings = *req.ExtraSettings
	}

	if result.Error != nil {
		db.Create(&settings)
	} else {
		db.Save(&settings)
	}

	c.JSON(http.StatusOK, gin.H{
		"data":    settings,
		"message": "设置更新成功",
	})
}
