// ========================================
// 医患沟通处理器
// ========================================
// 功能：处理医患双向通信相关的 HTTP 请求
// 路由：/api/v1/conversations/*, /api/v1/messages/*
// 数据隔离：医生只能访问自己参与的会话，患儿只能访问自己的会话
// ========================================

package handlers

import (
	"net/http"
	"strconv"
	"time"

	"child-care-backend/internal/middleware"
	"child-care-backend/internal/models"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

// ========================================
// 注册消息相关路由
// ========================================
func SetupMessageRoutes(rg *gin.RouterGroup, db *gorm.DB) {
	// 会话相关路由
	conversations := rg.Group("/conversations")
	{
		// GET /api/v1/conversations - 获取会话列表
		conversations.GET("", func(c *gin.Context) {
			getConversations(c, db)
		})

		// POST /api/v1/conversations - 创建或获取会话
		conversations.POST("", func(c *gin.Context) {
			createOrGetConversation(c, db)
		})

		// GET /api/v1/conversations/:id - 获取会话详情
		conversations.GET("/:id", func(c *gin.Context) {
			getConversationDetail(c, db)
		})

		// GET /api/v1/conversations/:id/messages - 获取会话消息
		conversations.GET("/:id/messages", func(c *gin.Context) {
			getConversationMessages(c, db)
		})

		// POST /api/v1/conversations/:id/messages - 发送消息
		conversations.POST("/:id/messages", func(c *gin.Context) {
			sendConversationMessage(c, db)
		})

		// PUT /api/v1/conversations/:id/read - 标记会话消息已读
		conversations.PUT("/:id/read", func(c *gin.Context) {
			markConversationRead(c, db)
		})

		// DELETE /api/v1/conversations/:id - 删除会话
		conversations.DELETE("/:id", func(c *gin.Context) {
			deleteConversation(c, db)
		})
	}

	// 旧消息接口（兼容）
	messages := rg.Group("/messages")
	{
		messages.GET("", func(c *gin.Context) {
			getMessages(c, db)
		})
		messages.POST("", func(c *gin.Context) {
			sendMessage(c, db)
		})
		messages.PUT("/:id/read", func(c *gin.Context) {
			markMessageRead(c, db)
		})
		messages.DELETE("/:id", func(c *gin.Context) {
			deleteMessage(c, db)
		})
	}

	// 医生专属消息路由
	doctorMessages := rg.Group("/doctor")
	{
		// GET /api/v1/doctor/conversations - 医生获取所有会话
		doctorMessages.GET("/conversations", func(c *gin.Context) {
			getDoctorConversations(c, db)
		})

		// GET /api/v1/doctor/message-templates - 获取消息模板
		doctorMessages.GET("/message-templates", func(c *gin.Context) {
			getMessageTemplates(c, db)
		})

		// POST /api/v1/doctor/messages/send - 医生发送消息给患儿
		doctorMessages.POST("/messages/send", func(c *gin.Context) {
			doctorSendMessage(c, db)
		})
	}
}

// ========================================
// 获取会话列表
// ========================================
func getConversations(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	userRole, ok := middleware.GetCurrentUserRole(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	var conversations []models.Conversation

	if userRole == "doctor" {
		// 医生：获取与所有患者的会话
		db.Where("doctor_id = ?", userID).
			Preload("Patient").
			Preload("Patient.PatientProfile").
			Order("last_at DESC").
			Find(&conversations)
	} else {
		// 患儿：获取与医生的会话
		db.Where("patient_id = ?", userID).
			Preload("Doctor").
			Order("last_at DESC").
			Find(&conversations)
	}

	// 计算未读消息数
	type ConversationWithUnread struct {
		models.Conversation
		UnreadCount int `json:"unread_count"`
	}

	var result []ConversationWithUnread
	for _, conv := range conversations {
		var unreadCount int64
		if userRole == "doctor" {
			db.Model(&models.FamilyMessage{}).
				Where("conversation_id = ? AND sender_role = ? AND is_read = ?", conv.ID, "patient", false).
				Count(&unreadCount)
		} else {
			db.Model(&models.FamilyMessage{}).
				Where("conversation_id = ? AND sender_role = ? AND is_read = ?", conv.ID, "doctor", false).
				Count(&unreadCount)
		}

		result = append(result, ConversationWithUnread{
			Conversation: conv,
			UnreadCount:  int(unreadCount),
		})
	}

	c.JSON(http.StatusOK, gin.H{
		"data":  result,
		"count": len(result),
	})
}

// ========================================
// 创建或获取会话
// ========================================
func createOrGetConversation(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	user, ok := middleware.GetCurrentUserRole(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	var req struct {
		PatientID uint `json:"patient_id"` // 医生创建会话时指定患儿ID
	}

	c.ShouldBindJSON(&req)

	var conversation models.Conversation

	if user == "doctor" {
		// 医生指定患儿ID创建会话
		if req.PatientID == 0 {
			c.JSON(http.StatusBadRequest, gin.H{"error": "请指定患儿ID"})
			return
		}

		// 检查会话是否存在
		result := db.Where("doctor_id = ? AND patient_id = ?", userID, req.PatientID).First(&conversation)
		if result.Error == nil {
			// 会话已存在
			db.Preload("Patient").Preload("Patient.PatientProfile").First(&conversation, conversation.ID)
			c.JSON(http.StatusOK, gin.H{"data": conversation})
			return
		}

		// 创建新会话
		conversation = models.Conversation{
			DoctorID:  userID,
			PatientID: req.PatientID,
		}
		if err := db.Create(&conversation).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "创建会话失败"})
			return
		}

		db.Preload("Patient").Preload("Patient.PatientProfile").First(&conversation, conversation.ID)
	} else {
		// 患儿：查找或创建与医生的会话
		// 首先检查是否已有会话
		result := db.Where("patient_id = ?", userID).First(&conversation)
		if result.Error == nil {
			db.Preload("Doctor").First(&conversation, conversation.ID)
			c.JSON(http.StatusOK, gin.H{"data": conversation})
			return
		}

		// 查找可用的医生（这里简化处理，分配给第一个医生）
		var doctor models.User
		if err := db.Where("role = ?", "doctor").First(&doctor).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "暂无可用医生"})
			return
		}

		// 创建新会话
		conversation = models.Conversation{
			DoctorID:  doctor.ID,
			PatientID: userID,
		}
		if err := db.Create(&conversation).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "创建会话失败"})
			return
		}

		db.Preload("Doctor").First(&conversation, conversation.ID)
	}

	c.JSON(http.StatusCreated, gin.H{"data": conversation})
}

