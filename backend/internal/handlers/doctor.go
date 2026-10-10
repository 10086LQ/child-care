// ========================================
// 医生端处理器
// ========================================
// 功能：处理医生相关的 HTTP 请求
// 路由：/api/v1/doctor/*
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
// 辅助函数：验证医生权限
// ========================================
func validateDoctorPermission(c *gin.Context, db *gorm.DB) (*models.User, bool) {
	userID, ok := middleware.GetCurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return nil, false
	}

	var user models.User
	if err := db.First(&user, userID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "用户不存在"})
		return nil, false
	}

	if user.Role != models.RoleDoctor && user.Role != models.RoleAdmin {
		c.JSON(http.StatusForbidden, gin.H{"error": "无权限访问"})
		return nil, false
	}

	return &user, true
}

// ========================================
// 注册医生相关路由
// ========================================
func SetupDoctorRoutes(rg *gin.RouterGroup, db *gorm.DB) {
	doctor := rg.Group("/doctor")
	{
		// GET /api/v1/doctor/patients - 获取患者列表
		doctor.GET("/patients", func(c *gin.Context) {
			// 从上下文获取用户ID
			userID, ok := middleware.GetCurrentUserID(c)
			if !ok {
				c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
				return
			}

			// 验证用户是否是医生
			var user models.User
			if err := db.First(&user, userID).Error; err != nil {
				c.JSON(http.StatusNotFound, gin.H{"error": "用户不存在"})
				return
			}

			if user.Role != models.RoleDoctor && user.Role != models.RoleAdmin {
				c.JSON(http.StatusForbidden, gin.H{"error": "无权限访问"})
				return
			}

			// 获取所有患者列表
			var patients []models.User
			if err := db.Where("role = ?", models.RolePatient).
				Preload("PatientProfile").
				Order("created_at DESC").
				Find(&patients).Error; err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "查询患者列表失败"})
				return
			}

			// 构建返回数据
			var patientList []gin.H
			for _, patient := range patients {
				patientData := gin.H{
					"id":         patient.ID,
					"username":   patient.Username,
					"nickname":   patient.Nickname,
					"age":        patient.Age,
					"avatar_url": patient.AvatarURL,
					"created_at": patient.CreatedAt,
				}

				// 添加患者档案信息
				if patient.PatientProfile != nil {
					patientData["profile"] = gin.H{
						"name":           patient.PatientProfile.Name,
						"gender":         patient.PatientProfile.Gender,
						"guardian_name":  patient.PatientProfile.GuardianName,
						"guardian_phone": patient.PatientProfile.GuardianPhone,
						"medical_history": patient.PatientProfile.MedicalHistory,
					}
				}

				patientList = append(patientList, patientData)
			}

			c.JSON(http.StatusOK, gin.H{
				"data": patientList,
			})
		})

		// GET /api/v1/doctor/patients/:id - 获取单个患者详情
		doctor.GET("/patients/:id", func(c *gin.Context) {
			// 从上下文获取用户ID
			userID, ok := middleware.GetCurrentUserID(c)
			if !ok {
				c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
				return
			}

			// 验证用户是否是医生
			var user models.User
			if err := db.First(&user, userID).Error; err != nil {
				c.JSON(http.StatusNotFound, gin.H{"error": "用户不存在"})
				return
			}

			if user.Role != models.RoleDoctor && user.Role != models.RoleAdmin {
				c.JSON(http.StatusForbidden, gin.H{"error": "无权限访问"})
				return
			}

			// 获取患者ID
			patientID := c.Param("id")

			// 查询患者信息
			var patient models.User
			if err := db.Where("id = ? AND role = ?", patientID, models.RolePatient).
				Preload("PatientProfile").
				First(&patient).Error; err != nil {
				c.JSON(http.StatusNotFound, gin.H{"error": "患者不存在"})
				return
			}

			// 构建返回数据
			patientData := gin.H{
				"id":         patient.ID,
				"username":   patient.Username,
				"nickname":   patient.Nickname,
				"age":        patient.Age,
				"avatar_url": patient.AvatarURL,
				"created_at": patient.CreatedAt,
			}

			// 添加患者档案信息
			if patient.PatientProfile != nil {
				patientData["profile"] = gin.H{
					"name":           patient.PatientProfile.Name,
					"gender":         patient.PatientProfile.Gender,
					"guardian_name":  patient.PatientProfile.GuardianName,
					"guardian_phone": patient.PatientProfile.GuardianPhone,
					"medical_history": patient.PatientProfile.MedicalHistory,
				}
			}

			c.JSON(http.StatusOK, gin.H{
				"data": patientData,
			})
		})

		// GET /api/v1/doctor/patients/:id/emotions - 获取患者情绪记录
		doctor.GET("/patients/:id/emotions", func(c *gin.Context) {
			// 从上下文获取用户ID
			userID, ok := middleware.GetCurrentUserID(c)
			if !ok {
				c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
				return
			}

			// 验证用户是否是医生
			var user models.User
			if err := db.First(&user, userID).Error; err != nil {
				c.JSON(http.StatusNotFound, gin.H{"error": "用户不存在"})
				return
			}

			if user.Role != models.RoleDoctor && user.Role != models.RoleAdmin {
				c.JSON(http.StatusForbidden, gin.H{"error": "无权限访问"})
				return
			}

			// 获取患者ID
			patientID := c.Param("id")

			// 查询患者的情绪记录
			var emotions []models.EmotionRecord
			if err := db.Where("user_id = ?", patientID).
				Order("date DESC").
				Find(&emotions).Error; err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "查询情绪记录失败"})
				return
			}

			c.JSON(http.StatusOK, gin.H{
				"data": emotions,
			})
		})

		// GET /api/v1/doctor/patients/:id/drawings - 获取患者绘画作品
		doctor.GET("/patients/:id/drawings", func(c *gin.Context) {
			// 从上下文获取用户ID
			userID, ok := middleware.GetCurrentUserID(c)
			if !ok {
				c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
				return
			}

			// 验证用户是否是医生
			var user models.User
			if err := db.First(&user, userID).Error; err != nil {
				c.JSON(http.StatusNotFound, gin.H{"error": "用户不存在"})
				return
			}

			if user.Role != models.RoleDoctor && user.Role != models.RoleAdmin {
				c.JSON(http.StatusForbidden, gin.H{"error": "无权限访问"})
				return
			}

			// 获取患者ID
			patientID := c.Param("id")

			// 查询患者的绘画作品
			var drawings []models.Drawing
			if err := db.Where("user_id = ?", patientID).
				Order("created_at DESC").
				Find(&drawings).Error; err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "查询绘画作品失败"})
				return
			}

			c.JSON(http.StatusOK, gin.H{
				"data": drawings,
			})
		})

		// ========================================
		// 评估异常警报相关接口
		// ========================================

		// GET /api/v1/doctor/alerts - 获取异常警报列表
		doctor.GET("/alerts", func(c *gin.Context) {
			user, ok := validateDoctorPermission(c, db)
			if !ok {
				return
			}

			// 可选筛选参数
			isRead := c.Query("is_read")
			alertLevel := c.Query("alert_level")

			// 构建查询
			query := db.Model(&models.AssessmentAlert{}).Preload("User")

			if isRead != "" {
				if isRead == "true" {
					query = query.Where("is_read = ?", true)
				} else {
					query = query.Where("is_read = ?", false)
				}
			}

			if alertLevel != "" {
				query = query.Where("alert_level = ?", models.AlertLevel(alertLevel))
			}

			// 查询警报列表
			var alerts []models.AssessmentAlert
			if err := query.Order("created_at DESC").Find(&alerts).Error; err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "查询警报列表失败"})
				return
			}

			// 构建返回数据
			var alertList []gin.H
			for _, alert := range alerts {
				alertData := gin.H{
					"id":              alert.ID,
					"user_id":         alert.UserID,
					"assessment_id":   alert.AssessmentID,
					"assessment_type": alert.AssessmentType,
					"score":           alert.Score,
					"level":           alert.Level,
					"alert_level":     alert.AlertLevel,
					"is_read":         alert.IsRead,
					"read_by":         alert.ReadBy,
					"read_at":         alert.ReadAt,
					"created_at":      alert.CreatedAt,
				}

				// 添加患者信息
				if alert.User.ID != 0 {
					alertData["patient"] = gin.H{
						"id":       alert.User.ID,
						"username": alert.User.Username,
						"nickname": alert.User.Nickname,
						"avatar_url": alert.User.AvatarURL,
					}
				}

				alertList = append(alertList, alertData)
			}

			// 统计未读数量
			var unreadCount int64
			db.Model(&models.AssessmentAlert{}).Where("is_read = ?", false).Count(&unreadCount)

			c.JSON(http.StatusOK, gin.H{
				"data":         alertList,
				"unread_count": unreadCount,
				"doctor_id":    user.ID,
			})
		})

		// PUT /api/v1/doctor/alerts/:id/read - 标记警报为已读
		doctor.PUT("/alerts/:id/read", func(c *gin.Context) {
			user, ok := validateDoctorPermission(c, db)
			if !ok {
				return
			}

			alertID := c.Param("id")

			// 更新警报状态
			now := time.Now()
			result := db.Model(&models.AssessmentAlert{}).
				Where("id = ?", alertID).
				Updates(map[string]interface{}{
					"is_read":  true,
					"read_by":  user.ID,
					"read_at":  &now,
				})

			if result.Error != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "标记已读失败"})
				return
			}

			if result.RowsAffected == 0 {
				c.JSON(http.StatusNotFound, gin.H{"error": "警报不存在"})
				return
			}

			c.JSON(http.StatusOK, gin.H{
				"message": "已标记为已读",
			})
		})

		// DELETE /api/v1/doctor/alerts/:id - 删除警报
		doctor.DELETE("/alerts/:id", func(c *gin.Context) {
			_, ok := validateDoctorPermission(c, db)
			if !ok {
				return
			}

			alertID := c.Param("id")

			// 删除警报
			result := db.Delete(&models.AssessmentAlert{}, alertID)
			if result.Error != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "删除警报失败"})
				return
			}

			if result.RowsAffected == 0 {
				c.JSON(http.StatusNotFound, gin.H{"error": "警报不存在"})
				return
			}

			c.JSON(http.StatusOK, gin.H{
				"message": "删除成功",
			})
		})

		// GET /api/v1/doctor/patients/:id/alerts - 获取单个患者的异常警报
		doctor.GET("/patients/:id/alerts", func(c *gin.Context) {
			_, ok := validateDoctorPermission(c, db)
			if !ok {
				return
			}

			patientID := c.Param("id")

			var alerts []models.AssessmentAlert
			if err := db.Where("user_id = ?", patientID).
				Order("created_at DESC").
				Find(&alerts).Error; err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "查询患者警报失败"})
				return
			}

			c.JSON(http.StatusOK, gin.H{
				"data": alerts,
			})
		})

		// GET /api/v1/doctor/patients/:id/assessments - 获取单个患者的评估记录
		doctor.GET("/patients/:id/assessments", func(c *gin.Context) {
			_, ok := validateDoctorPermission(c, db)
			if !ok {
				return
			}

			patientID := c.Param("id")

			// 可选的类型筛选
			assessmentType := c.Query("type")

			var assessments []models.ClinicalAssessment
			query := db.Where("user_id = ?", patientID)

			if assessmentType != "" {
				query = query.Where("assessment_type = ?", models.AssessmentType(assessmentType))
			}

			if err := query.Order("created_at DESC").Find(&assessments).Error; err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "查询评估记录失败"})
				return
			}

			c.JSON(http.StatusOK, gin.H{
				"data": assessments,
			})
		})

		// ========================================
		// 获取所有患者的评估记录
		// ========================================
		doctor.GET("/assessments", func(c *gin.Context) {
			_, ok := validateDoctorPermission(c, db)
			if !ok {
				return
			}

			// 可选的筛选参数
			assessmentType := c.Query("type")
			patientID := c.Query("patient_id")

			// 构建查询
			query := db.Model(&models.ClinicalAssessment{}).Preload("User")

			if assessmentType != "" {
				query = query.Where("assessment_type = ?", models.AssessmentType(assessmentType))
			}

			if patientID != "" {
				query = query.Where("user_id = ?", patientID)
			}

			// 查询评估记录
			var assessments []models.ClinicalAssessment
			if err := query.Order("created_at DESC").Find(&assessments).Error; err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "查询评估记录失败"})
				return
			}

			// 构建返回数据
			var assessmentList []gin.H
			for _, assessment := range assessments {
				assessmentData := gin.H{
					"id":              assessment.ID,
					"user_id":         assessment.UserID,
					"assessment_type": assessment.AssessmentType,
					"score":           assessment.Score,
					"level":           assessment.Level,
					"details":         assessment.Details,
					"created_at":      assessment.CreatedAt,
				}

				// 添加患者信息
				if assessment.User.ID != 0 {
					assessmentData["patient"] = gin.H{
						"id":         assessment.User.ID,
						"username":   assessment.User.Username,
						"nickname":   assessment.User.Nickname,
						"avatar_url": assessment.User.AvatarURL,
					}
				}

				assessmentList = append(assessmentList, assessmentData)
			}

			c.JSON(http.StatusOK, gin.H{
				"data":  assessmentList,
				"count": len(assessmentList),
			})
		})

		// ========================================
		// 获取评估统计数据
		// ========================================
		doctor.GET("/assessments/stats", func(c *gin.Context) {
			_, ok := validateDoctorPermission(c, db)
			if !ok {
				return
			}

			// 总评估次数
			var totalCount int64
			db.Model(&models.ClinicalAssessment{}).Count(&totalCount)

			// 按类型统计
			var painCount, anxietyCount, depressionCount int64
			db.Model(&models.ClinicalAssessment{}).Where("assessment_type = ?", models.AssessmentPain).Count(&painCount)
			db.Model(&models.ClinicalAssessment{}).Where("assessment_type = ?", models.AssessmentAnxiety).Count(&anxietyCount)
			db.Model(&models.ClinicalAssessment{}).Where("assessment_type = ?", models.AssessmentDepression).Count(&depressionCount)

			// 今日评估次数
			today := time.Now().Format("2006-01-02")
			var todayCount int64
			db.Model(&models.ClinicalAssessment{}).Where("DATE(created_at) = ?", today).Count(&todayCount)

			// 异常评估次数（来自警报表）
			var abnormalCount int64
			db.Model(&models.AssessmentAlert{}).Where("is_read = ?", false).Count(&abnormalCount)

			c.JSON(http.StatusOK, gin.H{
				"total_count":      totalCount,
				"today_count":      todayCount,
				"abnormal_count":   abnormalCount,
				"pain_count":       painCount,
				"anxiety_count":    anxietyCount,
				"depression_count": depressionCount,
			})
		})

		// ========================================
		// 获取患者评估趋势分析
		// ========================================
		doctor.GET("/patients/:id/assessment-trend", func(c *gin.Context) {
			_, ok := validateDoctorPermission(c, db)
			if !ok {
				return
			}

			patientID := c.Param("id")
			assessmentType := c.Query("type") // depression, anxiety, pain

			// 构建查询
			query := db.Where("user_id = ?", patientID)
			if assessmentType != "" {
				query = query.Where("assessment_type = ?", models.AssessmentType(assessmentType))
			}

			// 获取最近20条评估记录
			var assessments []models.ClinicalAssessment
			if err := query.Order("created_at ASC").Limit(20).Find(&assessments).Error; err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "查询评估记录失败"})
				return
			}

			if len(assessments) == 0 {
				c.JSON(http.StatusOK, gin.H{
					"data":       []interface{}{},
					"trend":      "无数据",
					"suggestion": "暂无评估记录，建议引导患者进行评估",
				})
				return
			}

			// 计算趋势
			var trend string
			var trendSuggestion string
			if len(assessments) >= 2 {
				// 比较最近两次评估
				lastTwo := assessments[len(assessments)-2:]
				scoreDiff := lastTwo[1].Score - lastTwo[0].Score

				if scoreDiff > 5 {
					trend = "上升趋势 ⬆️"
					trendSuggestion = "分数上升明显，建议密切关注患者状态，必要时进行干预"
				} else if scoreDiff < -5 {
					trend = "下降趋势 ⬇️"
					trendSuggestion = "分数下降明显，说明干预措施可能有效，继续保持"
				} else {
					trend = "平稳 ➡️"
					trendSuggestion = "分数变化不大，建议持续监测"
				}
			} else {
				trend = "数据不足"
				trendSuggestion = "建议进行更多评估以获取趋势分析"
			}

			// 计算平均值和最高/最低分
			var totalScore int
			maxScore := assessments[0].Score
			minScore := assessments[0].Score
			for _, a := range assessments {
				totalScore += a.Score
				if a.Score > maxScore {
					maxScore = a.Score
				}
				if a.Score < minScore {
					minScore = a.Score
				}
			}
			avgScore := float64(totalScore) / float64(len(assessments))

			c.JSON(http.StatusOK, gin.H{
				"data":          assessments,
				"trend":         trend,
				"trend_detail":  trendSuggestion,
				"avg_score":     avgScore,
				"max_score":     maxScore,
				"min_score":     minScore,
				"total_records": len(assessments),
			})
		})

		// ========================================
		// 情绪追踪相关接口
		// ========================================

		// GET /api/v1/doctor/emotions - 获取所有患者的情绪记录
		doctor.GET("/emotions", func(c *gin.Context) {
			_, ok := validateDoctorPermission(c, db)
			if !ok {
				return
			}

			// 可选的筛选参数
			patientID := c.Query("patient_id")
			startDate := c.Query("start_date")
			endDate := c.Query("end_date")

			// 构建查询
			query := db.Model(&models.EmotionRecord{})

			if patientID != "" {
				query = query.Where("user_id = ?", patientID)
			}

			if startDate != "" {
				query = query.Where("date >= ?", startDate)
			}

			if endDate != "" {
				query = query.Where("date <= ?", endDate)
			}

			// 查询情绪记录
			var emotions []models.EmotionRecord
			if err := query.Order("date DESC, created_at DESC").Find(&emotions).Error; err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "查询情绪记录失败"})
				return
			}

			// 获取患者信息
			userIDs := make([]uint, 0)
			for _, e := range emotions {
				userIDs = append(userIDs, e.UserID)
			}

			var users []models.User
			if len(userIDs) > 0 {
				db.Where("id IN ?", userIDs).Find(&users)
			}

			userMap := make(map[uint]models.User)
			for _, u := range users {
				userMap[u.ID] = u
			}

			// 构建返回数据
			var emotionList []gin.H
			for _, emotion := range emotions {
				emotionData := gin.H{
					"id":         emotion.ID,
					"user_id":    emotion.UserID,
					"emotion":    emotion.Emotion,
					"score":      emotion.Score,
					"note":       emotion.Note,
					"date":       emotion.Date,
					"created_at": emotion.CreatedAt,
				}

				if user, ok := userMap[emotion.UserID]; ok {
					emotionData["patient"] = gin.H{
						"id":         user.ID,
						"username":   user.Username,
						"nickname":   user.Nickname,
						"avatar_url": user.AvatarURL,
					}
				}

				emotionList = append(emotionList, emotionData)
			}

			c.JSON(http.StatusOK, gin.H{
				"data":  emotionList,
				"count": len(emotionList),
			})
		})

		// GET /api/v1/doctor/emotions/stats - 获取情绪统计数据
		doctor.GET("/emotions/stats", func(c *gin.Context) {
			_, ok := validateDoctorPermission(c, db)
			if !ok {
				return
			}

			// 总情绪记录数
			var totalCount int64
			db.Model(&models.EmotionRecord{}).Count(&totalCount)

			// 今日记录数
			today := time.Now().Format("2006-01-02")
			var todayCount int64
			db.Model(&models.EmotionRecord{}).Where("date = ?", today).Count(&todayCount)

			// 按情绪类型统计
			type EmotionStat struct {
				Emotion string
				Count   int64
			}
			var emotionStats []EmotionStat
			db.Model(&models.EmotionRecord{}).
				Select("emotion, count(*) as count").
				Group("emotion").
				Order("count DESC").
				Find(&emotionStats)

			// 近7天每日记录数
			var recentStats []gin.H
			for i := 6; i >= 0; i-- {
				date := time.Now().AddDate(0, 0, -i).Format("2006-01-02")
				var count int64
				db.Model(&models.EmotionRecord{}).Where("date = ?", date).Count(&count)
				recentStats = append(recentStats, gin.H{
					"date":  date,
					"count": count,
				})
			}

			// 记录情绪的患者数量
			var patientCount int64
			db.Model(&models.EmotionRecord{}).Distinct("user_id").Count(&patientCount)

			// ========================================
			// 患者级别统计和关注列表
			// ========================================

			// 情绪到分数的映射（使用中文情绪名称，与前端保持一致）
			emotionScoreMap := map[string]float64{
				"开心": 9, "兴奋": 10, "平静": 7,
				"疲惫": 5,
				"难过": 3, "焦虑": 4, "害怕": 3, "生气": 2,
			}

			// 负面情绪集合（使用中文情绪名称）
			negativeEmotions := map[string]bool{
				"难过": true, "生气": true, "焦虑": true, "害怕": true,
			}

			// 获取所有情绪记录
			var allEmotions []models.EmotionRecord
			db.Order("user_id, date DESC").Find(&allEmotions)

			// 按患者分组统计
			type PatientStat struct {
				UserID          uint
				AvgScore        float64
				Volatility      float64
				DominantEmotion string
				RecordCount     int
				Records         []models.EmotionRecord
			}
			patientStatsMap := make(map[uint]*PatientStat)

			for _, e := range allEmotions {
				if _, exists := patientStatsMap[e.UserID]; !exists {
					patientStatsMap[e.UserID] = &PatientStat{
						UserID:  e.UserID,
						Records: []models.EmotionRecord{},
					}
				}
				patientStatsMap[e.UserID].Records = append(patientStatsMap[e.UserID].Records, e)
				patientStatsMap[e.UserID].RecordCount++
			}

			// 计算每个患者的统计指标
			var patientStats []gin.H
			var attentionPatients []gin.H

			for userID, stat := range patientStatsMap {
				// 计算平均分
				var totalScore float64
				emotionCounts := make(map[string]int)
				for _, r := range stat.Records {
					if score, ok := emotionScoreMap[r.Emotion]; ok {
						totalScore += score
					}
					emotionCounts[r.Emotion]++
				}
				stat.AvgScore = totalScore / float64(len(stat.Records))

				// 计算波动度（标准差）
				if len(stat.Records) > 1 {
					var variance float64
					for _, r := range stat.Records {
						if score, ok := emotionScoreMap[r.Emotion]; ok {
							variance += (score - stat.AvgScore) * (score - stat.AvgScore)
						}
					}
					stat.Volatility = float64(int(variance/float64(len(stat.Records))*100)) / 100
				}

				// 找主要情绪
				maxCount := 0
				for emotion, count := range emotionCounts {
					if count > maxCount {
						maxCount = count
						stat.DominantEmotion = emotion
					}
				}

				// 获取患者信息
				var user models.User
				db.First(&user, userID)

				// 跳过非患者用户（医生、管理员等不应该出现在患者统计中）
				if user.Role != models.RolePatient {
					continue
				}

				// 检查是否需要关注
				alertType := ""
				alertDetail := ""

				// 1. 检查连续负面情绪
				consecutiveNegative := 0
				maxConsecutive := 0
				for _, r := range stat.Records {
					if negativeEmotions[r.Emotion] {
						consecutiveNegative++
						if consecutiveNegative > maxConsecutive {
							maxConsecutive = consecutiveNegative
						}
					} else {
						consecutiveNegative = 0
					}
				}
				if maxConsecutive >= 3 {
					alertType = "continuous_negative"
					alertDetail = "连续负面情绪"
				}

				// 2. 检查情绪波动大
				if stat.Volatility > 3 && alertType == "" {
					alertType = "high_volatility"
					alertDetail = "情绪波动较大"
				}

				// 3. 检查低分
				if stat.AvgScore < 4 && alertType == "" {
					alertType = "low_score"
					alertDetail = "平均情绪分数较低"
				}

				// 获取最新备注
				latestNote := ""
				for _, r := range stat.Records {
					if r.Note != "" {
						latestNote = r.Note
						break
					}
				}

				patientData := gin.H{
					"user_id":          userID,
					"patient": gin.H{
						"id":         user.ID,
						"username":   user.Username,
						"nickname":   user.Nickname,
						"avatar_url": user.AvatarURL,
					},
					"record_count":     stat.RecordCount,
					"avg_score":        float64(int(stat.AvgScore*10)) / 10,
					"volatility":       stat.Volatility,
					"dominant_emotion": stat.DominantEmotion,
					"emotion_counts":   emotionCounts,
					"latest_note":      latestNote,
				}

				patientStats = append(patientStats, patientData)

				// 添加到关注列表
				if alertType != "" {
					attentionPatients = append(attentionPatients, gin.H{
						"user_id":      userID,
						"patient":      patientData["patient"],
						"alert_type":   alertType,
						"alert_detail": alertDetail,
						"avg_score":    patientData["avg_score"],
					})
				}
			}

			// 计算总体平均分
			var totalAvgScore float64
			if len(patientStats) > 0 {
				var sum float64
				for _, p := range patientStats {
					if score, ok := p["avg_score"].(float64); ok {
						sum += score
					}
				}
				totalAvgScore = sum / float64(len(patientStats))
			}

			c.JSON(http.StatusOK, gin.H{
				"total_count":        totalCount,
				"today_count":        todayCount,
				"patient_count":      patientCount,
				"avg_score":          float64(int(totalAvgScore*10)) / 10,
				"emotion_stats":      emotionStats,
				"recent_stats":       recentStats,
				"patient_stats":      patientStats,
				"attention_patients": attentionPatients,
			})
		})
	}
}
