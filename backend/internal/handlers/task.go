// ========================================
// 任务处理器
// ========================================
// 功能：处理家庭疗愈任务相关的 HTTP 请求
// 路由：/api/v1/tasks/*
// 数据隔离：每个用户只能访问自己的任务数据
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
// 注册任务相关路由
// ========================================
func SetupTaskRoutes(rg *gin.RouterGroup, db *gorm.DB) {
	tasks := rg.Group("/tasks")
	{
		// GET /api/v1/tasks - 获取所有任务（默认任务+用户自定义任务）
		tasks.GET("", func(c *gin.Context) {
			getTasks(c, db)
		})

		// POST /api/v1/tasks - 创建自定义任务
		tasks.POST("", func(c *gin.Context) {
			createTask(c, db)
		})

		// DELETE /api/v1/tasks/:id - 删除自定义任务
		tasks.DELETE("/:id", func(c *gin.Context) {
			deleteTask(c, db)
		})

		// GET /api/v1/tasks/completions - 获取任务完成记录
		tasks.GET("/completions", func(c *gin.Context) {
			getTaskCompletions(c, db)
		})

		// POST /api/v1/tasks/completions - 标记任务完成
		tasks.POST("/completions", func(c *gin.Context) {
			completeTask(c, db)
		})
	}
}

// ========================================
// 获取所有任务（默认任务+用户自定义任务）
// ========================================
func getTasks(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	var tasks []models.Task

	// 获取默认任务（is_default=true）和用户自定义任务
	result := db.Where("is_default = ? OR user_id = ?", true, userID).Order("created_at asc").Find(&tasks)

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "查询任务失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data":  tasks,
		"count": len(tasks),
	})
}

// ========================================
// 创建自定义任务
// ========================================
func createTask(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	var req struct {
		Title       string `json:"title" binding:"required"`
		Description string `json:"description" binding:"required"`
		Difficulty  string `json:"difficulty"`
		Duration    string `json:"duration"`
		Icon        string `json:"icon"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求格式错误"})
		return
	}

	task := models.Task{
		Title:       req.Title,
		Description: req.Description,
		Difficulty:  req.Difficulty,
		Duration:    req.Duration,
		Icon:        req.Icon,
		IsDefault:   false,
		UserID:      &userID,
	}

	if result := db.Create(&task); result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "创建任务失败"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"data":    task,
		"message": "任务创建成功",
	})
}

// ========================================
// 删除自定义任务
// ========================================
func deleteTask(c *gin.Context, db *gorm.DB) {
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

	// 只能删除自己创建的自定义任务
	result := db.Where("id = ? AND user_id = ? AND is_default = ?", id, userID, false).Delete(&models.Task{})

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "删除失败"})
		return
	}

	if result.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "任务不存在或无权删除"})
		return
	}

	// 同时删除相关的完成记录
	db.Where("task_id = ?", id).Delete(&models.TaskCompletion{})

	c.JSON(http.StatusOK, gin.H{"message": "删除成功"})
}

// ========================================
// 获取任务完成记录
// ========================================
func getTaskCompletions(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	var completions []models.TaskCompletion

	result := db.Where("user_id = ?", userID).Order("completed_at desc").Find(&completions)

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "查询完成记录失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data":  completions,
		"count": len(completions),
	})
}

// ========================================
// 标记任务完成
// ========================================
func completeTask(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	var req struct {
		TaskID    uint  `json:"task_id" binding:"required"`
		ArtworkID *uint `json:"artwork_id"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求格式错误"})
		return
	}

	// 检查是否已完成
	var existing models.TaskCompletion
	checkResult := db.Where("user_id = ? AND task_id = ?", userID, req.TaskID).First(&existing)

	if checkResult.Error == nil {
		// 已存在，更新
		existing.ArtworkID = req.ArtworkID
		db.Save(&existing)
		c.JSON(http.StatusOK, gin.H{
			"data":    existing,
			"message": "任务完成记录已更新",
		})
		return
	}

	// 创建新的完成记录
	completion := models.TaskCompletion{
		UserID:      userID,
		TaskID:      req.TaskID,
		ArtworkID:   req.ArtworkID,
		CompletedAt: models.TaskCompletion{}.CompletedAt, // 使用当前时间
	}

	if result := db.Create(&completion); result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "保存完成记录失败"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"data":    completion,
		"message": "任务完成",
	})
}
