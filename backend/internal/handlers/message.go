// ========================================
// 家庭留言处理器
// ========================================
// 功能：处理家庭留言相关的 HTTP 请求
// 路由：/api/v1/messages/*
// 数据隔离：每个用户只能访问自己的留言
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
// 注册留言相关路由
// ========================================
func SetupMessageRoutes(rg *gin.RouterGroup, db *gorm.DB) {
	messages := rg.Group("/messages")
	{
		// GET /api/v1/messages - 获取用户的所有留言
		messages.GET("", func(c *gin.Context) {
			getMessages(c, db)
		})

		// POST /api/v1/messages - 发送新留言
		messages.POST("", func(c *gin.Context) {
			sendMessage(c, db)
		})

		// PUT /api/v1/messages/:id/read - 标记留言为已读
		messages.PUT("/:id/read", func(c *gin.Context) {
			markMessageRead(c, db)
		})

		// DELETE /api/v1/messages/:id - 删除留言
		messages.DELETE("/:id", func(c *gin.Context) {
			deleteMessage(c, db)
		})
	}
}

// ========================================
// 获取用户的所有留言
// ========================================
func getMessages(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	var messages []models.FamilyMessage

	result := db.Where("user_id = ?", userID).Order("created_at desc").Find(&messages)

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "查询留言失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data":  messages,
		"count": len(messages),
	})
}

// ========================================
// 发送新留言
// ========================================
func sendMessage(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	var req struct {
		Subject string `json:"subject" binding:"required"`
		Content string `json:"content" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求格式错误"})
		return
	}

	message := models.FamilyMessage{
		UserID:  userID,
		From:    "我",
		Subject: req.Subject,
		Content: req.Content,
		Avatar:  "👤",
		IsSent:  true,
	}

	if result := db.Create(&message); result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "发送留言失败"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"data":    message,
		"message": "留言发送成功",
	})
}

// ========================================
// 标记留言为已读
// ========================================
func markMessageRead(c *gin.Context, db *gorm.DB) {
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

	var message models.FamilyMessage
	result := db.Where("id = ? AND user_id = ?", id, userID).First(&message)

	if result.Error != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "留言不存在"})
		return
	}

	message.IsRead = true
	db.Save(&message)

	c.JSON(http.StatusOK, gin.H{"message": "已标记为已读"})
}

// ========================================
// 删除留言
// ========================================
func deleteMessage(c *gin.Context, db *gorm.DB) {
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

	result := db.Where("id = ? AND user_id = ?", id, userID).Delete(&models.FamilyMessage{})

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "删除失败"})
		return
	}

	if result.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "留言不存在或无权删除"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "删除成功"})
}
