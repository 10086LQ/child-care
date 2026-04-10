// ========================================
// 视频处理器
// ========================================
// 功能：处理视频相关的 HTTP 请求
// 路由：/api/v1/videos/*
// 解锁功能：患儿用小红花解锁视频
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
// 注册视频相关路由
// ========================================
func SetupVideoRoutes(rg *gin.RouterGroup, db *gorm.DB) {
	videos := rg.Group("/videos")
	{
		// GET /api/v1/videos - 获取视频列表（含解锁状态）
		videos.GET("", func(c *gin.Context) {
			getVideos(c, db)
		})

		// POST /api/v1/videos/:id/unlock - 解锁视频
		videos.POST("/:id/unlock", func(c *gin.Context) {
			unlockVideo(c, db)
		})
	}

	// 医生端视频管理路由
	doctorVideos := rg.Group("/doctor/videos")
	{
		// GET /api/v1/doctor/videos - 获取视频管理列表
		doctorVideos.GET("", func(c *gin.Context) {
			getDoctorVideoList(c, db)
		})

		// POST /api/v1/doctor/videos - 添加视频
		doctorVideos.POST("", func(c *gin.Context) {
			createVideo(c, db)
		})

		// PUT /api/v1/doctor/videos/:id - 更新视频信息
		doctorVideos.PUT("/:id", func(c *gin.Context) {
			updateVideo(c, db)
		})

		// DELETE /api/v1/doctor/videos/:id - 删除视频
		doctorVideos.DELETE("/:id", func(c *gin.Context) {
			deleteVideo(c, db)
		})
	}
}

// ========================================
// 视频详情响应结构（含解锁状态）
// ========================================
type VideoWithUnlock struct {
	ID              uint   `json:"id"`
	Title           string `json:"title"`
	Description     string `json:"description"`
	VideoURL        string `json:"video_url"`
	CoverImageURL   string `json:"cover_image_url"`
	VideoOrder      int    `json:"video_order"`
	UnlockPrice     int    `json:"unlock_price"`
	IsActive        bool   `json:"is_active"`
	IsUnlocked      bool   `json:"is_unlocked"`      // 当前用户是否已解锁
	CanUnlock       bool   `json:"can_unlock"`       // 是否可以解锁（小红花足够）
	CanFreeUnlock   bool   `json:"can_free_unlock"`  // 是否可以使用免费次数解锁
}

// ========================================
// 获取视频列表（含解锁状态）
// ========================================
func getVideos(c *gin.Context, db *gorm.DB) {
	// 获取视频列表
	var videos []models.VideoResource
	result := db.Where("is_active = ?", true).Order("video_order asc").Find(&videos)
	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "查询视频失败"})
		return
	}

	// 获取当前用户ID（如果已登录）
	userID, _ := c.Get("userID")
	var userFlowers int = 0
	var freeVideoUnlocks int = 0
	unlockedMap := make(map[uint]bool)

	if userID != nil {
		// 获取用户小红花数量和免费解锁次数
		var user models.User
		if err := db.Select("total_flowers, free_video_unlocks").First(&user, userID).Error; err == nil {
			userFlowers = user.TotalFlowers
			freeVideoUnlocks = user.FreeVideoUnlocks
		}

		// 获取已解锁的视频ID
		var unlocks []models.VideoUnlock
		db.Where("user_id = ?", userID).Find(&unlocks)
		for _, unlock := range unlocks {
			unlockedMap[unlock.VideoID] = true
		}
	}

	// 构建响应
	videoResponses := make([]VideoWithUnlock, len(videos))
	for i, video := range videos {
		isUnlocked := unlockedMap[video.ID]
		videoResponses[i] = VideoWithUnlock{
			ID:            video.ID,
			Title:         video.Title,
			Description:   video.Description,
			VideoURL:      video.VideoURL,
			CoverImageURL: video.CoverImageURL,
			VideoOrder:    video.VideoOrder,
			UnlockPrice:   video.UnlockPrice,
			IsActive:      video.IsActive,
			IsUnlocked:    isUnlocked,
			CanUnlock:     userFlowers >= video.UnlockPrice && !isUnlocked,
			CanFreeUnlock: freeVideoUnlocks > 0 && !isUnlocked,
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"data": gin.H{
			"videos":             videoResponses,
			"user_flowers":       userFlowers,
			"free_video_unlocks": freeVideoUnlocks,
		},
	})
}

