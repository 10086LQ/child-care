// ========================================
// 医生任务处理器
// ========================================
// 功能：处理医生发布任务的 HTTP 请求
// 路由：/api/v1/doctor/tasks 和 /api/v1/patient/doctor-tasks
// ========================================

package handlers

import (
	"net/http"
	"time"

	"child-care-backend/internal/middleware"
	"child-care-backend/internal/models"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

// ========================================
// 注册医生任务相关路由
// ========================================
func SetupDoctorTaskRoutes(rg *gin.RouterGroup, db *gorm.DB) {
	// 医生端路由
	doctorTasks := rg.Group("/doctor/tasks")
	{
		doctorTasks.POST("", func(c *gin.Context) { createDoctorTask(c, db) })
		doctorTasks.GET("", func(c *gin.Context) { getDoctorTasks(c, db) })
		doctorTasks.GET("/pending-reviews", func(c *gin.Context) { getPendingReviews(c, db) }) // 获取待批阅任务
		doctorTasks.GET("/:id", func(c *gin.Context) { getDoctorTaskDetail(c, db) })
		doctorTasks.PUT("/:id", func(c *gin.Context) { updateDoctorTask(c, db) })
		doctorTasks.DELETE("/:id", func(c *gin.Context) { deleteDoctorTask(c, db) })
		doctorTasks.POST("/:id/review", func(c *gin.Context) { reviewTask(c, db) }) // 批阅任务
	}

	// 患儿端路由
	patientTasks := rg.Group("/patient/doctor-tasks")
	{
		patientTasks.GET("", func(c *gin.Context) { getPatientDoctorTasks(c, db) })
		patientTasks.POST("/:id/complete", func(c *gin.Context) { completeDoctorTask(c, db) })
		patientTasks.GET("/:id/review", func(c *gin.Context) { getTaskReview(c, db) }) // 获取批阅详情
	}

	// 小红花相关路由
	flowers := rg.Group("/patient/flowers")
	{
		flowers.GET("", func(c *gin.Context) { getPatientFlowers(c, db) })
		flowers.GET("/count", func(c *gin.Context) { getPatientFlowersCount(c, db) }) // 轻量级获取数量
	}
}

// ========================================
// 创建医生任务
// ========================================
// POST /api/v1/doctor/tasks
// 请求体：{ title, description, difficulty, duration, icon, due_date, patient_ids }
// ========================================
func createDoctorTask(c *gin.Context, db *gorm.DB) {
	user, ok := validateDoctorPermission(c, db)
	if !ok {
		return
	}

	// 解析请求体
	var req struct {
		Title            string     `json:"title" binding:"required"`
		Description      string     `json:"description" binding:"required"`
		Difficulty       string     `json:"difficulty"`
		Duration         string     `json:"duration"`
		Icon             string     `json:"icon"`
		DueDate          *time.Time `json:"due_date"`
		PatientIDs       []uint     `json:"patient_ids" binding:"required"`
		CompletionReward int        `json:"completion_reward"` // 完成任务即获得的小红花数量
		VideoReward      int        `json:"video_reward"`      // 完成任务可免费解锁的视频数量
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求格式错误: " + err.Error()})
		return
	}

	// 验证至少选择一个患者
	if len(req.PatientIDs) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请至少选择一个患者"})
		return
	}

	// 开启事务
	tx := db.Begin()

	// 创建任务
	task := models.DoctorTask{
		DoctorID:         user.ID,
		Title:            req.Title,
		Description:      req.Description,
		Difficulty:       req.Difficulty,
		Duration:         req.Duration,
		Icon:             req.Icon,
		DueDate:          req.DueDate,
		IsActive:         true,
		CompletionReward: req.CompletionReward, // 完成即获得的小红花
			VideoReward:      req.VideoReward,      // 免费解锁视频数量
	}

	if err := tx.Create(&task).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "创建任务失败"})
		return
	}

	// 创建分配关系
	for _, patientID := range req.PatientIDs {
		// 验证患者是否存在
		var patient models.User
		if err := tx.Where("id = ? AND role = ?", patientID, models.RolePatient).First(&patient).Error; err != nil {
			tx.Rollback()
			c.JSON(http.StatusBadRequest, gin.H{"error": "患者不存在或ID无效"})
			return
		}

		assignment := models.DoctorTaskAssignment{
			DoctorTaskID: task.ID,
			PatientID:    patientID,
			Status:       "pending",
			AssignedAt:   time.Now(),
		}

		if err := tx.Create(&assignment).Error; err != nil {
			tx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "分配任务失败"})
			return
		}
	}

	tx.Commit()

	// 查询完整任务信息（包含分配关系）
	var fullTask models.DoctorTask
	db.Preload("Assignments.Patient").First(&fullTask, task.ID)

	c.JSON(http.StatusCreated, gin.H{
		"data":    fullTask,
		"message": "任务创建成功",
	})
}

