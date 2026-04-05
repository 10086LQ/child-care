// ========================================
// 情绪记录处理器
// ========================================
// 功能：处理情绪记录相关的 HTTP 请求
// 路由：/api/v1/emotions/*
// 数据隔离：每个用户只能访问自己的情绪记录
// ========================================

package handlers

import (
	"net/http"
	"strconv"

	"child-care-backend/internal/middleware"
	"child-care-backend/internal/models"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

// ========================================
// 注册情绪记录相关路由
// ========================================
func SetupEmotionRoutes(rg *gin.RouterGroup, db *gorm.DB) {
	emotions := rg.Group("/emotions")
	{
		// GET /api/v1/emotions - 获取用户的情绪记录
		emotions.GET("", func(c *gin.Context) {
			getEmotions(c, db)
		})

		// POST /api/v1/emotions - 创建情绪记录
		emotions.POST("", func(c *gin.Context) {
			createEmotion(c, db)
		})

		// DELETE /api/v1/emotions/:id - 删除情绪记录
		emotions.DELETE("/:id", func(c *gin.Context) {
			deleteEmotion(c, db)
		})
	}
}

// ========================================
// 获取用户的情绪记录
// ========================================
func getEmotions(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	var emotions []models.EmotionRecord

	result := db.Where("user_id = ?", userID).Order("created_at desc").Find(&emotions)

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "查询情绪记录失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data":  emotions,
		"count": len(emotions),
	})
}

// ========================================
// 创建情绪记录
// ========================================
func createEmotion(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	var req struct {
		Emotion string `json:"emotion" binding:"required"`
		Score   int    `json:"score"`
		Note    string `json:"note"`
		Date    string `json:"date"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求格式错误"})
		return
	}

	emotion := models.EmotionRecord{
		UserID:  userID,
		Emotion: req.Emotion,
		Score:   req.Score,
		Note:    req.Note,
		Date:    req.Date,
	}

	if result := db.Create(&emotion); result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "保存情绪记录失败"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"data":    emotion,
		"message": "情绪记录保存成功",
	})
}

// ========================================
// 删除情绪记录
// ========================================
func deleteEmotion(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的ID"})
		return
	}

	result := db.Where("id = ? AND user_id = ?", id, userID).Delete(&models.EmotionRecord{})

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "删除失败"})
		return
	}

	if result.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "记录不存在或无权删除"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "删除成功"})
}