// ========================================
// 获取会话详情
// ========================================
func getConversationDetail(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的会话ID"})
		return
	}

	var conversation models.Conversation
	if err := db.First(&conversation, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "会话不存在"})
		return
	}

	// 验证访问权限
	if !validateConversationAccess(db, uint(id), userID) {
		c.JSON(http.StatusForbidden, gin.H{"error": "无权访问此会话"})
		return
	}

	db.Preload("Doctor").Preload("Patient").Preload("Patient.PatientProfile").First(&conversation, id)

	c.JSON(http.StatusOK, gin.H{"data": conversation})
}

// ========================================
// 获取会话消息列表
// ========================================
func getConversationMessages(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	conversationID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的会话ID"})
		return
	}

	// 验证访问权限
	if !validateConversationAccess(db, uint(conversationID), userID) {
		c.JSON(http.StatusForbidden, gin.H{"error": "无权访问此会话"})
		return
	}

	// 分页参数
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "50"))
	offset := (page - 1) * pageSize

	var messages []models.FamilyMessage
	db.Where("conversation_id = ?", conversationID).
		Preload("Sender").
		Order("created_at ASC").
		Offset(offset).
		Limit(pageSize).
		Find(&messages)

	// 获取总数
	var total int64
	db.Model(&models.FamilyMessage{}).Where("conversation_id = ?", conversationID).Count(&total)

	c.JSON(http.StatusOK, gin.H{
		"data":       messages,
		"total":      total,
		"page":       page,
		"page_size":  pageSize,
	})
}