// ========================================
// 获取医生发布的任务列表
// ========================================
// GET /api/v1/doctor/tasks
// 返回任务列表，包含各状态统计
// ========================================
func getDoctorTasks(c *gin.Context, db *gorm.DB) {
	user, ok := validateDoctorPermission(c, db)
	if !ok {
		return
	}

	// 查询该医生发布的所有任务
	var tasks []models.DoctorTask
	query := db.Where("doctor_id = ?", user.ID).Preload("Assignments.Patient")

	if err := query.Order("created_at DESC").Find(&tasks).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "查询任务列表失败"})
		return
	}

	// 构建返回数据
	var taskList []gin.H
	for _, task := range tasks {
		// 统计各状态数量
		totalAssignments := len(task.Assignments)
		pendingCount := 0    // 待完成
		submittedCount := 0  // 待批阅
		reviewedCount := 0   // 已批阅

		for _, a := range task.Assignments {
			switch a.Status {
			case "pending":
				pendingCount++
			case "submitted":
				submittedCount++
			case "reviewed":
				reviewedCount++
			}
		}

		taskData := gin.H{
			"id":                 task.ID,
			"title":              task.Title,
			"description":        task.Description,
			"difficulty":         task.Difficulty,
			"duration":           task.Duration,
			"icon":               task.Icon,
			"due_date":           task.DueDate,
			"is_active":          task.IsActive,
			"created_at":         task.CreatedAt,
			"total_assignments":  totalAssignments,
			"pending_count":      pendingCount,
			"submitted_count":    submittedCount,
			"reviewed_count":     reviewedCount,
			"completed_count":    submittedCount + reviewedCount, // 已提交+已批阅 = 已完成
		}

		taskList = append(taskList, taskData)
	}

	c.JSON(http.StatusOK, gin.H{
		"data":  taskList,
		"count": len(taskList),
	})
}

// ========================================
// 获取单个任务详情
// ========================================
// GET /api/v1/doctor/tasks/:id
// 包含评分、评语、小红花信息
// ========================================
func getDoctorTaskDetail(c *gin.Context, db *gorm.DB) {
	user, ok := validateDoctorPermission(c, db)
	if !ok {
		return
	}

	taskID := c.Param("id")

	// 查询任务
	var task models.DoctorTask
	if err := db.Where("id = ? AND doctor_id = ?", taskID, user.ID).
		Preload("Assignments.Patient").
		Preload("Assignments.Artwork").
		First(&task).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "任务不存在"})
		return
	}

	// 构建返回数据
	var assignments []gin.H
	for _, a := range task.Assignments {
		assignmentData := gin.H{
			"id":            a.ID,
			"patient_id":    a.PatientID,
			"status":        a.Status,
			"assigned_at":   a.AssignedAt,
			"submitted_at":  a.SubmittedAt,
			"reviewed_at":   a.ReviewedAt,
			"artwork_id":    a.ArtworkID,
			"patient_note":  a.PatientNote,
			"score":         a.Score,
			"doctor_comment": a.DoctorComment,
			"reward_flowers": a.RewardFlowers,
		}

		// 添加患者信息
		if a.Patient != nil {
			assignmentData["patient"] = gin.H{
				"id":         a.Patient.ID,
				"username":   a.Patient.Username,
				"nickname":   a.Patient.Nickname,
				"avatar_url": a.Patient.AvatarURL,
			}
		}

		// 添加作品信息
		if a.Artwork != nil {
			assignmentData["artwork"] = gin.H{
				"id":          a.Artwork.ID,
				"title":       a.Artwork.Title,
				"image_data":  a.Artwork.ImageData,
				"created_at":  a.Artwork.CreatedAt,
			}
		}

		assignments = append(assignments, assignmentData)
	}

	c.JSON(http.StatusOK, gin.H{
		"data": gin.H{
			"id":           task.ID,
			"title":        task.Title,
			"description":  task.Description,
			"difficulty":   task.Difficulty,
			"duration":     task.Duration,
			"icon":         task.Icon,
			"due_date":     task.DueDate,
			"is_active":    task.IsActive,
			"created_at":   task.CreatedAt,
			"assignments":  assignments,
		},
	})
}

