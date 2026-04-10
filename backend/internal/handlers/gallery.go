// ========================================
// 画册处理器
// ========================================
// 功能：处理画册相关的 HTTP 请求
// 路由：/api/v1/gallery/*
// 说明：画册是共享资源，所有用户都可以查看
// 解锁功能：患儿用小红花解锁画册图片
// ========================================

package handlers

import (
	"fmt"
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

		// GET /api/v1/gallery/:id - 获取画册详情（含图片列表和解锁状态）
		gallery.GET("/:id", func(c *gin.Context) {
			getGalleryDetail(c, db)
		})

		// POST /api/v1/gallery/images/:id/unlock - 解锁图片
		gallery.POST("/images/:id/unlock", func(c *gin.Context) {
			unlockGalleryImage(c, db)
		})
	}

	// 医生端画册管理路由
	doctorGallery := rg.Group("/doctor/gallery")
	{
		// GET /api/v1/doctor/gallery - 获取画册管理列表
		doctorGallery.GET("", func(c *gin.Context) {
			getDoctorGalleryList(c, db)
		})

		// GET /api/v1/doctor/gallery/:id - 获取画册图片配置
		doctorGallery.GET("/:id", func(c *gin.Context) {
			getDoctorGalleryDetail(c, db)
		})

		// PUT /api/v1/doctor/gallery/images/:id - 更新图片解锁价格
		doctorGallery.PUT("/images/:id", func(c *gin.Context) {
			updateGalleryImagePrice(c, db)
		})

		// POST /api/v1/doctor/gallery/images - 添加画册图片
		doctorGallery.POST("/images", func(c *gin.Context) {
			createGalleryImage(c, db)
		})

		// DELETE /api/v1/doctor/gallery/images/:id - 删除画册图片
		doctorGallery.DELETE("/images/:id", func(c *gin.Context) {
			deleteGalleryImage(c, db)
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
// 图片详情响应结构（含解锁状态）
// ========================================
type ImageWithUnlock struct {
	ID          uint   `json:"id"`
	GalleryID   uint   `json:"gallery_id"`
	ImageURL    string `json:"image_url"`
	ImageOrder  int    `json:"image_order"`
	Title       string `json:"title"`
	UnlockPrice int    `json:"unlock_price"`
	IsActive    bool   `json:"is_active"`
	IsUnlocked  bool   `json:"is_unlocked"`  // 当前用户是否已解锁
	CanUnlock   bool   `json:"can_unlock"`   // 是否可以解锁（小红花是否足够）
}

// ========================================
// 获取画册详情（含图片列表和解锁状态）
// ========================================
func getGalleryDetail(c *gin.Context, db *gorm.DB) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的ID"})
		return
	}

	// 获取画册基本信息
	var gallery models.Gallery
	result := db.Where("id = ? AND is_active = ?", id, true).First(&gallery)
	if result.Error != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "画册不存在"})
		return
	}

	// 获取画册图片列表
	var images []models.GalleryImage
	result = db.Where("gallery_id = ? AND is_active = ?", id, true).Order("image_order asc").Find(&images)
	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "查询图片失败"})
		return
	}

	// 获取当前用户ID（如果已登录）
	userID, _ := c.Get("userID")
	var userFlowers int = 0
	unlockedMap := make(map[uint]bool)

	if userID != nil {
		// 获取用户小红花数量
		var user models.User
		if err := db.Select("total_flowers").First(&user, userID).Error; err == nil {
			userFlowers = user.TotalFlowers
		}

		// 获取已解锁的图片ID
		var unlocks []models.GalleryUnlock
		db.Where("user_id = ? AND gallery_id = ?", userID, id).Find(&unlocks)
		for _, unlock := range unlocks {
			unlockedMap[unlock.ImageID] = true
		}
	}

	// 构建响应
	imageResponses := make([]ImageWithUnlock, len(images))
	for i, img := range images {
		isUnlocked := unlockedMap[img.ID]
		imageResponses[i] = ImageWithUnlock{
			ID:          img.ID,
			GalleryID:   img.GalleryID,
			ImageURL:    img.ImageURL,
			ImageOrder:  img.ImageOrder,
			Title:       img.Title,
			UnlockPrice: img.UnlockPrice,
			IsActive:    img.IsActive,
			IsUnlocked:  isUnlocked,
			CanUnlock:   userFlowers >= img.UnlockPrice && !isUnlocked,
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"data": gin.H{
			"gallery":     gallery,
			"images":      imageResponses,
			"user_flowers": userFlowers,
		},
	})
}

// ========================================
// 解锁图片请求结构
// ========================================
type UnlockImageRequest struct {
	// 无需请求参数，从URL获取图片ID
}

