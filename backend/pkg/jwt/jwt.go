// ========================================
// JWT 工具函数
// ========================================
// 功能：生成和验证 JWT Token
// 使用 golang-jwt/jwt/v5 库
// ========================================

package jwt

import (
	"errors"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

// ========================================
// 配置常量
// ========================================
var (
	// JWT 密钥（生产环境应从环境变量读取）
	jwtSecret = []byte("child-care-jwt-secret-key-2026")
	// Token 有效期（24小时）
	tokenExpiry = 24 * time.Hour
)

// ========================================
// Token Claims 结构
// ========================================
type Claims struct {
	UserID   uint   `json:"user_id"`
	Username string `json:"username"`
	Role     string `json:"role"`
	jwt.RegisteredClaims
}

// ========================================
// 生成 JWT Token
// ========================================
func GenerateToken(userID uint, username string, role string) (string, error) {
	// 创建 Claims
	claims := Claims{
		UserID:   userID,
		Username: username,
		Role:     role,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(tokenExpiry)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			Issuer:    "child-care-backend",
		},
	}

	// 创建 Token
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)

	// 签名并生成 Token 字符串
	tokenString, err := token.SignedString(jwtSecret)
	if err != nil {
		return "", err
	}

	return tokenString, nil
}

// ========================================
// 验证 JWT Token
// ========================================
func ValidateToken(tokenString string) (*Claims, error) {
	// 解析 Token
	token, err := jwt.ParseWithClaims(tokenString, &Claims{}, func(token *jwt.Token) (interface{}, error) {
		// 验证签名算法
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, errors.New("无效的签名算法")
		}
		return jwtSecret, nil
	})

	if err != nil {
		return nil, err
	}

	// 提取 Claims
	if claims, ok := token.Claims.(*Claims); ok && token.Valid {
		return claims, nil
	}

	return nil, errors.New("无效的 Token")
}

// ========================================
// 设置 JWT 密钥（用于从环境变量初始化）
// ========================================
func SetSecret(secret string) {
	jwtSecret = []byte(secret)
}
