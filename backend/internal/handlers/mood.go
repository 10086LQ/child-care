// ========================================
// 心情记录处理器
// ========================================
// 功能：处理心情相关的 HTTP 请求
// 路由：/api/v1/moods/*
// 数据隔离：每个用户只能访问自己的心情记录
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
// 注册心情相关路由
// ========================================
func SetupMoodRoutes(rg *gin.RouterGroup, db *gorm.DB) {
	moods := rg.Group("/moods")
	{
		// GET /api/v1/moods - 获取当前用户的心情记录
		moods.GET("", func(c *gin.Context) {
			getUserMoods(c, db)
		})

		// POST /api/v1/moods - 创建新的心情记录
		moods.POST("", func(c *gin.Context) {
			createMood(c, db)
		})
	}
}

// ========================================
// 获取当前用户的心情记录
// ========================================
func getUserMoods(c *gin.Context, db *gorm.DB) {
	// 获取当前用户ID
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	var moods []models.Mood

	// 查询当前用户的心情记录，按创建时间倒序
	result := db.Where("user_id = ?", userID).Order("created_at desc").Find(&moods)

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "查询心情记录失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data":  moods,
		"count": len(moods),
	})
}

// ========================================
// 创建新的心情记录
// ========================================
func createMood(c *gin.Context, db *gorm.DB) {
	// 获取当前用户ID
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	var req struct {
		MoodType string `json:"mood_type" binding:"required"`
		Emoji    string `json:"emoji"`
		Note     string `json:"note"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求格式错误"})
		return
	}

	// 创建心情记录
	mood := models.Mood{
		UserID:   userID,
		MoodType: models.MoodType(req.MoodType),
		Emoji:    req.Emoji,
		Note:     req.Note,
	}

	if result := db.Create(&mood); result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "保存心情记录失败"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"data":    mood,
		"message": "心情记录保存成功",
	})
}