// ========================================
// 发送会话消息
// ========================================
func sendConversationMessage(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	userRole, ok := middleware.GetCurrentUserRole(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	conversationID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的会话ID"})
		return
	}

	// 验证访问权限
	if !validateConversationAccess(db, uint(conversationID), userID) {
		c.JSON(http.StatusForbidden, gin.H{"error": "无权访问此会话"})
		return
	}

	var req struct {
		Content    string `json:"content" binding:"required"`
		IsTemplate bool   `json:"is_template"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求格式错误"})
		return
	}

	// 获取会话信息
	var conversation models.Conversation
	if err := db.First(&conversation, conversationID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "会话不存在"})
		return
	}

	// 确定发送者和接收者
	var senderID, receiverID uint
	var senderRole string

	if userRole == "doctor" {
		senderID = userID
		receiverID = conversation.PatientID
		senderRole = "doctor"
	} else {
		senderID = userID
		receiverID = conversation.DoctorID
		senderRole = "patient"
	}

	// 创建消息
	message := models.FamilyMessage{
		ConversationID: uint(conversationID),
		SenderID:       senderID,
		ReceiverID:     receiverID,
		SenderRole:     senderRole,
		Content:        req.Content,
		IsTemplate:     req.IsTemplate,
	}

	if err := db.Create(&message).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "发送消息失败"})
		return
	}

	// 更新会话最后消息
	now := time.Now()
	conversation.LastMessage = req.Content
	conversation.LastAt = &now
	if userRole == "doctor" {
		conversation.PatientRead = false
	} else {
		conversation.DoctorRead = false
	}
	db.Save(&conversation)

	// 加载发送者信息
	db.Preload("Sender").First(&message, message.ID)

	c.JSON(http.StatusCreated, gin.H{
		"data":    message,
		"message": "消息发送成功",
	})
}

// ========================================
// 标记会话消息已读
// ========================================
func markConversationRead(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	userRole, ok := middleware.GetCurrentUserRole(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	conversationID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的会话ID"})
		return
	}

	// 验证访问权限
	if !validateConversationAccess(db, uint(conversationID), userID) {
		c.JSON(http.StatusForbidden, gin.H{"error": "无权访问此会话"})
		return
	}

	// 标记消息已读
	if userRole == "doctor" {
		// 医生标记患儿发的消息为已读
		db.Model(&models.FamilyMessage{}).
			Where("conversation_id = ? AND sender_role = ? AND is_read = ?", conversationID, "patient", false).
			Update("is_read", true)
		// 更新会话状态
		db.Model(&models.Conversation{}).Where("id = ?", conversationID).Update("doctor_read", true)
	} else {
		// 患儿标记医生发的消息为已读
		db.Model(&models.FamilyMessage{}).
			Where("conversation_id = ? AND sender_role = ? AND is_read = ?", conversationID, "doctor", false).
			Update("is_read", true)
		// 更新会话状态
		db.Model(&models.Conversation{}).Where("id = ?", conversationID).Update("patient_read", true)
	}

	c.JSON(http.StatusOK, gin.H{"message": "已标记为已读"})
}

// ========================================
// 医生获取所有会话
// ========================================
func getDoctorConversations(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	var conversations []models.Conversation
	db.Where("doctor_id = ?", userID).
		Preload("Patient").
		Preload("Patient.PatientProfile").
		Order("last_at DESC").
		Find(&conversations)

	// 计算未读消息数
	type ConversationWithUnread struct {
		models.Conversation
		UnreadCount int `json:"unread_count"`
	}

	var result []ConversationWithUnread
	for _, conv := range conversations {
		var unreadCount int64
		db.Model(&models.FamilyMessage{}).
			Where("conversation_id = ? AND sender_role = ? AND is_read = ?", conv.ID, "patient", false).
			Count(&unreadCount)

		result = append(result, ConversationWithUnread{
			Conversation: conv,
			UnreadCount:  int(unreadCount),
		})
	}

	c.JSON(http.StatusOK, gin.H{
		"data":  result,
		"count": len(result),
	})
}

// ========================================
// 获取消息模板
// ========================================
func getMessageTemplates(c *gin.Context, db *gorm.DB) {
	// 先查询数据库中的模板
	var templates []models.MessageTemplate
	db.Where("is_active = ?", true).Order("sort_order ASC").Find(&templates)

	// 如果数据库中没有模板，返回默认模板
	if len(templates) == 0 {
		templates = getDefaultTemplates()
	}

	c.JSON(http.StatusOK, gin.H{
		"data":  templates,
		"count": len(templates),
	})
}

// ========================================
// 医生发送消息给患儿
// ========================================
func doctorSendMessage(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	userRole, ok := middleware.GetCurrentUserRole(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	// 验证医生权限
	if userRole != "doctor" && userRole != "admin" {
		c.JSON(http.StatusForbidden, gin.H{"error": "无权限"})
		return
	}

	var req struct {
		PatientID uint   `json:"patient_id" binding:"required"`
		Content   string `json:"content" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求格式错误"})
		return
	}

	// 查找或创建会话
	var conversation models.Conversation
	result := db.Where("doctor_id = ? AND patient_id = ?", userID, req.PatientID).First(&conversation)
	if result.Error != nil {
		// 创建新会话
		conversation = models.Conversation{
			DoctorID:  userID,
			PatientID: req.PatientID,
		}
		if err := db.Create(&conversation).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "创建会话失败"})
			return
		}
	}

	// 创建消息
	message := models.FamilyMessage{
		ConversationID: conversation.ID,
		SenderID:       userID,
		ReceiverID:     req.PatientID,
		SenderRole:     "doctor",
		Content:        req.Content,
	}

	if err := db.Create(&message).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "发送消息失败"})
		return
	}

	// 更新会话最后消息
	now := time.Now()
	conversation.LastMessage = req.Content
	conversation.LastAt = &now
	conversation.PatientRead = false
	db.Save(&conversation)

	// 加载发送者信息
	db.Preload("Sender").First(&message, message.ID)

	c.JSON(http.StatusCreated, gin.H{
		"data":    message,
		"message": "消息发送成功",
	})
}

