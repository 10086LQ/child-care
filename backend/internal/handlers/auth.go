// ========================================
// 认证处理器
// ========================================
// 功能：处理用户注册、登录、登出等认证相关请求
// 路由：/api/v1/auth/*
// ========================================

package handlers

import (
	"net/http"
	"time"

	"child-care-backend/internal/models"
	"child-care-backend/pkg/jwt"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

// ========================================
// 请求/响应结构体
// ========================================

// 注册请求
type RegisterRequest struct {
	Username     string `json:"username" binding:"required,min=3,max=50"`
	Password     string `json:"password" binding:"required,min=6,max=100"`
	Email        string `json:"email"`  // 邮箱可选
	Nickname     string `json:"nickname"`
	Age          int    `json:"age"`
	GuardianName string `json:"guardian_name"`  // 监护人姓名
	GuardianPhone string `json:"guardian_phone"` // 监护人电话
}

// 登录请求
type LoginRequest struct {
	Username string `json:"username" binding:"required"`
	Password string `json:"password" binding:"required"`
}

// 登录响应
type LoginResponse struct {
	Token     string       `json:"token"`
	User      UserResponse `json:"user"`
	ExpiresAt time.Time    `json:"expires_at"`
}

// 用户信息响应
type UserResponse struct {
	ID             uint                `json:"id"`
	Username       string              `json:"username"`
	Email          *string             `json:"email,omitempty"`
	Nickname       string              `json:"nickname"`
	Age            int                 `json:"age"`
	Role           string              `json:"role"`
	AvatarURL      string              `json:"avatar_url"`
	PatientProfile *PatientProfileResp `json:"patient_profile,omitempty"`
}

type PatientProfileResp struct {
	ID             uint   `json:"id"`
	Name           string `json:"name"`
	Age            int    `json:"age"`
	Gender         string `json:"gender"`
	GuardianName   string `json:"guardian_name"`
	GuardianPhone  string `json:"guardian_phone"`
	MedicalHistory string `json:"medical_history"`
}

// ========================================
// 注册处理器
// ========================================
// 只允许注册患儿账户
func Register(c *gin.Context, db *gorm.DB) {
	var req RegisterRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求参数无效: " + err.Error()})
		return
	}

	// 检查用户名是否已存在
	var existingUser models.User
	if err := db.Where("username = ?", req.Username).First(&existingUser).Error; err == nil {
		c.JSON(http.StatusConflict, gin.H{"error": "用户名已被使用"})
		return
	}

	// 如果提供了邮箱，检查邮箱是否已存在
	if req.Email != "" {
		if err := db.Where("email = ?", req.Email).First(&existingUser).Error; err == nil {
			c.JSON(http.StatusConflict, gin.H{"error": "邮箱已被注册"})
			return
		}
	}

	// 哈希密码
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "密码加密失败"})
		return
	}

	// 创建用户（默认为患儿角色）
	user := models.User{
		Username:     req.Username,
		PasswordHash: string(hashedPassword),
		Nickname:     req.Nickname,
		Age:          req.Age,
		Role:         models.RolePatient,
		IsActive:     true,
	}
	// 只有邮箱非空时才设置，否则为nil（数据库存储NULL）
	if req.Email != "" {
		user.Email = &req.Email
	}

	// 开启事务
	tx := db.Begin()

	// 创建用户
	if err := tx.Create(&user).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "创建用户失败"})
		return
	}

	// 创建患者档案
	patientProfile := models.PatientProfile{
		UserID:        user.ID,
		Name:          req.Nickname,
		Age:           req.Age,
		GuardianName:  req.GuardianName,
		GuardianPhone: req.GuardianPhone,
	}

	if err := tx.Create(&patientProfile).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "创建患者档案失败"})
		return
	}

	// 提交事务
	tx.Commit()

	// 生成 Token
	token, err := jwt.GenerateToken(user.ID, user.Username, string(user.Role))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "生成 Token 失败"})
		return
	}

	// 返回响应
	c.JSON(http.StatusCreated, gin.H{
		"message": "注册成功",
		"data": LoginResponse{
			Token: token,
			User: UserResponse{
				ID:       user.ID,
				Username: user.Username,
				Email:    user.Email,
				Nickname: user.Nickname,
				Age:      user.Age,
				Role:      string(user.Role),
				AvatarURL: user.AvatarURL, // 注册时返回头像URL
			},
			ExpiresAt: time.Now().Add(24 * time.Hour),
		},
	})
}

