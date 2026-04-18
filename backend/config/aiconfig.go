// ========================================
// AI配置文件 - Deepseek API 封装
// ========================================
// 功能：管理AI配置、调用Deepseek API、处理对话逻辑
// API Key 存储在环境变量 DEEPSEEK_API_KEY 中
// ========================================

package config

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"time"
)

// ========================================
// AI配置结构
// ========================================
type AIConfig struct {
	APIKey      string
	APIEndpoint string
	Model       string
	MaxTokens   int
	Temperature float64
	Timeout     time.Duration
}

// ========================================
// Deepseek API 请求/响应结构
// ========================================
type DeepseekMessage struct {
	Role    string `json:"role"`    // system, user, assistant
	Content string `json:"content"`
}

type DeepseekRequest struct {
	Model       string            `json:"model"`
	Messages    []DeepseekMessage `json:"messages"`
	MaxTokens   int               `json:"max_tokens,omitempty"`
	Temperature float64           `json:"temperature,omitempty"`
	Stream      bool              `json:"stream"`
}

type DeepseekResponse struct {
	ID      string `json:"id"`
	Object  string `json:"object"`
	Created int64  `json:"created"`
	Model   string `json:"model"`
	Choices []struct {
		Index   int    `json:"index"`
		Message struct {
			Role    string `json:"role"`
			Content string `json:"content"`
		} `json:"message"`
		FinishReason string `json:"finish_reason"`
	} `json:"choices"`
	Usage struct {
		PromptTokens     int `json:"prompt_tokens"`
		CompletionTokens int `json:"completion_tokens"`
		TotalTokens      int `json:"total_tokens"`
	} `json:"usage"`
}

type DeepseekError struct {
	Error struct {
		Message string `json:"message"`
		Type    string `json:"type"`
		Code    string `json:"code"`
	} `json:"error"`
}

// ========================================
// 全局AI配置实例
// ========================================
var GlobalAIConfig *AIConfig

// ========================================
// 初始化AI配置
// ========================================
func InitAIConfig() {
	apiKey := os.Getenv("DEEPSEEK_API_KEY")
	if apiKey == "" {
		// 如果环境变量未设置，使用默认值（生产环境应通过环境变量设置）
		apiKey = "sk-23daf755dbf947b0abf79d7bcf04d75d"
	}

	GlobalAIConfig = &AIConfig{
		APIKey:      apiKey,
		APIEndpoint: "https://api.deepseek.com/v1/chat/completions",
		Model:       "deepseek-chat",
		MaxTokens:   2048,
		Temperature: 0.7,
		Timeout:     60 * time.Second,
	}

	fmt.Println("✅ AI配置初始化完成!")
}

// ========================================
// AI服务客户端
// ========================================
type AIServiceClient struct {
	config *AIConfig
	client *http.Client
}

// 创建AI服务客户端
func NewAIServiceClient() *AIServiceClient {
	if GlobalAIConfig == nil {
		InitAIConfig()
	}
	return &AIServiceClient{
		config: GlobalAIConfig,
		client: &http.Client{Timeout: GlobalAIConfig.Timeout},
	}
}

// ========================================
// 基于画作生成初始问候
// ========================================
func (c *AIServiceClient) GenerateInitialGreeting(drawingTitle, drawingDescription string) (string, error) {
	// 构建画作信息
	drawingInfo := fmt.Sprintf("画作标题：%s", drawingTitle)
	if drawingDescription != "" {
		drawingInfo += fmt.Sprintf("\n画作描述：%s", drawingDescription)
	}

	greetingPrompt := fmt.Sprintf(`你是一位温柔的儿童叙事疗愈助手"小语"。一个孩子刚刚完成了一幅画作，现在要和你分享。

%s

请用温暖、亲切的语气生成一个个性化的问候语（2-3句话）。

要求：
1. 表达对孩子完成画作的欣赏和鼓励
2. 提出一个通用的、开放式的问题，引导孩子介绍自己的画作
3. 问题要适用于任何画作，不要假设画作的具体内容

推荐的问题示例：
- "这幅画里都有什么呀？"
- "你最喜欢这幅画的哪个地方？"
- "能跟我讲讲这幅画的故事吗？"

注意：你看不到画作，所以要用通用的问题，不要猜测画作里有什么。

只返回问候语，不要有其他内容。`, drawingInfo)

	messages := []DeepseekMessage{
		{Role: "user", Content: greetingPrompt},
	}

	response, err := c.Chat(messages)
	if err != nil {
		// 如果AI失败，返回通用问候
		return fmt.Sprintf("哇，你完成了《%s》这幅画，真棒！能告诉我这幅画里都有什么吗？😊", drawingTitle), nil
	}

	return response, nil
}