// ========================================
// 解锁视频
// ========================================
// 请求体：{ "unlock_type": "flowers" | "free" }
// ========================================
func unlockVideo(c *gin.Context, db *gorm.DB) {
	// 获取用户ID
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "请先登录"})
		return
	}

	// 获取视频ID
	videoID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的视频ID"})
		return
	}

	// 解析请求体
	var req struct {
		UnlockType string `json:"unlock_type"` // "flowers" 或 "free"
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		// 默认使用小红花解锁
		req.UnlockType = "flowers"
	}

	// 获取视频信息
	var video models.VideoResource
	if err := db.First(&video, videoID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "视频不存在"})
		return
	}

	// 检查是否已解锁
	var existingUnlock models.VideoUnlock
	if err := db.Where("user_id = ? AND video_id = ?", userID, videoID).First(&existingUnlock).Error; err == nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "该视频已解锁"})
		return
	}

	// 获取用户信息
	var user models.User
	if err := db.First(&user, userID).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "用户不存在"})
		return
	}

	// 开启事务
	tx := db.Begin()

	// 根据解锁方式处理
	if req.UnlockType == "free" {
		// 使用免费解锁次数
		if user.FreeVideoUnlocks <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"error": "免费解锁次数不足",
			})
			return
		}

		// 1. 创建解锁记录
		unlock := models.VideoUnlock{
			UserID:       userID.(uint),
			VideoID:      uint(videoID),
			FlowersSpent: 0, // 免费解锁，不消耗小红花
		}
		if err := tx.Create(&unlock).Error; err != nil {
			tx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "创建解锁记录失败"})
			return
		}

		// 2. 扣减免费解锁次数
		if err := tx.Model(&models.User{}).
			Where("id = ? AND free_video_unlocks > 0", userID).
			UpdateColumn("free_video_unlocks", gorm.Expr("free_video_unlocks - 1")).Error; err != nil {
			tx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "扣减免费次数失败"})
			return
		}

		// 提交事务
		tx.Commit()

		// 返回成功结果
		c.JSON(http.StatusOK, gin.H{
			"message": "解锁成功！",
			"data": gin.H{
				"video_id":              videoID,
				"unlock_type":           "free",
				"remaining_free_unlocks": user.FreeVideoUnlocks - 1,
			},
		})
	} else {
		// 使用小红花解锁
		if user.TotalFlowers < video.UnlockPrice {
			c.JSON(http.StatusBadRequest, gin.H{
				"error":           "小红花不足",
				"required":        video.UnlockPrice,
				"current_flowers": user.TotalFlowers,
			})
			return
		}

		// 1. 创建解锁记录
		unlock := models.VideoUnlock{
			UserID:       userID.(uint),
			VideoID:      uint(videoID),
			FlowersSpent: video.UnlockPrice,
		}
		if err := tx.Create(&unlock).Error; err != nil {
			tx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "创建解锁记录失败"})
			return
		}

		// 2. 创建小红花消耗记录（负数）
		reason := fmt.Sprintf("解锁视频「%s」", video.Title)
		flowerReward := models.FlowerReward{
			UserID: userID.(uint),
			Amount: -video.UnlockPrice,
			Reason: reason,
			Source: "video_unlock",
		}
		if err := tx.Create(&flowerReward).Error; err != nil {
			tx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "创建消耗记录失败"})
			return
		}

		// 3. 扣减用户小红花
		if err := tx.Model(&models.User{}).
			Where("id = ? AND total_flowers >= ?", userID, video.UnlockPrice).
			UpdateColumn("total_flowers", gorm.Expr("total_flowers - ?", video.UnlockPrice)).Error; err != nil {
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
				"video_id":          videoID,
				"unlock_type":       "flowers",
				"flowers_spent":     video.UnlockPrice,
				"remaining_flowers": user.TotalFlowers - video.UnlockPrice,
			},
		})
	}
}

