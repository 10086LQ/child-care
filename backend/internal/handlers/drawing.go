// ========================================
// 绘画作品处理器
// ========================================
// 功能：处理绘画作品相关的 HTTP 请求
// 路由：/api/v1/drawings/*
// 数据隔离：每个用户只能访问自己的绘画作品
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
// 注册绘画作品相关路由
// ========================================
func SetupDrawingRoutes(rg *gin.RouterGroup, db *gorm.DB) {
	drawings := rg.Group("/drawings")
	{
		// GET /api/v1/drawings - 获取当前用户的绘画作品列表
		drawings.GET("", func(c *gin.Context) {
			getUserDrawings(c, db)
		})

		// POST /api/v1/drawings - 创建新的绘画作品
		drawings.POST("", func(c *gin.Context) {
			createDrawing(c, db)
		})

		// GET /api/v1/drawings/:id - 获取单个绘画作品
		drawings.GET("/:id", func(c *gin.Context) {
			getDrawingByID(c, db)
		})

		// DELETE /api/v1/drawings/:id - 删除绘画作品
		drawings.DELETE("/:id", func(c *gin.Context) {
			deleteDrawing(c, db)
		})
	}
}

// ========================================
// 获取当前用户的绘画作品列表
// ========================================
func getUserDrawings(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	var drawings []models.Drawing

	// 查询当前用户的作品
	result := db.Where("user_id = ?", userID).Order("created_at desc").Find(&drawings)

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "查询作品失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data":  drawings,
		"count": len(drawings),
	})
}

// ========================================
// 创建新的绘画作品
// ========================================
func createDrawing(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	var req struct {
		Title       string `json:"title"`
		ImageData   string `json:"image_data" binding:"required"`
		Description string `json:"description"`
		IsPublic    bool   `json:"is_public"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求格式错误"})
		return
	}

	drawing := models.Drawing{
		UserID:      userID,
		Title:       req.Title,
		ImageData:   req.ImageData,
		Description: req.Description,
		IsPublic:    req.IsPublic,
	}

	if result := db.Create(&drawing); result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "保存作品失败"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"data":    drawing,
		"message": "作品保存成功",
	})
}

// ========================================
// 获取单个绘画作品
// ========================================
func getDrawingByID(c *gin.Context, db *gorm.DB) {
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

	var drawing models.Drawing

	// 只能查看自己的作品或公开作品
	result := db.Where("id = ? AND (user_id = ? OR is_public = ?)", id, userID, true).First(&drawing)

	if result.Error != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "作品不存在或无权访问"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": drawing})
}

// ========================================
// 删除绘画作品
// ========================================
func deleteDrawing(c *gin.Context, db *gorm.DB) {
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

	// 只能删除自己的作品
	result := db.Where("id = ? AND user_id = ?", id, userID).Delete(&models.Drawing{})

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "删除失败"})
		return
	}

	if result.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "作品不存在或无权删除"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "删除成功"})
}
