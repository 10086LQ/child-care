// ========================================
// 临床评估处理器
// ========================================
// 功能：处理临床评估（疼痛、焦虑、抑郁量表）相关的 HTTP 请求
// 路由：/api/v1/assessments/*
// 数据隔离：每个用户只能访问自己的评估记录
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
// 注册临床评估相关路由
// ========================================
func SetupAssessmentRoutes(rg *gin.RouterGroup, db *gorm.DB) {
	assessments := rg.Group("/assessments")
	{
		// GET /api/v1/assessments - 获取用户的评估记录（可按类型筛选）
		assessments.GET("", func(c *gin.Context) {
			getAssessments(c, db)
		})

		// POST /api/v1/assessments - 创建评估记录
		assessments.POST("", func(c *gin.Context) {
			createAssessment(c, db)
		})

		// DELETE /api/v1/assessments/:id - 删除评估记录
		assessments.DELETE("/:id", func(c *gin.Context) {
			deleteAssessment(c, db)
		})
	}
}

// ========================================
// 获取用户的评估记录
// ========================================
func getAssessments(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	// 可选的类型筛选
	assessmentType := c.Query("type")

	var assessments []models.ClinicalAssessment

	query := db.Where("user_id = ?", userID)
	if assessmentType != "" {
		query = query.Where("assessment_type = ?", models.AssessmentType(assessmentType))
	}

	result := query.Order("created_at desc").Find(&assessments)

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "查询评估记录失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data":  assessments,
		"count": len(assessments),
	})
}

// ========================================
// 创建评估记录
// ========================================
func createAssessment(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	var req struct {
		AssessmentType string `json:"assessment_type" binding:"required"`
		Score          int    `json:"score" binding:"required"`
		Level          string `json:"level"`
		Details        string `json:"details"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求格式错误"})
		return
	}

	assessment := models.ClinicalAssessment{
		UserID:         userID,
		AssessmentType: models.AssessmentType(req.AssessmentType),
		Score:          req.Score,
		Level:          req.Level,
		Details:        req.Details,
	}

	if result := db.Create(&assessment); result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "保存评估记录失败"})
		return
	}

	// ========================================
	// 检测分数是否异常，创建警报记录
	// ========================================
	isAbnormal := false
	alertLevel := models.AlertWarning

	// 根据量表类型判断异常阈值
	switch models.AssessmentType(req.AssessmentType) {
	case models.AssessmentDepression:
		// 抑郁量表：>15分为异常
		if req.Score > 15 {
			isAbnormal = true
			if req.Score > 25 {
				alertLevel = models.AlertDanger
			}
		}
	case models.AssessmentAnxiety:
		// 焦虑量表：>=23分为异常
		if req.Score >= 23 {
			isAbnormal = true
			if req.Score >= 40 {
				alertLevel = models.AlertDanger
			}
		}
	case models.AssessmentPain:
		// 疼痛量表：>=4分为异常
		if req.Score >= 4 {
			isAbnormal = true
			if req.Score >= 8 {
				alertLevel = models.AlertDanger
			}
		}
	}

	// 如果异常，创建警报记录
	if isAbnormal {
		alert := models.AssessmentAlert{
			UserID:         userID,
			AssessmentID:   assessment.ID,
			AssessmentType: models.AssessmentType(req.AssessmentType),
			Score:          req.Score,
			Level:          req.Level,
			AlertLevel:     alertLevel,
			IsRead:         false,
		}
		if result := db.Create(&alert); result.Error != nil {
			// 警报创建失败不影响主流程，仅记录日志
			println("创建评估警报失败:", result.Error.Error())
		}
	}

	c.JSON(http.StatusCreated, gin.H{
		"data":        assessment,
		"message":     "评估记录保存成功",
		"is_abnormal": isAbnormal,
		"alert_level": alertLevel,
	})
}

// ========================================
// 删除评估记录
// ========================================
func deleteAssessment(c *gin.Context, db *gorm.DB) {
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

	result := db.Where("id = ? AND user_id = ?", id, userID).Delete(&models.ClinicalAssessment{})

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