// ========================================
// 医生端：获取视频管理列表
// ========================================
func getDoctorVideoList(c *gin.Context, db *gorm.DB) {
	var videos []models.VideoResource

	result := db.Order("video_order asc").Find(&videos)
	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "查询视频失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data":  videos,
		"count": len(videos),
	})
}

// ========================================
// 医生端：添加视频请求
// ========================================
type CreateVideoRequest struct {
	Title         string `json:"title" binding:"required"`
	Description   string `json:"description"`
	VideoURL      string `json:"video_url" binding:"required"`
	CoverImageURL string `json:"cover_image_url"`
	VideoOrder    int    `json:"video_order"`
	UnlockPrice   int    `json:"unlock_price"`
}

// ========================================
// 医生端：添加视频
// ========================================
func createVideo(c *gin.Context, db *gorm.DB) {
	var req CreateVideoRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求格式错误"})
		return
	}

	// 默认解锁价格为1
	unlockPrice := req.UnlockPrice
	if unlockPrice <= 0 {
		unlockPrice = 1
	}

	// 创建视频
	video := models.VideoResource{
		Title:         req.Title,
		Description:   req.Description,
		VideoURL:      req.VideoURL,
		CoverImageURL: req.CoverImageURL,
		VideoOrder:    req.VideoOrder,
		UnlockPrice:   unlockPrice,
		IsActive:      true,
	}

	if err := db.Create(&video).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "创建失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "添加成功",
		"data":    video,
	})
}

// ========================================
// 医生端：更新视频请求
// ========================================
type UpdateVideoRequest struct {
	Title         string `json:"title"`
	Description   string `json:"description"`
	VideoURL      string `json:"video_url"`
	CoverImageURL string `json:"cover_image_url"`
	VideoOrder    *int   `json:"video_order"`
	UnlockPrice   *int   `json:"unlock_price"`
	IsActive      *bool  `json:"is_active"`
}

// ========================================
// 医生端：更新视频信息
// ========================================
func updateVideo(c *gin.Context, db *gorm.DB) {
	videoID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的视频ID"})
		return
	}

	var req UpdateVideoRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求格式错误"})
		return
	}

	// 查找视频
	var video models.VideoResource
	if err := db.First(&video, videoID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "视频不存在"})
		return
	}

	// 更新字段
	updates := make(map[string]interface{})
	if req.Title != "" {
		updates["title"] = req.Title
	}
	if req.Description != "" {
		updates["description"] = req.Description
	}
	if req.VideoURL != "" {
		updates["video_url"] = req.VideoURL
	}
	if req.CoverImageURL != "" {
		updates["cover_image_url"] = req.CoverImageURL
	}
	if req.VideoOrder != nil {
		updates["video_order"] = *req.VideoOrder
	}
	if req.UnlockPrice != nil {
		updates["unlock_price"] = *req.UnlockPrice
	}
	if req.IsActive != nil {
		updates["is_active"] = *req.IsActive
	}

	if len(updates) > 0 {
		if err := db.Model(&video).Updates(updates).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "更新失败"})
			return
		}
		// 重新查询以获取更新后的数据
		db.First(&video, videoID)
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "更新成功",
		"data":    video,
	})
}

// ========================================
// 医生端：删除视频
// ========================================
func deleteVideo(c *gin.Context, db *gorm.DB) {
	videoID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的视频ID"})
		return
	}

	// 软删除（设置为不活跃）
	if err := db.Model(&models.VideoResource{}).Where("id = ?", videoID).Update("is_active", false).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "删除失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "删除成功"})
}
