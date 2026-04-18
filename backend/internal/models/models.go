// ========================================
// 数据模型定义
// ========================================
// 功能：定义数据库表对应的 Go 结构体
// 使用 GORM ORM 框架
// ========================================

package models

import (
	"time"
)

// ========================================
// 用户角色枚举
// ========================================
type UserRole string

const (
	RolePatient UserRole = "patient" // 患儿
	RoleDoctor  UserRole = "doctor"  // 医生
	RoleAdmin   UserRole = "admin"   // 管理员
)

// ========================================
// 用户模型
// ========================================
type User struct {
	ID              uint      `gorm:"primaryKey" json:"id"`
	Username        string    `gorm:"uniqueIndex;size:50;not null" json:"username"`
	Email           *string   `gorm:"size:100" json:"email,omitempty"` // 使用指针，空值存储为NULL，避免唯一约束冲突
	PasswordHash    string    `gorm:"size:255" json:"-"` // 不返回给前端
	Nickname        string    `gorm:"size:100" json:"nickname"`
	Age             int       `json:"age,omitempty"`
	AvatarURL       string    `gorm:"size:500" json:"avatar_url,omitempty"`
	Role            UserRole  `gorm:"type:user_role;default:patient" json:"role"`
	IsActive        bool      `gorm:"default:true" json:"is_active"`
	LastLoginAt     *time.Time `json:"last_login_at,omitempty"`
	TotalFlowers    int       `gorm:"default:0" json:"total_flowers"`    // 小红花总数
	FreeVideoUnlocks int      `gorm:"default:0" json:"free_video_unlocks"` // 免费解锁视频次数
	CreatedAt       time.Time `json:"created_at"`
	UpdatedAt       time.Time `json:"updated_at"`

	// 关联
	PatientProfile *PatientProfile `gorm:"foreignKey:UserID" json:"patient_profile,omitempty"`
}

// ========================================
// 患者档案模型
// ========================================
type PatientProfile struct {
	ID            uint      `gorm:"primaryKey" json:"id"`
	UserID        uint      `gorm:"uniqueIndex;not null" json:"user_id"`
	Name          string    `gorm:"size:100" json:"name"`
	Age           int       `json:"age,omitempty"`
	Gender        string    `gorm:"size:10" json:"gender,omitempty"`
	GuardianName  string    `gorm:"size:100" json:"guardian_name,omitempty"`  // 监护人姓名
	GuardianPhone string    `gorm:"size:20" json:"guardian_phone,omitempty"` // 监护人电话
	MedicalHistory string   `gorm:"type:text" json:"medical_history,omitempty"`
	CreatedAt     time.Time `json:"created_at"`
	UpdatedAt     time.Time `json:"updated_at"`
}

// ========================================
// 心情记录模型
// ========================================
type MoodType string

const (
	MoodHappy   MoodType = "happy"
	MoodExcited MoodType = "excited"
	MoodCalm    MoodType = "calm"
	MoodSad     MoodType = "sad"
	MoodAngry   MoodType = "angry"
	MoodTired   MoodType = "tired"
	MoodAnxious MoodType = "anxious"
	MoodScared  MoodType = "scared"
)

type Mood struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	UserID    uint      `gorm:"index;not null" json:"user_id"`
	MoodType  MoodType  `gorm:"type:mood_type;not null" json:"mood_type"`
	Emoji     string    `gorm:"size:10" json:"emoji"`
	Note      string    `gorm:"type:text" json:"note,omitempty"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

// ========================================
// 绘画作品模型
// ========================================
type Drawing struct {
	ID          uint      `gorm:"primaryKey" json:"id"`
	UserID      uint      `gorm:"index;not null" json:"user_id"`
	Title       string    `gorm:"size:200" json:"title"`
	ImageData   string    `gorm:"type:text" json:"image_data"`
	Description string    `gorm:"type:text" json:"description,omitempty"`
	IsPublic    bool      `gorm:"default:false" json:"is_public"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

// ========================================
// 故事记录模型
// ========================================
type Story struct {
	ID         uint      `gorm:"primaryKey" json:"id"`
	UserID     uint      `gorm:"index;not null" json:"user_id"`
	DrawingID  uint      `json:"drawing_id"`
	Title      string    `gorm:"size:200" json:"title"`
	AudioURL   string    `gorm:"type:text" json:"audio_url"`
	Duration   int       `json:"duration"` // 秒
	CreatedAt  time.Time `json:"created_at"`
	UpdatedAt  time.Time `json:"updated_at"`
}

