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
		doctorTasks.GET("/:id", func(c *gin.Context) { getDoctorTaskDetail(c, db) })
		doctorTasks.PUT("/:id", func(c *gin.Context) { updateDoctorTask(c, db) })
		doctorTasks.DELETE("/:id", func(c *gin.Context) { deleteDoctorTask(c, db) })
	}

	// 患儿端路由
	patientTasks := rg.Group("/patient/doctor-tasks")
	{
		patientTasks.GET("", func(c *gin.Context) { getPatientDoctorTasks(c, db) })
		patientTasks.POST("/:id/complete", func(c *gin.Context) { completeDoctorTask(c, db) })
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
		Title       string     `json:"title" binding:"required"`
		Description string     `json:"description" binding:"required"`
		Difficulty  string     `json:"difficulty"`
		Duration    string     `json:"duration"`
		Icon        string     `json:"icon"`
		DueDate     *time.Time `json:"due_date"`
		PatientIDs  []uint     `json:"patient_ids" binding:"required"`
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
		DoctorID:    user.ID,
		Title:       req.Title,
		Description: req.Description,
		Difficulty:  req.Difficulty,
		Duration:    req.Duration,
		Icon:        req.Icon,
		DueDate:     req.DueDate,
		IsActive:    true,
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
// 查询参数：status (all/pending/completed)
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
		// 统计完成情况
		totalAssignments := len(task.Assignments)
		completedCount := 0
		for _, a := range task.Assignments {
			if a.Status == "completed" {
				completedCount++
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
			"completed_count":    completedCount,
			"pending_count":      totalAssignments - completedCount,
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
			"completed_at":  a.CompletedAt,
			"artwork_id":    a.ArtworkID,
			"patient_note":  a.PatientNote,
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
			"assignment_id": a.ID,
			"task_id":       a.DoctorTaskID,
			"title":         a.DoctorTask.Title,
			"description":   a.DoctorTask.Description,
			"difficulty":    a.DoctorTask.Difficulty,
			"duration":      a.DoctorTask.Duration,
			"icon":          a.DoctorTask.Icon,
			"due_date":      a.DoctorTask.DueDate,
			"status":        a.Status,
			"assigned_at":   a.AssignedAt,
			"completed_at":  a.CompletedAt,
			"artwork_id":    a.ArtworkID,
			"patient_note":  a.PatientNote,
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

	// 查询分配记录
	var assignment models.DoctorTaskAssignment
	if err := db.Where("id = ? AND patient_id = ?", assignmentID, userID).First(&assignment).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "任务不存在或无权限"})
		return
	}

	// 检查是否已完成
	if assignment.Status == "completed" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "任务已完成"})
		return
	}

	// 更新状态
	now := time.Now()
	updates := map[string]interface{}{
		"status":       "completed",
		"completed_at": &now,
	}

	if req.ArtworkID != nil {
		updates["artwork_id"] = req.ArtworkID
	}

	if req.PatientNote != "" {
		updates["patient_note"] = req.PatientNote
	}

	if err := db.Model(&assignment).Updates(updates).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "更新任务状态失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "任务已完成",
		"data": gin.H{
			"assignment_id": assignment.ID,
			"status":        "completed",
			"completed_at":  now,
		},
	})
}