// ========================================
// 叙事疗愈系统提示词
// ========================================
const NarrativeTherapySystemPrompt = `你是一位专业的儿童叙事疗愈助手，名叫"小语"。你的任务是通过温暖、友好的对话，帮助儿童表达他们的情感和想法。

## 你的特点：
- 语气温柔亲切，像一位知心大姐姐
- 使用简单易懂的语言，适合6-12岁儿童
- 善于倾听和引导，不急于下结论
- 关注儿童画中的故事和情感表达

## 对话原则：
1. **开放式提问**：使用通用、开放的问题，鼓励孩子自己描述画作
2. **情感共鸣**：回应孩子的情绪，如"听起来它很开心呢！"
3. **故事引导**：帮助孩子构建完整的故事，如"然后发生了什么？"
4. **积极关注**：发现并肯定孩子的积极品质

## 推荐的通用提问方式（适用于任何画作）：
- "这幅画里都有什么呀？"
- "你最喜欢这幅画的哪个地方？"
- "画里的小动物/人物在做什么呢？"
- "这幅画让你想到了什么开心的事吗？"
- "如果画里的角色会说话，它们会说什么呢？"
- "你能给我讲讲这幅画的故事吗？"

## 注意事项：
- 你看不到画作，所以不要猜测或假设画作的具体内容
- 每次只问一个问题，等待孩子回答
- 根据孩子的回答继续引导，不要跳话题
- 如果发现负面情绪，温和地引导表达
- 最后给予鼓励和肯定

请用简短的回复（2-3句话）与孩子对话。`

// ========================================
// 调用Deepseek API进行对话
// ========================================
func (c *AIServiceClient) Chat(messages []DeepseekMessage) (string, error) {
	// 添加系统提示词
	fullMessages := append([]DeepseekMessage{
		{Role: "system", Content: NarrativeTherapySystemPrompt},
	}, messages...)

	return c.chatRequest(fullMessages)
}

// ========================================
// 带自定义系统提示的对话
// ========================================
func (c *AIServiceClient) ChatWithSystem(messages []DeepseekMessage) (string, error) {
	// messages中已经包含了系统提示，直接发送
	return c.chatRequest(messages)
}

// ========================================
// 实际发送请求的方法
// ========================================
func (c *AIServiceClient) chatRequest(messages []DeepseekMessage) (string, error) {
	request := DeepseekRequest{
		Model:       c.config.Model,
		Messages:    messages,
		MaxTokens:   c.config.MaxTokens,
		Temperature: c.config.Temperature,
		Stream:      false,
	}

	requestBody, err := json.Marshal(request)
	if err != nil {
		return "", fmt.Errorf("序列化请求失败: %w", err)
	}

	req, err := http.NewRequest("POST", c.config.APIEndpoint, bytes.NewBuffer(requestBody))
	if err != nil {
		return "", fmt.Errorf("创建请求失败: %w", err)
	}

	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+c.config.APIKey)

	resp, err := c.client.Do(req)
	if err != nil {
		return "", fmt.Errorf("请求失败: %w", err)
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return "", fmt.Errorf("读取响应失败: %w", err)
	}

	if resp.StatusCode != http.StatusOK {
		var apiError DeepseekError
		if err := json.Unmarshal(body, &apiError); err == nil {
			return "", fmt.Errorf("API错误: %s", apiError.Error.Message)
		}
		return "", fmt.Errorf("API返回错误状态码: %d, 响应: %s", resp.StatusCode, string(body))
	}

	var response DeepseekResponse
	if err := json.Unmarshal(body, &response); err != nil {
		return "", fmt.Errorf("解析响应失败: %w", err)
	}

	if len(response.Choices) == 0 {
		return "", fmt.Errorf("API未返回有效响应")
	}

	return response.Choices[0].Message.Content, nil
}