// ========================================
// 更新任务
// ========================================
// PUT /api/v1/doctor/tasks/:id
// ========================================
func updateDoctorTask(c *gin.Context, db *gorm.DB) {
	user, ok := validateDoctorPermission(c, db)
	if !ok {
		return
	}

	taskID := c.Param("id")

	// 查询任务
	var task models.DoctorTask
	if err := db.Where("id = ? AND doctor_id = ?", taskID, user.ID).First(&task).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "任务不存在"})
		return
	}

	// 解析请求体
	var req struct {
		Title       string     `json:"title"`
		Description string     `json:"description"`
		Difficulty  string     `json:"difficulty"`
		Duration    string     `json:"duration"`
		Icon        string     `json:"icon"`
		DueDate     *time.Time `json:"due_date"`
		IsActive    *bool      `json:"is_active"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求格式错误"})
		return
	}

	// 更新字段
	updates := map[string]interface{}{}
	if req.Title != "" {
		updates["title"] = req.Title
	}
	if req.Description != "" {
		updates["description"] = req.Description
	}
	if req.Difficulty != "" {
		updates["difficulty"] = req.Difficulty
	}
	if req.Duration != "" {
		updates["duration"] = req.Duration
	}
	if req.Icon != "" {
		updates["icon"] = req.Icon
	}
	if req.DueDate != nil {
		updates["due_date"] = req.DueDate
	}
	if req.IsActive != nil {
		updates["is_active"] = *req.IsActive
	}

	if len(updates) > 0 {
		if err := db.Model(&task).Updates(updates).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "更新任务失败"})
			return
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"data":    task,
		"message": "任务更新成功",
	})
}

// ========================================
// 删除任务
// ========================================
// DELETE /api/v1/doctor/tasks/:id
// ========================================
func deleteDoctorTask(c *gin.Context, db *gorm.DB) {
	user, ok := validateDoctorPermission(c, db)
	if !ok {
		return
	}

	taskID := c.Param("id")

	// 查询任务
	var task models.DoctorTask
	if err := db.Where("id = ? AND doctor_id = ?", taskID, user.ID).First(&task).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "任务不存在"})
		return
	}

	// 开启事务删除任务和关联的分配记录
	tx := db.Begin()

	// 先查询所有分配记录的ID
	var assignmentIDs []uint
	if err := tx.Model(&models.DoctorTaskAssignment{}).Where("doctor_task_id = ?", task.ID).Pluck("id", &assignmentIDs).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "查询任务分配记录失败"})
		return
	}

	// 删除关联的小红花奖励记录（FlowerReward 有外键引用 DoctorTaskAssignment）
	if len(assignmentIDs) > 0 {
		if err := tx.Where("assignment_id IN ?", assignmentIDs).Delete(&models.FlowerReward{}).Error; err != nil {
			tx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "删除小红花奖励记录失败"})
			return
		}
	}

	// 删除分配记录
	if err := tx.Where("doctor_task_id = ?", task.ID).Delete(&models.DoctorTaskAssignment{}).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "删除任务分配记录失败"})
		return
	}

	// 删除任务
	if err := tx.Delete(&task).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "删除任务失败"})
		return
	}

	tx.Commit()

	c.JSON(http.StatusOK, gin.H{
		"message": "任务删除成功",
	})
}

// ========================================
// 获取分配给当前患儿的任务
// ========================================
// GET /api/v1/patient/doctor-tasks
// 包含评分、评语、小红花信息
// ========================================
func getPatientDoctorTasks(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	// 查询分配给该患者的任务
	var assignments []models.DoctorTaskAssignment
	query := db.Preload("DoctorTask.Doctor").
		Preload("Artwork").
		Where("patient_id = ?", userID).
		Order("assigned_at DESC")

	if err := query.Find(&assignments).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "查询任务失败"})
		return
	}

	// 构建返回数据
	var taskList []gin.H
	for _, a := range assignments {
		if a.DoctorTask == nil {
			continue
		}

		taskData := gin.H{
			"assignment_id":  a.ID,
			"task_id":        a.DoctorTaskID,
			"title":          a.DoctorTask.Title,
			"description":    a.DoctorTask.Description,
			"difficulty":     a.DoctorTask.Difficulty,
			"duration":       a.DoctorTask.Duration,
			"icon":           a.DoctorTask.Icon,
			"due_date":       a.DoctorTask.DueDate,
			"status":         a.Status,
			"assigned_at":    a.AssignedAt,
			"submitted_at":   a.SubmittedAt,
			"reviewed_at":    a.ReviewedAt,
			"artwork_id":     a.ArtworkID,
			"patient_note":   a.PatientNote,
			"score":          a.Score,
			"doctor_comment": a.DoctorComment,
			"reward_flowers": a.RewardFlowers,
		}

		// 添加医生信息
		if a.DoctorTask.Doctor != nil {
			taskData["doctor"] = gin.H{
				"id":       a.DoctorTask.Doctor.ID,
				"nickname": a.DoctorTask.Doctor.Nickname,
				"username": a.DoctorTask.Doctor.Username,
			}
		}

		// 添加作品信息
		if a.Artwork != nil {
			taskData["artwork"] = gin.H{
				"id":         a.Artwork.ID,
				"title":      a.Artwork.Title,
				"image_data": a.Artwork.ImageData,
			}
		}

		taskList = append(taskList, taskData)
	}

	c.JSON(http.StatusOK, gin.H{
		"data":  taskList,
		"count": len(taskList),
	})
}

// ========================================
// 患儿完成任务
// ========================================
// POST /api/v1/patient/doctor-tasks/:id/complete
// 请求体：{ artwork_id, patient_note }
// 状态从 pending 变为 submitted（等待医生批阅）
// 如果任务设置了 completion_reward，立即发放小红花
// ========================================
func completeDoctorTask(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	assignmentID := c.Param("id")

	// 解析请求体
	var req struct {
		ArtworkID   *uint  `json:"artwork_id"`
		PatientNote string `json:"patient_note"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		// 允许空请求体
		req.ArtworkID = nil
		req.PatientNote = ""
	}

	// 查询分配记录（预加载 DoctorTask）
	var assignment models.DoctorTaskAssignment
	if err := db.Preload("DoctorTask").Where("id = ? AND patient_id = ?", assignmentID, userID).First(&assignment).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "任务不存在或无权限"})
		return
	}

	// 检查是否已完成或已提交
	if assignment.Status == "submitted" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "任务已提交，等待医生批阅"})
		return
	}

	if assignment.Status == "reviewed" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "任务已批阅"})
		return
	}

	// 开启事务
	tx := db.Begin()

	// 更新状态为 submitted（等待批阅）
	now := time.Now()
	updates := map[string]interface{}{
		"status":       "submitted",
		"submitted_at": &now,
	}

	if req.ArtworkID != nil {
		updates["artwork_id"] = req.ArtworkID
	}

	if req.PatientNote != "" {
		updates["patient_note"] = req.PatientNote
	}

	if err := tx.Model(&assignment).Updates(updates).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "更新任务状态失败"})
		return
	}

	// 检查是否有完成即获得的小红花奖励
	completionRewardReceived := 0
	videoRewardReceived := 0
	if assignment.DoctorTask != nil && assignment.DoctorTask.CompletionReward > 0 {
		// 创建小红花奖励记录
		reward := models.FlowerReward{
			UserID:       assignment.PatientID,
			AssignmentID: &assignment.ID,
			Amount:       assignment.DoctorTask.CompletionReward,
			Reason:       "完成任务「" + assignment.DoctorTask.Title + "」获得奖励",
			Source:       "task_completion", // 完成即获得的奖励
		}

		if err := tx.Create(&reward).Error; err != nil {
			tx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "创建奖励记录失败"})
			return
		}

		// 更新用户的小红花总数
		if err := tx.Model(&models.User{}).
			Where("id = ?", assignment.PatientID).
			UpdateColumn("total_flowers", gorm.Expr("total_flowers + ?", assignment.DoctorTask.CompletionReward)).
			Error; err != nil {
			tx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "更新小红花数量失败"})
			return
		}

		completionRewardReceived = assignment.DoctorTask.CompletionReward
	}

	// 检查是否有免费解锁视频奖励
	if assignment.DoctorTask != nil && assignment.DoctorTask.VideoReward > 0 {
		// 更新用户的免费解锁视频次数
		if err := tx.Model(&models.User{}).
			Where("id = ?", assignment.PatientID).
			UpdateColumn("free_video_unlocks", gorm.Expr("free_video_unlocks + ?", assignment.DoctorTask.VideoReward)).
			Error; err != nil {
			tx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "更新视频解锁次数失败"})
			return
		}

		videoRewardReceived = assignment.DoctorTask.VideoReward
	}

	tx.Commit()

	c.JSON(http.StatusOK, gin.H{
		"message": "任务已提交，等待医生批阅",
		"data": gin.H{
			"assignment_id":              assignment.ID,
			"status":                     "submitted",
			"submitted_at":               now,
			"completion_reward_received": completionRewardReceived, // 完成即获得的小红花数量
			"video_reward_received":      videoRewardReceived,      // 完成即获得的免费解锁视频次数
		},
	})
}