// ========================================
// 删除会话
// ========================================
func deleteConversation(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	conversationID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的会话ID"})
		return
	}

	// 验证访问权限
	if !validateConversationAccess(db, uint(conversationID), userID) {
		c.JSON(http.StatusForbidden, gin.H{"error": "无权删除此会话"})
		return
	}

	// 删除会话中的所有消息
	if err := db.Where("conversation_id = ?", conversationID).Delete(&models.FamilyMessage{}).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "删除消息失败"})
		return
	}

	// 删除会话
	if err := db.Delete(&models.Conversation{}, conversationID).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "删除会话失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "会话已删除"})
}

// ========================================
// 验证会话访问权限
// ========================================
func validateConversationAccess(db *gorm.DB, conversationID uint, userID uint) bool {
	var conversation models.Conversation
	if err := db.First(&conversation, conversationID).Error; err != nil {
		return false
	}

	// 医生或患儿只能访问自己参与的会话
	return conversation.DoctorID == userID || conversation.PatientID == userID
}

// ========================================
// 获取默认消息模板
// ========================================
func getDefaultTemplates() []models.MessageTemplate {
	return []models.MessageTemplate{
		{Title: "表现优秀", Content: "今天的任务完成得很好！继续保持！", Category: "鼓励", Icon: "🌟", SortOrder: 1},
		{Title: "加油鼓励", Content: "你做得很棒，要相信自己！", Category: "鼓励", Icon: "💪", SortOrder: 2},
		{Title: "复诊提醒", Content: "请记得按时复诊，如有问题随时联系。", Category: "提醒", Icon: "📅", SortOrder: 3},
		{Title: "绘画反馈", Content: "你的画作很有创意，色彩搭配很棒！", Category: "反馈", Icon: "🎨", SortOrder: 4},
		{Title: "关怀问候", Content: "最近感觉怎么样？有需要帮助的地方吗？", Category: "问候", Icon: "❤️", SortOrder: 5},
		{Title: "治疗进展", Content: "治疗进展顺利，请保持积极心态。", Category: "反馈", Icon: "🏥", SortOrder: 6},
	}
}