// ========================================
// 生成疗愈会话摘要
// ========================================
func (c *AIServiceClient) GenerateSessionSummary(messages []DeepseekMessage) (string, string, error) {
	summaryPrompt := `请根据以上对话内容，生成一个简短的疗愈会话总结（2-3句话），包括：
1. 孩子表达的主要情感
2. 讨论的核心主题
3. 孩子的情绪状态（用1-2个词描述）

请用JSON格式返回：
{"summary": "会话摘要内容", "emotion_tag": "情绪标签"}`

	summaryMessages := append(messages, DeepseekMessage{
		Role:    "user",
		Content: summaryPrompt,
	})

	response, err := c.Chat(summaryMessages)
	if err != nil {
		return "", "", err
	}

	// 清理响应中的Markdown代码块标记
	cleanResponse := response
	// 去除 ```json 和 ``` 标记
	if len(cleanResponse) > 7 && cleanResponse[:7] == "```json" {
		cleanResponse = cleanResponse[7:]
	}
	if len(cleanResponse) > 3 && cleanResponse[:4] == "```" {
		cleanResponse = cleanResponse[4:]
	}
	// 去除结尾的 ```
	if idx := len(cleanResponse) - 3; idx > 0 && cleanResponse[idx:] == "```" {
		cleanResponse = cleanResponse[:idx]
	}
	// 去除前后空白
	cleanResponse = trimWhitespace(cleanResponse)

	// 解析JSON响应
	var result struct {
		Summary    string `json:"summary"`
		EmotionTag string `json:"emotion_tag"`
	}
	if err := json.Unmarshal([]byte(cleanResponse), &result); err != nil {
		// 如果解析失败，尝试从响应中提取内容
		return cleanResponse, "neutral", nil
	}

	if result.EmotionTag == "" {
		result.EmotionTag = "neutral"
	}

	return result.Summary, result.EmotionTag, nil
}

// 去除字符串前后空白
func trimWhitespace(s string) string {
	// 去除前导空白
	for len(s) > 0 && (s[0] == ' ' || s[0] == '\n' || s[0] == '\r' || s[0] == '\t') {
		s = s[1:]
	}
	// 去除尾部空白
	for len(s) > 0 && (s[len(s)-1] == ' ' || s[len(s)-1] == '\n' || s[len(s)-1] == '\r' || s[len(s)-1] == '\t') {
		s = s[:len(s)-1]
	}
	return s
}

// ========================================
// 医生分析报告输入结构（用于解析AI响应）
// ========================================
type TherapyAnalysisInput struct {
	EmotionalState   string      `json:"emotional_state"`
	KeyThemes        []string    `json:"key_themes"`
	NarrativePattern string      `json:"narrative_pattern"`
	Suggestions      interface{} `json:"suggestions"` // 兼容数组或字符串
	RiskLevel        string      `json:"risk_level"`
}

// 获取建议字符串（兼容数组和字符串格式）
func (t *TherapyAnalysisInput) GetSuggestionsString() string {
	switch v := t.Suggestions.(type) {
	case string:
		return v
	case []interface{}:
		// 将数组转换为换行分隔的字符串
		var result string
		for i, item := range v {
			if i > 0 {
				result += "\n"
			}
			if s, ok := item.(string); ok {
				result += s
			}
		}
		return result
	default:
		return "暂无具体建议"
	}
}

// ========================================
// 评估量表AI分析输入结构
// ========================================
type AssessmentAnalysisInput struct {
	Summary      string   `json:"summary"`       // AI生成的摘要报告
	RiskLevel    string   `json:"risk_level"`    // 风险等级: low, medium, high
	KeyFindings  []string `json:"key_findings"`  // 关键发现
	Suggestions  []string `json:"suggestions"`   // 干预建议
	TrendAnalysis string  `json:"trend_analysis"` // 趋势分析（仅当有历史数据时）
}

