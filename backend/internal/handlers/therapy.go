// ========================================
// 疗愈会话处理器
// ========================================
// 功能：处理AI叙事疗愈相关的HTTP请求
// 路由：/api/v1/therapy/*
// 数据隔离：患儿只能访问自己的疗愈记录
// ========================================

package handlers

import (
	"encoding/json"
	"fmt"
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
// 注册疗愈相关路由
// ========================================
func SetupTherapyRoutes(rg *gin.RouterGroup, db *gorm.DB) {
	therapy := rg.Group("/therapy")
	{
		// POST /api/v1/therapy/sessions - 创建新的疗愈会话
		therapy.POST("/sessions", func(c *gin.Context) {
			createTherapySession(c, db)
		})

		// GET /api/v1/therapy/sessions - 获取疗愈会话列表
		therapy.GET("/sessions", func(c *gin.Context) {
			getTherapySessions(c, db)
		})

		// GET /api/v1/therapy/sessions/:id - 获取单个疗愈会话详情
		therapy.GET("/sessions/:id", func(c *gin.Context) {
			getTherapySessionDetail(c, db)
		})

		// POST /api/v1/therapy/sessions/:id/messages - 发送消息并获取AI回复
		therapy.POST("/sessions/:id/messages", func(c *gin.Context) {
			sendTherapyMessage(c, db)
		})

		// PUT /api/v1/therapy/sessions/:id/end - 结束疗愈会话
		therapy.PUT("/sessions/:id/end", func(c *gin.Context) {
			endTherapySession(c, db)
		})

		// DELETE /api/v1/therapy/sessions/:id - 删除疗愈会话
		therapy.DELETE("/sessions/:id", func(c *gin.Context) {
			deleteTherapySession(c, db)
		})

		// GET /api/v1/therapy/drawings/:drawingId/session - 获取画作关联的疗愈会话
		therapy.GET("/drawings/:drawingId/session", func(c *gin.Context) {
			getDrawingTherapySession(c, db)
		})
	}

	// 医生端疗愈日志路由
	doctorTherapy := rg.Group("/doctor/therapy")
	{
		// GET /api/v1/doctor/therapy/sessions - 获取所有患者的疗愈会话
		doctorTherapy.GET("/sessions", func(c *gin.Context) {
			getDoctorTherapySessions(c, db)
		})

		// GET /api/v1/doctor/therapy/sessions/:id - 获取疗愈会话详情
		doctorTherapy.GET("/sessions/:id", func(c *gin.Context) {
			getDoctorTherapySessionDetail(c, db)
		})

		// POST /api/v1/doctor/therapy/sessions/:id/analyze - 生成AI分析报告
		doctorTherapy.POST("/sessions/:id/analyze", func(c *gin.Context) {
			generateTherapyAnalysis(c, db)
		})

		// GET /api/v1/doctor/therapy/analyses - 获取分析报告列表
		doctorTherapy.GET("/analyses", func(c *gin.Context) {
			getTherapyAnalyses(c, db)
		})

		// PUT /api/v1/doctor/therapy/analyses/:id/read - 标记分析报告已读
		doctorTherapy.PUT("/analyses/:id/read", func(c *gin.Context) {
			markAnalysisRead(c, db)
		})
	}
}

// ========================================
// 创建新的疗愈会话
// ========================================
func createTherapySession(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	var req struct {
		DrawingID uint `json:"drawing_id" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求格式错误"})
		return
	}

	// 验证画作归属
	var drawing models.Drawing
	if err := db.Where("id = ? AND user_id = ?", req.DrawingID, userID).First(&drawing).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "画作不存在或无权访问"})
		return
	}

	// 检查是否已有进行中的会话
	var existingSession models.TherapySession
	if err := db.Where("drawing_id = ? AND user_id = ? AND status = ?", req.DrawingID, userID, "active").First(&existingSession).Error; err == nil {
		// 已有进行中的会话，返回已有会话
		db.Preload("Messages").First(&existingSession, existingSession.ID)
		c.JSON(http.StatusOK, gin.H{
			"data":    existingSession,
			"message": "已有进行中的会话",
		})
		return
	}

	// 创建会话
	title := "关于《" + drawing.Title + "》的对话"
	session := models.TherapySession{
		UserID:    userID,
		DrawingID: req.DrawingID,
		Title:     title,
		Status:    "active",
		StartedAt: time.Now(),
	}

	if err := db.Create(&session).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "创建会话失败"})
		return
	}

	// 基于画作生成个性化的AI初始问候
	aiClient := config.NewAIServiceClient()
	initialMessage, aiErr := aiClient.GenerateInitialGreeting(drawing.Title, drawing.Description)
	if aiErr != nil {
		// 如果AI失败，使用默认问候
		initialMessage = fmt.Sprintf("你好呀！我是小语，很高兴看到你完成的画作《%s》！看到这幅画，我很好奇，你能跟我分享一下这幅画的故事吗？😊", drawing.Title)
	}

	// 保存AI消息
	aiMsg := models.TherapyMessage{
		SessionID: session.ID,
		Role:      "ai",
		Content:   initialMessage,
	}
	db.Create(&aiMsg)

	// 返回会话信息和初始消息
	db.Preload("Drawing").Preload("Messages").First(&session, session.ID)

	c.JSON(http.StatusCreated, gin.H{
		"data":    session,
		"message": "会话创建成功",
	})
}

// ========================================
// 发送消息并获取AI回复
// ========================================
func sendTherapyMessage(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	sessionID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的会话ID"})
		return
	}

	// 验证会话归属
	var session models.TherapySession
	if err := db.Where("id = ? AND user_id = ?", sessionID, userID).First(&session).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "会话不存在或无权访问"})
		return
	}

	if session.Status != "active" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "会话已结束"})
		return
	}

	var req struct {
		Content string `json:"content" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求格式错误"})
		return
	}

	// 限制消息长度
	if len(req.Content) > 1000 {
		req.Content = req.Content[:1000]
	}

	// 保存用户消息
	userMsg := models.TherapyMessage{
		SessionID: uint(sessionID),
		Role:      "patient",
		Content:   req.Content,
	}
	db.Create(&userMsg)

	// 获取画作信息
	var drawing models.Drawing
	db.First(&drawing, session.DrawingID)

	// 获取历史消息构建上下文
	var messages []models.TherapyMessage
	db.Where("session_id = ?", sessionID).Order("created_at ASC").Find(&messages)

	// 构建画作背景信息（作为系统提示的一部分）
	// 注意：AI看不到画作，只提供标题和描述作为参考
	drawingContext := fmt.Sprintf("\n\n【当前对话的画作信息】\n标题：%s", drawing.Title)
	if drawing.Description != "" {
		drawingContext += fmt.Sprintf("\n描述：%s", drawing.Description)
	}
	drawingContext += "\n\n注意：你看不到这幅画，只能通过标题和描述了解。请使用通用、开放式的问题引导孩子描述画作，不要猜测或假设画作的具体内容。"

	// 构建API请求消息，在系统提示中加入画作信息
	var apiMessages []config.DeepseekMessage
	// 先添加带有画作上下文的系统提示
	apiMessages = append(apiMessages, config.DeepseekMessage{
		Role:    "system",
		Content: config.NarrativeTherapySystemPrompt + drawingContext,
	})

	// 然后添加历史对话
	for _, msg := range messages {
		role := "user"
		if msg.Role == "ai" {
			role = "assistant"
		}
		apiMessages = append(apiMessages, config.DeepseekMessage{
			Role:    role,
			Content: msg.Content,
		})
	}

	// 调用AI获取回复
	aiClient := config.NewAIServiceClient()
	aiResponse, aiErr := aiClient.ChatWithSystem(apiMessages)

	var aiMsg models.TherapyMessage
	if aiErr != nil {
		// AI服务出错，返回提示消息
		aiMsg = models.TherapyMessage{
			SessionID: uint(sessionID),
			Role:      "ai",
			Content:   "抱歉，我现在有点累了，休息一下再来和你聊天吧~ 你可以先休息一下，一会儿再来找我哦！🌱",
		}
	} else {
		aiMsg = models.TherapyMessage{
			SessionID: uint(sessionID),
			Role:      "ai",
			Content:   aiResponse,
		}
	}
	db.Create(&aiMsg)

	c.JSON(http.StatusOK, gin.H{
		"data": gin.H{
			"user_message": userMsg,
			"ai_message":   aiMsg,
		},
	})
}

// ========================================
// 结束疗愈会话
// ========================================
func endTherapySession(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	sessionID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的会话ID"})
		return
	}

	// 验证会话归属
	var session models.TherapySession
	if err := db.Where("id = ? AND user_id = ?", sessionID, userID).First(&session).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "会话不存在或无权访问"})
		return
	}

	if session.Status != "active" {
		c.JSON(http.StatusOK, gin.H{"data": session})
		return
	}

	// 获取所有消息生成摘要
	var messages []models.TherapyMessage
	db.Where("session_id = ?", sessionID).Order("created_at ASC").Find(&messages)

	var summary string
	var emotionTag string

	if len(messages) > 1 {
		var apiMessages []config.DeepseekMessage
		for _, msg := range messages {
			role := "user"
			if msg.Role == "ai" {
				role = "assistant"
			}
			apiMessages = append(apiMessages, config.DeepseekMessage{
				Role:    role,
				Content: msg.Content,
			})
		}

		// 生成会话摘要
		aiClient := config.NewAIServiceClient()
		summary, emotionTag, _ = aiClient.GenerateSessionSummary(apiMessages)
	} else {
		summary = "对话时间较短，暂无摘要"
		emotionTag = "neutral"
	}

	// 更新会话状态
	now := time.Now()
	session.Status = "completed"
	session.EndedAt = &now
	session.Summary = summary
	session.EmotionTag = emotionTag
	db.Save(&session)

	// 预加载关联数据
	db.Preload("Drawing").Preload("Messages").First(&session, session.ID)

	c.JSON(http.StatusOK, gin.H{
		"data":    session,
		"message": "会话已结束",
	})
}