// ========================================
// 获取待批阅任务列表（医生端）
// ========================================
// GET /api/v1/doctor/tasks/pending-reviews
// 返回状态为 submitted 的任务列表
// ========================================
func getPendingReviews(c *gin.Context, db *gorm.DB) {
	user, ok := validateDoctorPermission(c, db)
	if !ok {
		return
	}

	// 查询该医生发布且状态为 submitted 的任务分配
	var assignments []models.DoctorTaskAssignment
	query := db.Preload("DoctorTask").
		Preload("Patient").
		Preload("Artwork").
		Joins("JOIN doctor_tasks ON doctor_tasks.id = doctor_task_assignments.doctor_task_id").
		Where("doctor_tasks.doctor_id = ? AND doctor_task_assignments.status = ?", user.ID, "submitted").
		Order("doctor_task_assignments.submitted_at DESC")

	if err := query.Find(&assignments).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "查询待批阅任务失败"})
		return
	}

	// 构建返回数据
	var reviewList []gin.H
	for _, a := range assignments {
		reviewData := gin.H{
			"assignment_id": a.ID,
			"task_id":       a.DoctorTaskID,
			"task_title":    a.DoctorTask.Title,
			"task_icon":     a.DoctorTask.Icon,
			"submitted_at":  a.SubmittedAt,
			"patient_note":  a.PatientNote,
			"artwork_id":    a.ArtworkID,
		}

		// 添加患者信息
		if a.Patient != nil {
			reviewData["patient"] = gin.H{
				"id":         a.Patient.ID,
				"nickname":   a.Patient.Nickname,
				"username":   a.Patient.Username,
				"avatar_url": a.Patient.AvatarURL,
			}
		}

		// 添加作品信息
		if a.Artwork != nil {
			reviewData["artwork"] = gin.H{
				"id":         a.Artwork.ID,
				"title":      a.Artwork.Title,
				"image_data": a.Artwork.ImageData,
			}
		}

		reviewList = append(reviewList, reviewData)
	}

	c.JSON(http.StatusOK, gin.H{
		"data":  reviewList,
		"count": len(reviewList),
	})
}