// ========================================
// 画册模型
// ========================================
type Gallery struct {
	ID           uint      `gorm:"primaryKey" json:"id"`
	Title        string    `gorm:"size:200;not null" json:"title"`
	Description  string    `gorm:"type:text" json:"description"`
	CoverImageURL string   `gorm:"type:text" json:"cover_image_url"`
	Category     string    `gorm:"size:50" json:"category"`
	IsActive     bool      `gorm:"default:true" json:"is_active"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

// ========================================
// 任务模型（家庭疗愈任务）
// ========================================
type Task struct {
	ID          uint   `gorm:"primaryKey" json:"id"`
	Title       string `gorm:"size:200;not null" json:"title"`
	Description string `gorm:"type:text" json:"description"`
	Difficulty  string `gorm:"size:20" json:"difficulty"`  // 简单、中等、困难
	Duration    string `gorm:"size:50" json:"duration"`    // 预计时长
	Icon        string `gorm:"size:10" json:"icon"`        // emoji 图标
	IsDefault   bool   `gorm:"default:false" json:"is_default"` // 是否为默认任务
	UserID      *uint  `json:"user_id,omitempty"`          // 自定义任务的创建者（null表示系统默认任务）
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

// ========================================
// 任务完成记录模型
// ========================================
type TaskCompletion struct {
	ID          uint      `gorm:"primaryKey" json:"id"`
	UserID      uint      `gorm:"index;not null" json:"user_id"`
	TaskID      uint      `gorm:"index;not null" json:"task_id"`
	ArtworkID   *uint     `json:"artwork_id,omitempty"`    // 关联的作品ID
	CompletedAt time.Time `json:"completed_at"`
	CreatedAt   time.Time `json:"created_at"`
}

// ========================================
// 医患会话模型
// ========================================
// 功能：管理医生与患儿之间的对话关系
// ========================================
type Conversation struct {
	ID          uint       `gorm:"primaryKey" json:"id"`
	DoctorID    uint       `gorm:"index;not null" json:"doctor_id"`     // 医生ID
	PatientID   uint       `gorm:"index;not null" json:"patient_id"`   // 患儿ID
	LastMessage string     `gorm:"type:text" json:"last_message"`       // 最后一条消息内容
	LastAt      *time.Time `json:"last_at,omitempty"`                   // 最后消息时间
	DoctorRead  bool       `gorm:"default:true" json:"doctor_read"`    // 医生是否已读
	PatientRead bool       `gorm:"default:false" json:"patient_read"`  // 患儿是否已读
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`

	// 关联
	Doctor  *User `gorm:"foreignKey:DoctorID" json:"doctor,omitempty"`
	Patient *User `gorm:"foreignKey:PatientID" json:"patient,omitempty"`
}