// ========================================
// 获取疗愈会话列表 (患儿端)
// ========================================
func getTherapySessions(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	var sessions []models.TherapySession
	db.Where("user_id = ?", userID).
		Preload("Drawing").
		Order("created_at DESC").
		Find(&sessions)

	c.JSON(http.StatusOK, gin.H{
		"data":  sessions,
		"count": len(sessions),
	})
}

// ========================================
// 获取单个疗愈会话详情 (患儿端)
// ========================================
func getTherapySessionDetail(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	sessionID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的会话ID"})
		return
	}

	var session models.TherapySession
	if err := db.Where("id = ? AND user_id = ?", sessionID, userID).
		Preload("Drawing").
		Preload("Messages").
		First(&session).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "会话不存在或无权访问"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": session})
}

// ========================================
// 获取画作关联的疗愈会话
// ========================================
func getDrawingTherapySession(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	drawingID, err := strconv.Atoi(c.Param("drawingId"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的画作ID"})
		return
	}

	var session models.TherapySession
	result := db.Where("drawing_id = ? AND user_id = ?", drawingID, userID).
		Preload("Drawing").
		Preload("Messages").
		Order("created_at DESC").
		First(&session)

	if result.Error != nil {
		c.JSON(http.StatusOK, gin.H{
			"data":  nil,
			"exist": false,
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data":  session,
		"exist": true,
	})
}

// ========================================
// 删除疗愈会话
// ========================================
func deleteTherapySession(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	sessionID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的会话ID"})
		return
	}

	// 只能删除自己的会话
	result := db.Where("id = ? AND user_id = ?", sessionID, userID).Delete(&models.TherapySession{})

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "删除失败"})
		return
	}

	if result.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "会话不存在或无权删除"})
		return
	}

	// 同时删除关联的消息
	db.Where("session_id = ?", sessionID).Delete(&models.TherapyMessage{})

	c.JSON(http.StatusOK, gin.H{"message": "删除成功"})
}