// ========================================
// 批阅/评分任务（医生端）
// ========================================
// POST /api/v1/doctor/tasks/:id/review
// 请求体：{ score: 1-5, comment: "评语", reward_flowers: 0-10 }
// ========================================
func reviewTask(c *gin.Context, db *gorm.DB) {
	user, ok := validateDoctorPermission(c, db)
	if !ok {
		return
	}

	assignmentID := c.Param("id")

	// 解析请求体
	var req struct {
		Score         int    `json:"score" binding:"required,min=1,max=5"`
		Comment       string `json:"comment"`
		RewardFlowers int    `json:"reward_flowers" binding:"min=0,max=10"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求格式错误: " + err.Error()})
		return
	}

	// 查询分配记录
	var assignment models.DoctorTaskAssignment
	if err := db.Preload("DoctorTask").First(&assignment, assignmentID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "任务分配记录不存在"})
		return
	}

	// 验证是否是该医生发布的任务
	if assignment.DoctorTask.DoctorID != user.ID {
		c.JSON(http.StatusForbidden, gin.H{"error": "无权限批阅此任务"})
		return
	}

	// 验证状态是否为 submitted
	if assignment.Status != "submitted" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "任务状态不允许批阅，请等待患儿提交"})
		return
	}

	// 开启事务
	tx := db.Begin()

	// 更新任务分配记录
	now := time.Now()
	updates := map[string]interface{}{
		"status":         "reviewed",
		"reviewed_at":    &now,
		"score":          req.Score,
		"doctor_comment": req.Comment,
		"reward_flowers": req.RewardFlowers,
	}

	if err := tx.Model(&assignment).Updates(updates).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "保存评分失败"})
		return
	}

	// 如果有小红花奖励，创建奖励记录
	if req.RewardFlowers > 0 {
		reward := models.FlowerReward{
			UserID:       assignment.PatientID,
			AssignmentID: &assignment.ID,
			Amount:       req.RewardFlowers,
			Reason:       "完成任务「" + assignment.DoctorTask.Title + "」获得奖励",
			Source:       "task_reward",
		}

		if err := tx.Create(&reward).Error; err != nil {
			tx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "创建奖励记录失败"})
			return
		}

		// 更新用户的小红花总数
		if err := tx.Model(&models.User{}).
			Where("id = ?", assignment.PatientID).
			UpdateColumn("total_flowers", gorm.Expr("total_flowers + ?", req.RewardFlowers)).
			Error; err != nil {
			tx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "更新小红花数量失败"})
			return
		}
	}

	tx.Commit()

	c.JSON(http.StatusOK, gin.H{
		"message": "批阅成功",
		"data": gin.H{
			"assignment_id":  assignment.ID,
			"status":         "reviewed",
			"score":          req.Score,
			"doctor_comment": req.Comment,
			"reward_flowers": req.RewardFlowers,
			"reviewed_at":    now,
		},
	})
}

// ========================================
// 获取任务批阅详情（患儿端）
// ========================================
// GET /api/v1/patient/doctor-tasks/:id/review
// ========================================
func getTaskReview(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	assignmentID := c.Param("id")

	// 查询分配记录
	var assignment models.DoctorTaskAssignment
	if err := db.Preload("DoctorTask.Doctor").
		Where("id = ? AND patient_id = ?", assignmentID, userID).
		First(&assignment).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "任务不存在或无权限"})
		return
	}

	// 只有已批阅的任务才返回详情
	if assignment.Status != "reviewed" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "任务尚未批阅"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data": gin.H{
			"assignment_id":  assignment.ID,
			"task_title":     assignment.DoctorTask.Title,
			"status":         assignment.Status,
			"score":          assignment.Score,
			"doctor_comment": assignment.DoctorComment,
			"reward_flowers": assignment.RewardFlowers,
			"reviewed_at":    assignment.ReviewedAt,
			"doctor": gin.H{
				"id":       assignment.DoctorTask.Doctor.ID,
				"nickname": assignment.DoctorTask.Doctor.Nickname,
			},
		},
	})
}

// ========================================
// 获取患儿小红花记录
// ========================================
// GET /api/v1/patient/flowers
// ========================================
func getPatientFlowers(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	// 获取小红花总数
	var user models.User
	if err := db.First(&user, userID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "用户不存在"})
		return
	}

	// 获取小红花记录
	var rewards []models.FlowerReward
	if err := db.Where("user_id = ?", userID).
		Order("created_at DESC").
		Limit(50).
		Find(&rewards).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "查询奖励记录失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"total_flowers": user.TotalFlowers,
		"rewards":       rewards,
	})
}

// ========================================
// 获取患儿小红花数量（轻量级接口）
// ========================================
// GET /api/v1/patient/flowers/count
// 仅返回小红花总数，用于导航栏快速刷新
// ========================================
func getPatientFlowersCount(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	// 获取小红花总数
	var user models.User
	if err := db.Select("total_flowers").First(&user, userID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "用户不存在"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"total_flowers": user.TotalFlowers,
	})
}