// ========================================
// 家庭留言模型 (重构支持双向通信)
// ========================================
type FamilyMessage struct {
	ID             uint      `gorm:"primaryKey" json:"id"`
	ConversationID uint      `gorm:"index;not null" json:"conversation_id"` // 关联会话ID
	SenderID       uint      `gorm:"index;not null" json:"sender_id"`       // 发送者ID
	ReceiverID     uint      `gorm:"index;not null" json:"receiver_id"`     // 接收者ID
	SenderRole     string    `gorm:"size:20;not null" json:"sender_role"`   // 发送者角色: doctor/patient
	Content        string    `gorm:"type:text;not null" json:"content"`     // 消息内容
	IsRead         bool      `gorm:"default:false" json:"is_read"`          // 接收者是否已读
	IsTemplate     bool      `gorm:"default:false" json:"is_template"`      // 是否为模板消息
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`

	// 关联
	Conversation *Conversation `gorm:"foreignKey:ConversationID" json:"conversation,omitempty"`
	Sender       *User         `gorm:"foreignKey:SenderID" json:"sender,omitempty"`

	// 兼容旧字段（保留用于旧数据兼容）
	UserID  uint   `gorm:"index" json:"user_id,omitempty"`
	From    string `gorm:"size:100" json:"from,omitempty"`
	Subject string `gorm:"size:200" json:"subject,omitempty"`
	Avatar  string `gorm:"size:10" json:"avatar,omitempty"`
	IsSent  bool   `gorm:"default:false" json:"is_sent,omitempty"` // true=用户发送, false=收到
}

// ========================================
// 消息模板模型
// ========================================
// 功能：存储医生快捷回复模板
// ========================================
type MessageTemplate struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	Title     string    `gorm:"size:200;not null" json:"title"`    // 模板标题
	Content   string    `gorm:"type:text;not null" json:"content"` // 模板内容
	Category  string    `gorm:"size:50" json:"category"`           // 分类: 鼓励/提醒/反馈/问候
	Icon      string    `gorm:"size:10" json:"icon"`               // emoji图标
	SortOrder int       `gorm:"default:0" json:"sort_order"`       // 排序
	IsActive  bool      `gorm:"default:true" json:"is_active"`     // 是否启用
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

// ========================================
// 情绪记录模型
// ========================================
type EmotionRecord struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	UserID    uint      `gorm:"index;not null" json:"user_id"`
	Emotion   string    `gorm:"size:50;not null" json:"emotion"`  // 情绪类型
	Score     int       `json:"score,omitempty"`                  // 情绪分数 1-10
	Note      string    `gorm:"type:text" json:"note,omitempty"`  // 备注
	Date      string    `gorm:"size:20" json:"date"`              // 记录日期 YYYY-MM-DD
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

// ========================================
// 临床评估类型枚举
// ========================================
type AssessmentType string

const (
	AssessmentPain       AssessmentType = "pain"       // 疼痛量表
	AssessmentAnxiety    AssessmentType = "anxiety"    // 焦虑量表
	AssessmentDepression AssessmentType = "depression" // 抑郁量表
)

// ========================================
// 临床评估记录模型
// ========================================
type ClinicalAssessment struct {
	ID              uint           `gorm:"primaryKey" json:"id"`
	UserID          uint           `gorm:"index;not null" json:"user_id"`
	AssessmentType  AssessmentType `gorm:"type:varchar(20);not null" json:"assessment_type"`
	Score           int            `json:"score"`                  // 总分
	Level           string         `gorm:"size:50" json:"level"`   // 评估等级/结果
	Details         string         `gorm:"type:text" json:"details,omitempty"` // 详细结果 JSON
	// AI智能解读字段
	AIAnalysis      string         `gorm:"type:text" json:"ai_analysis,omitempty"`      // AI生成的解读报告
	RiskLevel       string         `gorm:"size:20" json:"risk_level,omitempty"`         // 风险等级: low, medium, high
	KeyFindings     string         `gorm:"type:text" json:"key_findings,omitempty"`     // 关键发现(JSON数组)
	Suggestions     string         `gorm:"type:text" json:"suggestions,omitempty"`      // 干预建议
	AnalyzedAt      *time.Time     `json:"analyzed_at,omitempty"`                       // AI分析时间
	CreatedAt       time.Time      `json:"created_at"`
	UpdatedAt       time.Time      `json:"updated_at"`

	// 关联
	User *User `gorm:"foreignKey:UserID" json:"user,omitempty"`
}

// ========================================
// 用户设置模型
// ========================================
type UserSettings struct {
	ID           uint      `gorm:"primaryKey" json:"id"`
	UserID       uint      `gorm:"uniqueIndex;not null" json:"user_id"`
	Theme        string    `gorm:"size:20;default:'light'" json:"theme"`
	Language     string    `gorm:"size:10;default:'zh'" json:"language"`
	Notifications bool     `gorm:"default:true" json:"notifications"`
	SoundEffects  bool     `gorm:"default:true" json:"sound_effects"`
	ExtraSettings string   `gorm:"type:text" json:"extra_settings,omitempty"` // 其他设置 JSON
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

// ========================================
// 警报级别枚举
// ========================================
type AlertLevel string

const (
	AlertWarning AlertLevel = "warning" // 警告（轻度/中度异常）
	AlertDanger  AlertLevel = "danger"  // 危险（重度异常）
)

// ========================================
// 评估异常警报模型
// ========================================
// 功能：存储患儿测评异常记录，供医生查看
// ========================================
type AssessmentAlert struct {
	ID             uint           `gorm:"primaryKey" json:"id"`
	UserID         uint           `gorm:"index;not null" json:"user_id"`                      // 患儿ID
	AssessmentID   uint           `gorm:"index;not null" json:"assessment_id"`                // 关联的评估记录ID
	AssessmentType AssessmentType `gorm:"type:varchar(20);not null" json:"assessment_type"`   // 量表类型
	Score          int            `json:"score"`                                              // 分数
	Level          string         `gorm:"size:50" json:"level"`                               // 等级描述
	AlertLevel     AlertLevel     `gorm:"type:varchar(20);default:'warning'" json:"alert_level"` // 警报级别
	IsRead         bool           `gorm:"default:false" json:"is_read"`                       // 医生是否已读
	ReadBy         *uint          `json:"read_by,omitempty"`                                  // 阅读的医生ID
	ReadAt         *time.Time     `json:"read_at,omitempty"`                                  // 阅读时间
	CreatedAt      time.Time      `json:"created_at"`

	// 关联
	User       User               `gorm:"foreignKey:UserID" json:"user,omitempty"`
}

// ========================================
// 医生发布的任务模型
// ========================================
// 功能：医生可以创建任务并分配给指定患儿
// ========================================
type DoctorTask struct {
	ID               uint       `gorm:"primaryKey" json:"id"`
	DoctorID         uint       `gorm:"index;not null" json:"doctor_id"`           // 发布医生ID
	Title            string     `gorm:"size:200;not null" json:"title"`             // 任务标题
	Description      string     `gorm:"type:text" json:"description"`               // 任务描述
	Difficulty       string     `gorm:"size:20" json:"difficulty"`                  // 难度：简单、中等、困难
	Duration         string     `gorm:"size:50" json:"duration"`                    // 预计时长
	Icon             string     `gorm:"size:10" json:"icon"`                        // emoji 图标
	DueDate          *time.Time `json:"due_date,omitempty"`                         // 截止日期（可选）
	IsActive         bool       `gorm:"default:true" json:"is_active"`              // 是否启用
	CompletionReward int        `gorm:"default:0" json:"completion_reward"`         // 完成任务即获得的小红花数量
	VideoReward      int        `gorm:"default:0" json:"video_reward"`              // 完成任务可免费解锁的视频数量
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`

	// 关联
	Doctor      *User                  `gorm:"foreignKey:DoctorID" json:"doctor,omitempty"`
	Assignments []DoctorTaskAssignment `gorm:"foreignKey:DoctorTaskID" json:"assignments,omitempty"`
}