// ========================================
// 旧接口兼容 - 获取用户的所有留言
// ========================================
func getMessages(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	userRole, ok := middleware.GetCurrentUserRole(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	// 新逻辑：获取用户参与的会话中的所有消息
	var conversationIDs []uint
	if userRole == "doctor" {
		db.Model(&models.Conversation{}).Where("doctor_id = ?", userID).Pluck("id", &conversationIDs)
	} else {
		db.Model(&models.Conversation{}).Where("patient_id = ?", userID).Pluck("id", &conversationIDs)
	}

	if len(conversationIDs) == 0 {
		c.JSON(http.StatusOK, gin.H{"data": []models.FamilyMessage{}, "count": 0})
		return
	}

	var messages []models.FamilyMessage
	db.Where("conversation_id IN ?", conversationIDs).
		Preload("Sender").
		Order("created_at desc").
		Find(&messages)

	c.JSON(http.StatusOK, gin.H{
		"data":  messages,
		"count": len(messages),
	})
}

// ========================================
// 旧接口兼容 - 发送新留言
// ========================================
func sendMessage(c *gin.Context, db *gorm.DB) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	userRole, ok := middleware.GetCurrentUserRole(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	var req struct {
		Subject string `json:"subject" binding:"required"`
		Content string `json:"content" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求格式错误"})
		return
	}

	// 获取或创建会话
	var conversation models.Conversation
	if userRole == "doctor" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "医生请使用新版API"})
		return
	}

	// 患儿查找或创建会话
	result := db.Where("patient_id = ?", userID).First(&conversation)
	if result.Error != nil {
		// 查找可用医生
		var doctor models.User
		if err := db.Where("role = ?", "doctor").First(&doctor).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "暂无可用医生"})
			return
		}

		conversation = models.Conversation{
			DoctorID:  doctor.ID,
			PatientID: userID,
		}
		db.Create(&conversation)
	}

	// 合并主题和内容
	fullContent := req.Content
	if req.Subject != "" && req.Subject != "消息" {
		fullContent = "【" + req.Subject + "】\n" + req.Content
	}

	// 创建消息
	message := models.FamilyMessage{
		ConversationID: conversation.ID,
		SenderID:       userID,
		ReceiverID:     conversation.DoctorID,
		SenderRole:     "patient",
		Content:        fullContent,
	}

	// 兼容旧字段
	message.UserID = userID
	message.From = "我"
	message.Subject = req.Subject
	message.Content = req.Content
	message.Avatar = "👤"
	message.IsSent = true

	if result := db.Create(&message); result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "发送留言失败"})
		return
	}

	// 更新会话
	now := time.Now()
	conversation.LastMessage = fullContent
	conversation.LastAt = &now
	conversation.DoctorRead = false
	db.Save(&conversation)

	c.JSON(http.StatusCreated, gin.H{
		"data":    message,
		"message": "留言发送成功",
	})
}

// ========================================
// 旧接口兼容 - 标记留言为已读
// ========================================
func markMessageRead(c *gin.Context, db *gorm.DB) {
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

	var message models.FamilyMessage
	result := db.First(&message, id)

	if result.Error != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "留言不存在"})
		return
	}

	// 验证权限：只有接收者可以标记已读
	if message.ReceiverID != userID {
		c.JSON(http.StatusForbidden, gin.H{"error": "无权操作"})
		return
	}

	message.IsRead = true
	db.Save(&message)

	c.JSON(http.StatusOK, gin.H{"message": "已标记为已读"})
}

// ========================================
// 旧接口兼容 - 删除留言
// ========================================
func deleteMessage(c *gin.Context, db *gorm.DB) {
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

	// 只能删除自己发送的消息
	result := db.Where("id = ? AND sender_id = ?", id, userID).Delete(&models.FamilyMessage{})

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "删除失败"})
		return
	}

	if result.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "留言不存在或无权删除"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "删除成功"})
}