// ========================================
// 医生端 - 获取所有患者的疗愈会话
// ========================================
func getDoctorTherapySessions(c *gin.Context, db *gorm.DB) {
	_, ok := validateDoctorPermission(c, db)
	if !ok {
		return
	}

	// 可选筛选参数
	patientID := c.Query("patient_id")
	status := c.Query("status")

	query := db.Model(&models.TherapySession{}).
		Preload("User").
		Preload("Drawing")

	if patientID != "" {
		query = query.Where("user_id = ?", patientID)
	}
	if status != "" {
		query = query.Where("status = ?", status)
	}

	var sessions []models.TherapySession
	query.Order("created_at DESC").Find(&sessions)

	c.JSON(http.StatusOK, gin.H{
		"data":  sessions,
		"count": len(sessions),
	})
}

// ========================================
// 医生端 - 获取疗愈会话详情
// ========================================
func getDoctorTherapySessionDetail(c *gin.Context, db *gorm.DB) {
	_, ok := validateDoctorPermission(c, db)
	if !ok {
		return
	}

	sessionID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的会话ID"})
		return
	}

	var session models.TherapySession
	if err := db.Preload("User").
		Preload("Drawing").
		Preload("Messages").
		First(&session, sessionID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "会话不存在"})
		return
	}

	// 同时获取分析报告（如果存在）
	var analysis *models.TherapyAnalysis
	result := db.Where("session_id = ?", sessionID).First(&analysis)
	if result.Error != nil {
		analysis = nil
	}

	c.JSON(http.StatusOK, gin.H{
		"data":     session,
		"analysis": analysis,
	})
}