// ========================================
// 解锁画册图片
// ========================================
func unlockGalleryImage(c *gin.Context, db *gorm.DB) {
	// 获取用户ID
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "请先登录"})
		return
	}

	// 获取图片ID
	imageID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的图片ID"})
		return
	}

	// 获取图片信息
	var image models.GalleryImage
	if err := db.Preload("Gallery").First(&image, imageID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "图片不存在"})
		return
	}

	// 检查是否已解锁
	var existingUnlock models.GalleryUnlock
	if err := db.Where("user_id = ? AND image_id = ?", userID, imageID).First(&existingUnlock).Error; err == nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "该图片已解锁"})
		return
	}

	// 获取用户信息
	var user models.User
	if err := db.First(&user, userID).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "用户不存在"})
		return
	}

	// 检查小红花是否足够
	if user.TotalFlowers < image.UnlockPrice {
		c.JSON(http.StatusBadRequest, gin.H{
			"error":           "小红花不足",
			"required":        image.UnlockPrice,
			"current_flowers": user.TotalFlowers,
		})
		return
	}

	// 开启事务
	tx := db.Begin()

	// 1. 创建解锁记录
	unlock := models.GalleryUnlock{
		UserID:       userID.(uint),
		GalleryID:    image.GalleryID,
		ImageID:      uint(imageID),
		FlowersSpent: image.UnlockPrice,
	}
	if err := tx.Create(&unlock).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "创建解锁记录失败"})
		return
	}

	// 2. 创建小红花消耗记录（负数）
	reason := fmt.Sprintf("解锁画册「%s」第%d页", image.Gallery.Title, image.ImageOrder)
	flowerReward := models.FlowerReward{
		UserID: userID.(uint),
		Amount: -image.UnlockPrice,
		Reason: reason,
		Source: "gallery_unlock",
	}
	if err := tx.Create(&flowerReward).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "创建消耗记录失败"})
		return
	}

	// 3. 扣减用户小红花
	if err := tx.Model(&models.User{}).
		Where("id = ? AND total_flowers >= ?", userID, image.UnlockPrice).
		UpdateColumn("total_flowers", gorm.Expr("total_flowers - ?", image.UnlockPrice)).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "扣减小红花失败"})
		return
	}

	// 提交事务
	tx.Commit()

	// 返回成功结果
	c.JSON(http.StatusOK, gin.H{
		"message": "解锁成功！",
		"data": gin.H{
			"image_id":         imageID,
			"flowers_spent":    image.UnlockPrice,
			"remaining_flowers": user.TotalFlowers - image.UnlockPrice,
		},
	})
}

// ========================================
// 医生端：获取画册管理列表
// ========================================
func getDoctorGalleryList(c *gin.Context, db *gorm.DB) {
	var galleries []models.Gallery

	// 获取所有画册（包括未启用的）
	result := db.Order("created_at desc").Find(&galleries)
	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "查询画册失败"})
		return
	}

	// 统计每个画册的图片数量
	type GalleryWithCount struct {
		models.Gallery
		ImageCount int64 `json:"image_count"`
	}

	response := make([]GalleryWithCount, len(galleries))
	for i, g := range galleries {
		var count int64
		db.Model(&models.GalleryImage{}).Where("gallery_id = ?", g.ID).Count(&count)
		response[i] = GalleryWithCount{
			Gallery:    g,
			ImageCount: count,
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"data":  response,
		"count": len(response),
	})
}

// ========================================
// 医生端：获取画册图片配置
// ========================================
func getDoctorGalleryDetail(c *gin.Context, db *gorm.DB) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的ID"})
		return
	}

	// 获取画册信息
	var gallery models.Gallery
	if err := db.First(&gallery, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "画册不存在"})
		return
	}

	// 获取图片列表
	var images []models.GalleryImage
	db.Where("gallery_id = ?", id).Order("image_order asc").Find(&images)

	c.JSON(http.StatusOK, gin.H{
		"data": gin.H{
			"gallery": gallery,
			"images":  images,
		},
	})
}

// ========================================
// 医生端：更新图片价格请求
// ========================================
type UpdateImagePriceRequest struct {
	UnlockPrice *int   `json:"unlock_price"`
	Title       string `json:"title"`
	IsActive    *bool  `json:"is_active"`
}

// ========================================
// 医生端：更新图片解锁价格
// ========================================
func updateGalleryImagePrice(c *gin.Context, db *gorm.DB) {
	imageID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的图片ID"})
		return
	}

	// 解析请求
	var req UpdateImagePriceRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求格式错误"})
		return
	}

	// 查找图片
	var image models.GalleryImage
	if err := db.First(&image, imageID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "图片不存在"})
		return
	}

	// 更新字段
	updates := make(map[string]interface{})
	if req.UnlockPrice != nil {
		updates["unlock_price"] = *req.UnlockPrice
	}
	if req.Title != "" {
		updates["title"] = req.Title
	}
	if req.IsActive != nil {
		updates["is_active"] = *req.IsActive
	}

	if len(updates) > 0 {
		if err := db.Model(&image).Updates(updates).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "更新失败"})
			return
		}
		// 重新查询以获取更新后的数据
		db.First(&image, imageID)
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "更新成功",
		"data":    image,
	})
}

// ========================================
// 医生端：添加画册图片
// ========================================
type CreateGalleryImageRequest struct {
	GalleryID   uint   `json:"gallery_id" binding:"required"`
	ImageURL    string `json:"image_url" binding:"required"`
	ImageOrder  int    `json:"image_order"`
	Title       string `json:"title"`
	UnlockPrice int    `json:"unlock_price"`
}

func createGalleryImage(c *gin.Context, db *gorm.DB) {
	var req CreateGalleryImageRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求格式错误"})
		return
	}

	// 检查画册是否存在
	var gallery models.Gallery
	if err := db.First(&gallery, req.GalleryID).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "画册不存在"})
		return
	}

	// 默认解锁价格为1
	unlockPrice := req.UnlockPrice
	if unlockPrice <= 0 {
		unlockPrice = 1
	}

	// 创建图片
	image := models.GalleryImage{
		GalleryID:   req.GalleryID,
		ImageURL:    req.ImageURL,
		ImageOrder:  req.ImageOrder,
		Title:       req.Title,
		UnlockPrice: unlockPrice,
		IsActive:    true,
	}

	if err := db.Create(&image).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "创建失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "添加成功",
		"data":    image,
	})
}

// ========================================
// 医生端：删除画册图片
// ========================================
func deleteGalleryImage(c *gin.Context, db *gorm.DB) {
	imageID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的图片ID"})
		return
	}

	// 软删除（设置为不活跃）
	if err := db.Model(&models.GalleryImage{}).Where("id = ?", imageID).Update("is_active", false).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "删除失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "删除成功"})
}