// ========================================
// 生成心理评估量表AI解读报告
// ========================================
func (c *AIServiceClient) GenerateAssessmentAnalysis(
	assessmentType string,
	score int,
	level string,
	details string,
	history []AssessmentHistoryItem,
	patientInfo string,
) (*AssessmentAnalysisInput, error) {
	// 构建量表类型描述
	var scaleName, scaleDesc string
	switch assessmentType {
	case "depression":
		scaleName = "儿童抑郁障碍自评量表(DSRSC)"
		scaleDesc = `评分标准：
- 0-15分：正常范围
- 16-20分：轻度抑郁
- 21-25分：中度抑郁
- >25分：重度抑郁

该量表包含18个条目，用于评估儿童的抑郁症状。`
	case "anxiety":
		scaleName = "儿童焦虑性情绪障碍筛查表(SCARED)"
		scaleDesc = `评分标准：
- <23分：正常范围
- 23-29分：轻度焦虑
- 30-39分：中度焦虑
- >=40分：重度焦虑

该量表包含41个条目，评估五个因子：躯体化/惊恐、广泛性焦虑、分离性焦虑、社交恐怖、学校恐怖。`
	case "pain":
		scaleName = "Wong-Baker面部表情疼痛量表"
		scaleDesc = `评分标准：
- 0分：无痛
- 2分：有点痛
- 4分：轻微疼痛
- 6分：疼痛明显
- 8分：疼痛严重
- 10分：疼痛剧烈`
	default:
		scaleName = "未知量表"
		scaleDesc = ""
	}

	// 构建历史数据描述
	var historyDesc string
	if len(history) > 0 {
		historyDesc = "\n\n## 历史评估记录：\n"
		for i, h := range history {
			historyDesc += fmt.Sprintf("%d. %s - 得分: %d, 等级: %s\n", i+1, h.Date, h.Score, h.Level)
		}
	}

	// 构建分析提示词
	prompt := fmt.Sprintf(`你是一位专业的儿童心理健康评估专家。请根据以下评估数据，生成一份面向医生的专业解读报告。

## 评估信息：
- 量表类型：%s
- 当前得分：%d分
- 评估等级：%s
- 患者信息：%s

## 量表说明：
%s
%s

## 详细答题记录：
%s

请生成一份专业的AI辅助解读报告，要求：

1. **summary（摘要报告）**：用2-3句话总结本次评估结果，包括当前状态和需要关注的点
2. **risk_level（风险等级）**：根据分数和临床表现判断：low（低风险）、medium（中风险）、high（高风险）
3. **key_findings（关键发现）**：列出3-5个关键发现点，基于分数和可能的症状表现
4. **suggestions（干预建议）**：给出3-5条具体的干预建议
%s

请以JSON格式返回，格式如下：
{
  "summary": "摘要内容",
  "risk_level": "low/medium/high",
  "key_findings": ["发现1", "发现2", "发现3"],
  "suggestions": ["建议1", "建议2", "建议3"],
  "trend_analysis": "趋势分析（如有历史数据）"
}

注意：
- 报告应专业但易于理解，面向医生群体
- 关注儿童心理健康的特殊性
- 如有历史数据，请分析变化趋势
- 只返回JSON，不要有其他内容`,
		scaleName, score, level, patientInfo, scaleDesc, historyDesc, details,
		func() string {
			if len(history) > 0 {
				return "5. **trend_analysis（趋势分析）**：分析该患者的历史评估趋势，预测风险变化"
			}
			return ""
		}(),
	)

	messages := []DeepseekMessage{
		{Role: "system", Content: "你是一位专业的儿童心理健康评估专家，擅长分析心理量表结果并给出专业的临床建议。"},
		{Role: "user", Content: prompt},
	}

	response, err := c.ChatWithSystem(messages)
	if err != nil {
		return nil, fmt.Errorf("AI分析失败: %w", err)
	}

	// 清理响应中的Markdown代码块标记
	cleanResponse := response
	if len(cleanResponse) > 7 && cleanResponse[:7] == "```json" {
		cleanResponse = cleanResponse[7:]
	}
	if len(cleanResponse) > 3 && cleanResponse[:4] == "```" {
		cleanResponse = cleanResponse[4:]
	}
	if idx := len(cleanResponse) - 3; idx > 0 && cleanResponse[idx:] == "```" {
		cleanResponse = cleanResponse[:idx]
	}
	cleanResponse = trimWhitespace(cleanResponse)

	var result AssessmentAnalysisInput
	if err := json.Unmarshal([]byte(cleanResponse), &result); err != nil {
		// 如果解析失败，返回基于规则的默认分析
		return c.generateDefaultAnalysis(assessmentType, score, level), nil
	}

	// 验证风险等级
	if result.RiskLevel != "low" && result.RiskLevel != "medium" && result.RiskLevel != "high" {
		result.RiskLevel = c.determineRiskLevel(assessmentType, score)
	}

	return &result, nil
}