// ========================================
// 医生任务分配模型
// ========================================
// 功能：记录任务与患者的分配关系（多对多）
// 状态流转：pending(待完成) -> submitted(已提交/等待批阅) -> reviewed(已批阅)
// ========================================
type DoctorTaskAssignment struct {
	ID            uint       `gorm:"primaryKey" json:"id"`
	DoctorTaskID  uint       `gorm:"index;not null" json:"doctor_task_id"`      // 医生任务ID
	PatientID     uint       `gorm:"index;not null" json:"patient_id"`           // 患儿ID
	Status        string     `gorm:"size:20;default:'pending'" json:"status"`    // 状态：pending, submitted, reviewed
	AssignedAt    time.Time  `json:"assigned_at"`                                // 分配时间
	SubmittedAt   *time.Time `json:"submitted_at,omitempty"`                     // 提交时间
	ReviewedAt    *time.Time `json:"reviewed_at,omitempty"`                      // 批阅时间
	ArtworkID     *uint      `json:"artwork_id,omitempty"`                       // 关联的作品ID
	PatientNote   string     `gorm:"type:text" json:"patient_note,omitempty"`    // 患儿反馈备注

	// 评分相关字段
	Score         *int       `json:"score,omitempty"`                            // 评分 1-5
	DoctorComment string     `gorm:"type:text" json:"doctor_comment,omitempty"`  // 医生评语
	RewardFlowers int        `gorm:"default:0" json:"reward_flowers"`            // 小红花奖励数量

	CreatedAt     time.Time  `json:"created_at"`
	UpdatedAt     time.Time  `json:"updated_at"`

	// 关联
	DoctorTask *DoctorTask `gorm:"foreignKey:DoctorTaskID" json:"doctor_task,omitempty"`
	Patient    *User       `gorm:"foreignKey:PatientID" json:"patient,omitempty"`
	Artwork    *Drawing    `gorm:"foreignKey:ArtworkID" json:"artwork,omitempty"`
}

