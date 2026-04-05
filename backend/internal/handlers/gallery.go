// ========================================
// 画册处理器
// ========================================
// 功能：处理画册相关的 HTTP 请求
// 路由：/api/v1/gallery/*
// 说明：画册是共享资源，所有用户都可以查看
// ========================================

package handlers

import (
	"net/http"
	"strconv"

	"child-care-backend/internal/models"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

// ========================================
// 注册画册相关路由
// ========================================
func SetupGalleryRoutes(rg *gin.RouterGroup, db *gorm.DB) {
	gallery := rg.Group("/gallery")
	{
		// GET /api/v1/gallery - 获取画册列表
		gallery.GET("", func(c *gin.Context) {
			getGalleries(c, db)
		})

		// GET /api/v1/gallery/:id - 获取单个画册详情
		gallery.GET("/:id", func(c *gin.Context) {
			getGalleryByID(c, db)
		})
	}
}

// ========================================
// 获取画册列表
// ========================================
func getGalleries(c *gin.Context, db *gorm.DB) {
	var galleries []models.Gallery

	// 只返回启用的画册
	result := db.Where("is_active = ?", true).Order("created_at desc").Find(&galleries)

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "查询画册失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data":  galleries,
		"count": len(galleries),
	})
}

// ========================================
// 获取单个画册详情
// ========================================
func getGalleryByID(c *gin.Context, db *gorm.DB) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的ID"})
		return
	}

	var gallery models.Gallery
	result := db.Where("id = ? AND is_active = ?", id, true).First(&gallery)

	if result.Error != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "画册不存在"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": gallery})
}