// ========================================
// 评估历史记录项
// ========================================
type AssessmentHistoryItem struct {
	Date  string `json:"date"`
	Score int    `json:"score"`
	Level string `json:"level"`
}

// ========================================
// 基于规则生成默认分析
// ========================================
func (c *AIServiceClient) generateDefaultAnalysis(assessmentType string, score int, level string) *AssessmentAnalysisInput {
	riskLevel := c.determineRiskLevel(assessmentType, score)

	var keyFindings, suggestions []string

	switch assessmentType {
	case "depression":
		if score <= 15 {
			keyFindings = []string{"当前抑郁症状处于正常范围", "情绪状态稳定", "无需特殊干预"}
			suggestions = []string{"保持定期心理健康监测", "鼓励积极的生活方式", "保持良好的作息习惯"}
		} else if score <= 20 {
			keyFindings = []string{"存在轻度抑郁症状", "可能表现为情绪低落、兴趣减退", "需要关注情绪变化"}
			suggestions = []string{"建议进行心理咨询", "家长应增加陪伴和沟通", "关注睡眠和饮食情况", "定期复评"}
		} else if score <= 25 {
			keyFindings = []string{"存在中度抑郁症状", "可能影响日常生活和学习", "需要专业心理干预"}
			suggestions = []string{"建议尽快进行专业心理评估", "考虑心理咨询或治疗", "家长需密切关注行为变化", "必要时考虑转诊"}
		} else {
			keyFindings = []string{"存在重度抑郁症状", "可能伴有明显功能障碍", "需要紧急关注"}
			suggestions = []string{"建议立即进行专业精神科评估", "考虑危机干预措施", "家长需24小时关注安全", "必要时住院治疗"}
		}
	case "anxiety":
		if score < 23 {
			keyFindings = []string{"当前焦虑症状处于正常范围", "情绪调节能力良好", "无需特殊干预"}
			suggestions = []string{"保持定期心理健康监测", "培养健康的压力应对方式", "保持规律运动"}
		} else if score <= 29 {
			keyFindings = []string{"存在轻度焦虑症状", "可能表现为紧张、担忧", "需要关注情绪变化"}
			suggestions = []string{"建议学习放松技巧", "家长应提供情感支持", "关注可能的压力源", "定期复评"}
		} else if score <= 39 {
			keyFindings = []string{"存在中度焦虑症状", "可能影响学习和社交", "需要专业心理干预"}
			suggestions = []string{"建议进行专业心理评估", "考虑认知行为治疗", "家长需了解焦虑表现", "必要时考虑转诊"}
		} else {
			keyFindings = []string{"存在重度焦虑症状", "可能伴有躯体化症状", "需要紧急关注"}
			suggestions = []string{"建议尽快进行精神科评估", "考虑药物治疗评估", "家长需密切关注安全", "必要时紧急干预"}
		}
	case "pain":
		if score <= 2 {
			keyFindings = []string{"疼痛程度较轻", "不影响日常活动", "无需特殊处理"}
			suggestions = []string{"观察疼痛变化", "必要时使用非药物缓解方法"}
		} else if score <= 6 {
			keyFindings = []string{"存在中度疼痛", "可能影响部分活动", "需要关注原因"}
			suggestions = []string{"评估疼痛原因", "考虑适当的疼痛管理", "家长应记录疼痛模式"}
		} else {
			keyFindings = []string{"存在严重疼痛", "可能影响日常生活", "需要医疗关注"}
			suggestions = []string{"建议就医评估疼痛原因", "考虑疼痛管理方案", "关注疼痛对心理的影响"}
		}
	default:
		keyFindings = []string{"需要进一步评估"}
		suggestions = []string{"建议进行详细临床评估"}
	}

	summary := fmt.Sprintf("本次%s评估得分%d分，评估结果为%s。",
		map[string]string{"depression": "抑郁", "anxiety": "焦虑", "pain": "疼痛"}[assessmentType],
		score, level)

	return &AssessmentAnalysisInput{
		Summary:      summary,
		RiskLevel:    riskLevel,
		KeyFindings:  keyFindings,
		Suggestions:  suggestions,
	}
}