// ========================================
// 医生端 - 生成AI分析报告
// ========================================
func generateTherapyAnalysis(c *gin.Context, db *gorm.DB) {
	doctorID, ok := validateDoctorPermission(c, db)
	if !ok {
		return
	}

	sessionID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的会话ID"})
		return
	}

	fmt.Printf("🔍 开始为会话 %d 生成分析报告...\n", sessionID)

	// 检查是否已有分析报告
	var existingAnalysis models.TherapyAnalysis
	if err := db.Where("session_id = ?", sessionID).First(&existingAnalysis).Error; err == nil {
		fmt.Printf("✅ 会话 %d 已有分析报告，直接返回\n", sessionID)
		c.JSON(http.StatusOK, gin.H{"data": existingAnalysis})
		return
	}

	// 获取会话和消息
	var session models.TherapySession
	if err := db.Preload("Drawing").Preload("Messages").First(&session, sessionID).Error; err != nil {
		fmt.Printf("❌ 会话 %d 不存在: %v\n", sessionID, err)
		c.JSON(http.StatusNotFound, gin.H{"error": "会话不存在"})
		return
	}

	fmt.Printf("📝 会话 %d 有 %d 条消息\n", sessionID, len(session.Messages))

	if len(session.Messages) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "会话没有消息内容"})
		return
	}

	// 构建消息
	var apiMessages []config.DeepseekMessage
	for _, msg := range session.Messages {
		role := "user"
		if msg.Role == "ai" {
			role = "assistant"
		}
		apiMessages = append(apiMessages, config.DeepseekMessage{
			Role:    role,
			Content: msg.Content,
		})
	}

	// 获取画作信息
	drawingInfo := "画作标题：" + session.Drawing.Title
	if session.Drawing.Description != "" {
		drawingInfo += "，描述：" + session.Drawing.Description
	}

	fmt.Printf("🎨 画作信息: %s\n", drawingInfo)
	fmt.Printf("🤖 正在调用AI生成分析报告...\n")

	// 生成分析报告
	aiClient := config.NewAIServiceClient()
	analysisInput, aiErr := aiClient.GenerateDoctorAnalysis(apiMessages, drawingInfo)

	var analysis models.TherapyAnalysis
	if aiErr != nil {
		fmt.Printf("❌ AI生成分析报告失败: %v\n", aiErr)
		// AI服务出错，返回默认分析
		analysis = models.TherapyAnalysis{
			SessionID:        uint(sessionID),
			PatientID:        session.UserID,
			EmotionalState:   "AI分析服务暂时不可用",
			KeyThemes:        "[]",
			NarrativePattern: "无法分析",
			Suggestions:      "建议稍后重试或进行面对面评估",
			RiskLevel:        "low",
		}
	} else {
		fmt.Printf("✅ AI分析报告生成成功: %+v\n", analysisInput)
		keyThemesJSON, _ := json.Marshal(analysisInput.KeyThemes)
		analysis = models.TherapyAnalysis{
			SessionID:        uint(sessionID),
			PatientID:        session.UserID,
			EmotionalState:   analysisInput.EmotionalState,
			KeyThemes:        string(keyThemesJSON),
			NarrativePattern: analysisInput.NarrativePattern,
			Suggestions:      analysisInput.GetSuggestionsString(),
			RiskLevel:        analysisInput.RiskLevel,
		}
	}

	if err := db.Create(&analysis).Error; err != nil {
		fmt.Printf("❌ 保存分析报告失败: %v\n", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "保存分析报告失败"})
		return
	}

	fmt.Printf("✅ 分析报告已保存，ID: %d\n", analysis.ID)

	// 更新医生阅读状态
	now := time.Now()
	analysis.IsRead = true
	analysis.ReadBy = &doctorID.ID
	analysis.ReadAt = &now
	db.Save(&analysis)

	c.JSON(http.StatusOK, gin.H{"data": analysis})
}

// ========================================
// 医生端 - 获取分析报告列表
// ========================================
func getTherapyAnalyses(c *gin.Context, db *gorm.DB) {
	_, ok := validateDoctorPermission(c, db)
	if !ok {
		return
	}

	patientID := c.Query("patient_id")
	riskLevel := c.Query("risk_level")

	query := db.Model(&models.TherapyAnalysis{}).
		Preload("Session").
		Preload("Patient")

	if patientID != "" {
		query = query.Where("patient_id = ?", patientID)
	}
	if riskLevel != "" {
		query = query.Where("risk_level = ?", riskLevel)
	}

	var analyses []models.TherapyAnalysis
	query.Order("created_at DESC").Find(&analyses)

	c.JSON(http.StatusOK, gin.H{
		"data":  analyses,
		"count": len(analyses),
	})
}

// ========================================
// 医生端 - 标记分析报告已读
// ========================================
func markAnalysisRead(c *gin.Context, db *gorm.DB) {
	doctorID, ok := validateDoctorPermission(c, db)
	if !ok {
		return
	}

	analysisID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的报告ID"})
		return
	}

	var analysis models.TherapyAnalysis
	if err := db.First(&analysis, analysisID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "报告不存在"})
		return
	}

	now := time.Now()
	analysis.IsRead = true
	analysis.ReadBy = &doctorID.ID
	analysis.ReadAt = &now
	db.Save(&analysis)

	c.JSON(http.StatusOK, gin.H{"message": "已标记为已读"})
}