// ========================================
// 小红花奖励记录模型
// ========================================
// 功能：记录患儿获得小红花的历史
// ========================================
type FlowerReward struct {
	ID           uint      `gorm:"primaryKey" json:"id"`
	UserID       uint      `gorm:"index;not null" json:"user_id"`              // 患儿ID
	AssignmentID *uint     `json:"assignment_id,omitempty"`                    // 关联的任务分配ID
	Amount       int       `gorm:"not null" json:"amount"`                     // 小红花数量
	Reason       string    `gorm:"size:200" json:"reason"`                     // 奖励原因
	Source       string    `gorm:"size:50" json:"source"`                      // 来源：task_reward, system, etc.
	CreatedAt    time.Time `json:"created_at"`

	// 关联
	User       *User                 `gorm:"foreignKey:UserID" json:"user,omitempty"`
	Assignment *DoctorTaskAssignment `gorm:"foreignKey:AssignmentID" json:"assignment,omitempty"`
}

// ========================================
// 画册图片模型
// ========================================
// 功能：存储画册中每一张图片的信息和解锁价格
// ========================================
type GalleryImage struct {
	ID           uint      `gorm:"primaryKey" json:"id"`
	GalleryID    uint      `gorm:"index;not null" json:"gallery_id"`       // 所属画册ID
	ImageURL     string    `gorm:"type:text;not null" json:"image_url"`    // 图片路径
	ImageOrder   int       `gorm:"not null;default:0" json:"image_order"`  // 图片顺序
	Title        string    `gorm:"size:200" json:"title"`                   // 图片标题
	UnlockPrice  int       `gorm:"not null;default:1" json:"unlock_price"` // 解锁需要的小红花（默认1朵）
	IsActive     bool      `gorm:"default:true" json:"is_active"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`

	// 关联
	Gallery *Gallery `gorm:"foreignKey:GalleryID" json:"gallery,omitempty"`
}

// ========================================
// 画册解锁记录模型
// ========================================
// 功能：记录用户解锁画册图片的历史
// ========================================
type GalleryUnlock struct {
	ID           uint      `gorm:"primaryKey" json:"id"`
	UserID       uint      `gorm:"index;not null" json:"user_id"`          // 患儿ID
	GalleryID    uint      `gorm:"index;not null" json:"gallery_id"`
	ImageID      uint      `gorm:"index;not null" json:"image_id"`
	FlowersSpent int       `gorm:"not null" json:"flowers_spent"`          // 消耗的小红花
	CreatedAt    time.Time `json:"created_at"`

	// 关联
	User    *User         `gorm:"foreignKey:UserID" json:"user,omitempty"`
	Gallery *Gallery      `gorm:"foreignKey:GalleryID" json:"gallery,omitempty"`
	Image   *GalleryImage `gorm:"foreignKey:ImageID" json:"image,omitempty"`
}

// ========================================
// 视频资源模型
// ========================================
// 功能：存储医疗场景视频信息和解锁价格
// ========================================
type VideoResource struct {
	ID            uint      `gorm:"primaryKey" json:"id"`
	Title         string    `gorm:"size:200;not null" json:"title"`          // 视频标题
	Description   string    `gorm:"type:text" json:"description"`            // 视频描述
	VideoURL      string    `gorm:"type:text" json:"video_url"`              // 视频链接（B站嵌入链接）
	CoverImageURL string    `gorm:"type:text" json:"cover_image_url"`        // 封面图片
	VideoOrder    int       `gorm:"not null;default:0" json:"video_order"`   // 排序
	UnlockPrice   int       `gorm:"not null;default:1" json:"unlock_price"`  // 解锁需要的小红花（默认1朵）
	IsActive      bool      `gorm:"default:true" json:"is_active"`
	CreatedAt     time.Time `json:"created_at"`
	UpdatedAt     time.Time `json:"updated_at"`
}