// ========================================
// 登录处理器
// ========================================
func Login(c *gin.Context, db *gorm.DB) {
	var req LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求参数无效"})
		return
	}

	// 查找用户
	var user models.User
	if err := db.Where("username = ?", req.Username).First(&user).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "用户名或密码错误"})
		return
	}

	// 检查账户是否激活
	if !user.IsActive {
		c.JSON(http.StatusForbidden, gin.H{"error": "账户已被禁用"})
		return
	}

	// 验证密码
	if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(req.Password)); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "用户名或密码错误"})
		return
	}

	// 更新最后登录时间
	now := time.Now()
	user.LastLoginAt = &now
	db.Save(&user)

	// 构建用户响应
	userResponse := UserResponse{
		ID:        user.ID,
		Username:  user.Username,
		Email:     user.Email,
		Nickname:  user.Nickname,
		Age:       user.Age,
		Role:      string(user.Role),
		AvatarURL: user.AvatarURL, // 登录时返回头像URL
	}

	// 加载患者档案
	if user.Role == models.RolePatient {
		var patientProfile models.PatientProfile
		if err := db.Where("user_id = ?", user.ID).First(&patientProfile).Error; err == nil {
			userResponse.PatientProfile = &PatientProfileResp{
				ID:             patientProfile.ID,
				Name:           patientProfile.Name,
				Age:            patientProfile.Age,
				Gender:         patientProfile.Gender,
				GuardianName:   patientProfile.GuardianName,
				GuardianPhone:  patientProfile.GuardianPhone,
				MedicalHistory: patientProfile.MedicalHistory,
			}
		}
	}

	// 生成 Token
	token, err := jwt.GenerateToken(user.ID, user.Username, string(user.Role))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "生成 Token 失败"})
		return
	}

	// 返回响应
	c.JSON(http.StatusOK, gin.H{
		"message": "登录成功",
		"data": LoginResponse{
			Token:     token,
			User:      userResponse,
			ExpiresAt: time.Now().Add(24 * time.Hour),
		},
	})
}

// ========================================
// 获取当前用户信息
// ========================================
func GetCurrentUser(c *gin.Context, db *gorm.DB) {
	// 从上下文获取用户信息
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	// 查询用户
	var user models.User
	if err := db.First(&user, userID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "用户不存在"})
		return
	}

	// 构建响应
	userResponse := UserResponse{
		ID:        user.ID,
		Username:  user.Username,
		Email:     user.Email,
		Nickname:  user.Nickname,
		Age:       user.Age,
		Role:      string(user.Role),
		AvatarURL: user.AvatarURL,
	}

	// 加载患者档案
	if user.Role == models.RolePatient {
		var patientProfile models.PatientProfile
		if err := db.Where("user_id = ?", user.ID).First(&patientProfile).Error; err == nil {
			userResponse.PatientProfile = &PatientProfileResp{
				ID:             patientProfile.ID,
				Name:           patientProfile.Name,
				Age:            patientProfile.Age,
				Gender:         patientProfile.Gender,
				GuardianName:   patientProfile.GuardianName,
				GuardianPhone:  patientProfile.GuardianPhone,
				MedicalHistory: patientProfile.MedicalHistory,
			}
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"data": userResponse,
	})
}

// ========================================
// 注册认证路由
// ========================================
func SetupAuthRoutes(rg *gin.RouterGroup, db *gorm.DB) {
	auth := rg.Group("/auth")
	{
		// POST /api/v1/auth/register - 用户注册（仅患儿）
		auth.POST("/register", func(c *gin.Context) {
			Register(c, db)
		})

		// POST /api/v1/auth/login - 用户登录
		auth.POST("/login", func(c *gin.Context) {
			Login(c, db)
		})

		// GET /api/v1/auth/me - 获取当前用户信息（需要认证）
		auth.GET("/me", func(c *gin.Context) {
			GetCurrentUser(c, db)
		})
	}
}