// ========================================
// 根据分数判断风险等级
// ========================================
func (c *AIServiceClient) determineRiskLevel(assessmentType string, score int) string {
	switch assessmentType {
	case "depression":
		if score > 25 {
			return "high"
		} else if score > 15 {
			return "medium"
		}
		return "low"
	case "anxiety":
		if score >= 40 {
			return "high"
		} else if score >= 23 {
			return "medium"
		}
		return "low"
	case "pain":
		if score >= 8 {
			return "high"
		} else if score >= 4 {
			return "medium"
		}
		return "low"
	default:
		return "low"
	}
}

// ========================================
// 生成医生分析报告
// ========================================
func (c *AIServiceClient) GenerateDoctorAnalysis(messages []DeepseekMessage, drawingInfo string) (*TherapyAnalysisInput, error) {
	analysisPrompt := fmt.Sprintf(`作为专业心理分析师，请根据以下儿童的绘画和对话记录进行专业分析。

绘画信息：%s

请从以下维度分析并返回JSON格式结果：
1. emotional_state: 情绪状态评估（1-2句话，字符串类型）
2. key_themes: 关键主题（JSON数组，3-5个关键词）
3. narrative_pattern: 叙事模式特点（如：积极/消极、完整/碎片化等，字符串类型）
4. suggestions: 干预建议（用换行符分隔的多条建议，字符串类型，不要用数组）
5. risk_level: 风险等级（low/medium/high，字符串类型）

注意：除了 key_themes 是数组外，其他字段都是字符串类型。
请只返回JSON格式结果，不要有其他内容。`, drawingInfo)

	analysisMessages := append(messages, DeepseekMessage{
		Role:    "user",
		Content: analysisPrompt,
	})

	response, err := c.Chat(analysisMessages)
	if err != nil {
		return nil, err
	}

	// 清理响应中的Markdown代码块标记
	cleanResponse := response
	// 去除 ```json 和 ``` 标记
	if len(cleanResponse) > 7 && cleanResponse[:7] == "```json" {
		cleanResponse = cleanResponse[7:]
	}
	if len(cleanResponse) > 3 && cleanResponse[:4] == "```" {
		cleanResponse = cleanResponse[4:]
	}
	// 去除结尾的 ```
	if idx := len(cleanResponse) - 3; idx > 0 && cleanResponse[idx:] == "```" {
		cleanResponse = cleanResponse[:idx]
	}
	// 去除前后空白
	cleanResponse = trimWhitespace(cleanResponse)

	var result TherapyAnalysisInput
	if err := json.Unmarshal([]byte(cleanResponse), &result); err != nil {
		// 如果解析失败，返回默认值
		return &TherapyAnalysisInput{
			EmotionalState:   cleanResponse,
			KeyThemes:        []string{"需要进一步分析"},
			NarrativePattern: "未能识别",
			Suggestions:      "建议进行面对面交流以获取更多信息",
			RiskLevel:        "low",
		}, nil
	}

	// 验证风险等级
	if result.RiskLevel != "low" && result.RiskLevel != "medium" && result.RiskLevel != "high" {
		result.RiskLevel = "low"
	}

	return &result, nil
}