// ========================================
// 视频解锁记录模型
// ========================================
// 功能：记录用户解锁视频的历史
// ========================================
type VideoUnlock struct {
	ID           uint      `gorm:"primaryKey" json:"id"`
	UserID       uint      `gorm:"index;not null" json:"user_id"`          // 患儿ID
	VideoID      uint      `gorm:"index;not null" json:"video_id"`
	FlowersSpent int       `gorm:"not null" json:"flowers_spent"`          // 消耗的小红花
	CreatedAt    time.Time `json:"created_at"`

	// 关联
	User  *User          `gorm:"foreignKey:UserID" json:"user,omitempty"`
	Video *VideoResource `gorm:"foreignKey:VideoID" json:"video,omitempty"`
}

// ========================================
// 疗愈会话模型
// ========================================
// 功能：记录患儿与AI的叙事疗愈对话会话
// ========================================
type TherapySession struct {
	ID         uint       `gorm:"primaryKey" json:"id"`
	UserID     uint       `gorm:"index;not null" json:"user_id"`              // 患儿ID
	DrawingID  uint       `gorm:"index" json:"drawing_id"`                    // 关联的绘画作品ID
	Title      string     `gorm:"size:200" json:"title"`                      // 会话标题(自动生成)
	Status     string     `gorm:"size:20;default:'active'" json:"status"`     // 状态: active, completed
	StartedAt  time.Time  `json:"started_at"`                                 // 开始时间
	EndedAt    *time.Time `json:"ended_at,omitempty"`                         // 结束时间
	Summary    string     `gorm:"type:text" json:"summary,omitempty"`         // AI生成的会话摘要
	EmotionTag string     `gorm:"size:100" json:"emotion_tag,omitempty"`      // 情绪标签
	CreatedAt  time.Time  `json:"created_at"`
	UpdatedAt  time.Time  `json:"updated_at"`

	// 关联
	User     *User            `gorm:"foreignKey:UserID" json:"user,omitempty"`
	Drawing  *Drawing         `gorm:"foreignKey:DrawingID" json:"drawing,omitempty"`
	Messages []TherapyMessage `gorm:"foreignKey:SessionID" json:"messages,omitempty"`
}

// ========================================
// 疗愈对话消息模型
// ========================================
// 功能：记录疗愈会话中的每一条对话
// ========================================
type TherapyMessage struct {
	ID          uint      `gorm:"primaryKey" json:"id"`
	SessionID   uint      `gorm:"index;not null" json:"session_id"`        // 所属会话ID
	Role        string    `gorm:"size:20;not null" json:"role"`            // 角色: ai, patient
	Content     string    `gorm:"type:text;not null" json:"content"`       // 消息内容
	MessageType string    `gorm:"size:20;default:'text'" json:"message_type"` // 类型: text, image
	ImageURL    string    `gorm:"type:text" json:"image_url,omitempty"`   // 图片URL(如果是图片消息)
	CreatedAt   time.Time `json:"created_at"`

	// 关联
	Session *TherapySession `gorm:"foreignKey:SessionID" json:"session,omitempty"`
}

// ========================================
// 疗愈分析报告模型
// ========================================
// 功能：存储AI对疗愈会话的分析报告，供医生查看
// ========================================
type TherapyAnalysis struct {
	ID               uint       `gorm:"primaryKey" json:"id"`
	SessionID        uint       `gorm:"uniqueIndex;not null" json:"session_id"`        // 关联会话ID
	PatientID        uint       `gorm:"index;not null" json:"patient_id"`              // 患儿ID
	EmotionalState   string     `gorm:"type:text" json:"emotional_state"`              // 情绪状态分析
	KeyThemes        string     `gorm:"type:text" json:"key_themes"`                   // 关键主题(JSON数组)
	NarrativePattern string     `gorm:"type:text" json:"narrative_pattern"`            // 叙事模式分析
	Suggestions      string     `gorm:"type:text" json:"suggestions"`                  // 干预建议
	RiskLevel        string     `gorm:"size:20;default:'low'" json:"risk_level"`       // 风险等级: low, medium, high
	IsRead           bool       `gorm:"default:false" json:"is_read"`                  // 医生是否已读
	ReadBy           *uint      `json:"read_by,omitempty"`                             // 阅读医生ID
	ReadAt           *time.Time `json:"read_at,omitempty"`                             // 阅读时间
	CreatedAt        time.Time  `json:"created_at"`

	// 关联
	Session *TherapySession `gorm:"foreignKey:SessionID" json:"session,omitempty"`
	Patient *User           `gorm:"foreignKey:PatientID" json:"patient,omitempty"`
}
