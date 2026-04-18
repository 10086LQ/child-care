// ========================================
// 临床评估处理器
// ========================================
// 功能：处理临床评估（疼痛、焦虑、抑郁量表）相关的 HTTP 请求
// 路由：/api/v1/assessments/*
// 数据隔离：每个用户只能访问自己的评估记录
// ========================================

package handlers

import (
	"encoding/json"
	"net/http"
	"strconv"
	"time"

	"child-care-backend/config"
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

		// POST /api/v1/assessments/:id/analyze - AI智能解读评估记录
		assessments.POST("/:id/analyze", func(c *gin.Context) {
			analyzeAssessment(c, db)
		})

		// GET /api/v1/assessments/:id/analysis - 获取评估记录的AI分析结果
		assessments.GET("/:id/analysis", func(c *gin.Context) {
			getAssessmentAnalysis(c, db)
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

// ========================================
// AI智能解读评估记录
// ========================================
func analyzeAssessment(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	// 获取评估记录ID
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的ID"})
		return
	}

	// 查询评估记录
	var assessment models.ClinicalAssessment
	result := db.Where("id = ?", id).First(&assessment)
	if result.Error != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "评估记录不存在"})
		return
	}

	// 获取用户信息（检查权限：医生可以查看所有，患儿只能查看自己的）
	var currentUser models.User
	db.First(&currentUser, userID)

	if currentUser.Role != models.RoleDoctor && currentUser.Role != models.RoleAdmin {
		if assessment.UserID != userID {
			c.JSON(http.StatusForbidden, gin.H{"error": "无权访问此评估记录"})
			return
		}
	}

	// 如果已经有AI分析结果，直接返回
	if assessment.AIAnalysis != "" {
		c.JSON(http.StatusOK, gin.H{
			"data":    assessment,
			"message": "已有AI分析结果",
		})
		return
	}

	// 获取患者信息
	var patient models.User
	db.First(&patient, assessment.UserID)
	patientInfo := patient.Nickname
	if patientInfo == "" {
		patientInfo = patient.Username
	}

	// 获取历史评估记录（同类型，最近5条）
	var historyRecords []models.ClinicalAssessment
	db.Where("user_id = ? AND assessment_type = ? AND id != ? AND created_at < ?",
		assessment.UserID, assessment.AssessmentType, assessment.ID, assessment.CreatedAt).
		Order("created_at desc").
		Limit(5).
		Find(&historyRecords)

	// 转换为历史数据
	var historyItems []config.AssessmentHistoryItem
	for _, h := range historyRecords {
		historyItems = append(historyItems, config.AssessmentHistoryItem{
			Date:  h.CreatedAt.Format("2006-01-02"),
			Score: h.Score,
			Level: h.Level,
		})
	}

	// 调用AI服务进行分析
	aiClient := config.NewAIServiceClient()
	analysisResult, err := aiClient.GenerateAssessmentAnalysis(
		string(assessment.AssessmentType),
		assessment.Score,
		assessment.Level,
		assessment.Details,
		historyItems,
		patientInfo,
	)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "AI分析失败: " + err.Error()})
		return
	}

	// 更新评估记录，保存AI分析结果
	now := time.Now()
	keyFindingsJSON, _ := json.Marshal(analysisResult.KeyFindings)
	suggestionsJSON, _ := json.Marshal(analysisResult.Suggestions)

	updates := map[string]interface{}{
		"ai_analysis":   analysisResult.Summary,
		"risk_level":    analysisResult.RiskLevel,
		"key_findings":  string(keyFindingsJSON),
		"suggestions":   string(suggestionsJSON),
		"analyzed_at":   &now,
	}

	if analysisResult.TrendAnalysis != "" {
		updates["details"] = assessment.Details + "\n\n## 趋势分析\n" + analysisResult.TrendAnalysis
	}

	db.Model(&assessment).Updates(updates)

	// 重新查询更新后的数据
	db.First(&assessment, assessment.ID)

	c.JSON(http.StatusOK, gin.H{
		"data":    assessment,
		"message": "AI分析完成",
	})
}

// ========================================
// 获取评估记录的AI分析结果
// ========================================
func getAssessmentAnalysis(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	// 获取评估记录ID
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的ID"})
		return
	}

	// 查询评估记录
	var assessment models.ClinicalAssessment
	result := db.Where("id = ?", id).First(&assessment)
	if result.Error != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "评估记录不存在"})
		return
	}

	// 获取用户信息（检查权限）
	var currentUser models.User
	db.First(&currentUser, userID)

	if currentUser.Role != models.RoleDoctor && currentUser.Role != models.RoleAdmin {
		if assessment.UserID != userID {
			c.JSON(http.StatusForbidden, gin.H{"error": "无权访问此评估记录"})
			return
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"data": assessment,
	})
}
