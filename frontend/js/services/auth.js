/**
 * 认证服务 - 处理用户登录、注册、登出
 */

const AUTH_TOKEN_KEY = 'child_care_token';
const AUTH_USER_KEY = 'child_care_user';

class AuthService {
    constructor() {
        this.apiBase = '/api/v1';
        this.token = this.getStoredToken();
        this.user = this.getStoredUser();

        // 监听登出事件，自动跳转到登录页
        window.addEventListener('auth:logout', (e) => {
            console.log('认证已过期，跳转到登录页');
            if (typeof router !== 'undefined') {
                router.navigate('/login');
            } else {
                window.location.href = '/login';
            }
        });
    }

    // ========================================
    // Token 管理
    // ========================================

    getStoredToken() {
        return localStorage.getItem(AUTH_TOKEN_KEY);
    }

    getStoredUser() {
        const userStr = localStorage.getItem(AUTH_USER_KEY);
        return userStr ? JSON.parse(userStr) : null;
    }

    setAuthData(token, user) {
        this.token = token;
        this.user = user;
        localStorage.setItem(AUTH_TOKEN_KEY, token);
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
    }

    clearAuthData() {
        this.token = null;
        this.user = null;
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem(AUTH_USER_KEY);
    }

    isAuthenticated() {
        return !!this.token && !!this.user;
    }

    getCurrentUser() {
        return this.user;
    }

    getUserRole() {
        return this.user?.role || null;
    }

    isPatient() {
        return this.getUserRole() === 'patient';
    }

    // ========================================
    // API 请求封装
    // ========================================

    async request(endpoint, options = {}) {
        const url = `${this.apiBase}${endpoint}`;

        const headers = {
            'Content-Type': 'application/json',
            ...options.headers,
        };

        // 登录和注册接口不需要携带 Token
        const isAuthEndpoint = endpoint === '/auth/login' || endpoint === '/auth/register';

        // 添加认证 Token（非登录/注册接口）
        if (this.token && !isAuthEndpoint) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        try {
            const response = await fetch(url, {
                ...options,
                headers,
            });

            const data = await response.json();

            // 处理 401 错误（Token 过期）- 仅对需要认证的接口
            if (response.status === 401 && !isAuthEndpoint) {
                this.clearAuthData();
                window.dispatchEvent(new CustomEvent('auth:logout', {
                    detail: { reason: 'token_expired' }
                }));
                throw new Error('登录已过期，请重新登录');
            }

            if (!response.ok) {
                // 业务逻辑错误（如409冲突），直接返回错误信息让调用方处理
                const errorMessage = data.error || '请求失败';
                const error = new Error(errorMessage);
                error.status = response.status;
                error.data = data;
                throw error;
            }

            return data;
        } catch (error) {
            // 网络错误或JSON解析错误
            if (!error.status) {
                console.error('网络或解析错误:', error);
                throw new Error('网络连接失败，请检查网络后重试');
            }
            throw error;
        }
    }

    // ========================================
    // 认证 API
    // ========================================

    /**
     * 用户注册（仅患儿）
     */
    async register(userData) {
        const response = await this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData),
        });

        if (response.data) {
            this.setAuthData(response.data.token, response.data.user);

            // 直接更新导航栏
            if (window.updateNavigation) {
                window.updateNavigation(response.data.user);
            }

            // 触发事件
            window.dispatchEvent(new CustomEvent('auth:login', {
                detail: { user: response.data.user }
            }));
        }

        return response;
    }

    /**
     * 用户登录
     */
    async login(username, password) {
        const response = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password }),
        });

        if (response.data) {
            this.setAuthData(response.data.token, response.data.user);

            // 直接更新导航栏（不依赖事件系统）
            if (window.updateNavigation) {
                window.updateNavigation(response.data.user);
            }

            // 同时触发事件（供其他组件使用）
            window.dispatchEvent(new CustomEvent('auth:login', {
                detail: { user: response.data.user }
            }));
        }

        return response;
    }

    /**
     * 用户登出
     */
    logout() {
        this.clearAuthData();

        // 直接更新导航栏
        if (window.updateNavigation) {
            window.updateNavigation(null);
        }

        // 触发事件
        window.dispatchEvent(new CustomEvent('auth:logout', {
            detail: { reason: 'user_logout' }
        }));
    }

    /**
     * 获取当前用户信息
     */
    async fetchCurrentUser() {
        const response = await this.request('/auth/me');

        if (response.data) {
            this.user = response.data;
            localStorage.setItem(AUTH_USER_KEY, JSON.stringify(response.data));
        }

        return response;
    }

    // ========================================
    // 受保护的 API 请求（需要认证）
    // ========================================

    /**
     * 获取心情记录
     */
    async getMoods() {
        return this.request('/moods');
    }

    /**
     * 创建心情记录
     */
    async createMood(moodData) {
        return this.request('/moods', {
            method: 'POST',
            body: JSON.stringify(moodData),
        });
    }

    /**
     * 获取绘画作品
     */
    async getDrawings() {
        return this.request('/drawings');
    }

    /**
     * 创建绘画作品
     */
    async createDrawing(drawingData) {
        return this.request('/drawings', {
            method: 'POST',
            body: JSON.stringify(drawingData),
        });
    }

    /**
     * 删除绘画作品
     */
    async deleteDrawing(id) {
        return this.request(`/drawings/${id}`, {
            method: 'DELETE',
        });
    }

    /**
     * 获取画册列表
     */
    async getGalleries() {
        return this.request('/gallery');
    }

    // ========================================
    // 任务系统 API
    // ========================================

    /**
     * 获取所有任务（默认+自定义）
     */
    async getTasks() {
        return this.request('/tasks');
    }

    /**
     * 创建自定义任务
     */
    async createTask(taskData) {
        return this.request('/tasks', {
            method: 'POST',
            body: JSON.stringify(taskData),
        });
    }

    /**
     * 删除自定义任务
     */
    async deleteTask(id) {
        return this.request(`/tasks/${id}`, {
            method: 'DELETE',
        });
    }

    /**
     * 获取任务完成记录
     */
    async getTaskCompletions() {
        return this.request('/tasks/completions');
    }

    /**
     * 标记任务完成
     */
    async completeTask(taskId, artworkId = null) {
        return this.request('/tasks/completions', {
            method: 'POST',
            body: JSON.stringify({ task_id: taskId, artwork_id: artworkId }),
        });
    }

    // ========================================
    // 家庭留言 API (旧版兼容)
    // ========================================

    /**
     * 获取留言列表
     */
    async getMessages() {
        return this.request('/messages');
    }

    /**
     * 发送留言
     */
    async sendMessage(subject, content) {
        return this.request('/messages', {
            method: 'POST',
            body: JSON.stringify({ subject, content }),
        });
    }

    /**
     * 标记留言已读
     */
    async markMessageRead(id) {
        return this.request(`/messages/${id}/read`, {
            method: 'PUT',
        });
    }

    /**
     * 删除留言
     */
    async deleteMessage(id) {
        return this.request(`/messages/${id}`, {
            method: 'DELETE',
        });
    }

    // ========================================
    // 医患沟通 API (新版)
    // ========================================

    /**
     * 获取会话列表
     */
    async getConversations() {
        return this.request('/conversations');
    }

    /**
     * 创建或获取会话
     * @param {number} patientId - 医生创建会话时指定患儿ID
     */
    async createConversation(patientId = null) {
        const body = patientId ? { patient_id: patientId } : {};
        return this.request('/conversations', {
            method: 'POST',
            body: JSON.stringify(body),
        });
    }

    /**
     * 获取会话详情
     */
    async getConversation(id) {
        return this.request(`/conversations/${id}`);
    }

    /**
     * 获取会话消息列表
     */
    async getConversationMessages(conversationId, page = 1) {
        return this.request(`/conversations/${conversationId}/messages?page=${page}`);
    }

    /**
     * 发送会话消息
     */
    async sendConversationMessage(conversationId, data) {
        return this.request(`/conversations/${conversationId}/messages`, {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    /**
     * 标记会话消息已读
     */
    async markConversationRead(conversationId) {
        return this.request(`/conversations/${conversationId}/read`, {
            method: 'PUT',
        });
    }

    /**
     * 医生获取所有会话
     */
    async getDoctorConversations() {
        return this.request('/doctor/conversations');
    }

    /**
     * 获取消息模板列表
     */
    async getMessageTemplates() {
        return this.request('/doctor/message-templates');
    }

    /**
     * 医生发送消息给患儿
     */
    async doctorSendToPatient(patientId, content) {
        return this.request('/doctor/messages/send', {
            method: 'POST',
            body: JSON.stringify({ patient_id: patientId, content }),
        });
    }

    /**
     * 删除会话
     */
    async deleteConversation(conversationId) {
        return this.request(`/conversations/${conversationId}`, {
            method: 'DELETE',
        });
    }

    /**
     * 获取患者列表
     */
    async getPatients() {
        return this.request('/doctor/patients');
    }

    // ========================================
    // 情绪记录 API
    // ========================================

    /**
     * 获取情绪记录
     */
    async getEmotions() {
        return this.request('/emotions');
    }

    /**
     * 创建情绪记录
     */
    async createEmotion(emotionData) {
        return this.request('/emotions', {
            method: 'POST',
            body: JSON.stringify(emotionData),
        });
    }

    /**
     * 删除情绪记录
     */
    async deleteEmotion(id) {
        return this.request(`/emotions/${id}`, {
            method: 'DELETE',
        });
    }

    // ========================================
    // 临床评估 API
    // ========================================

    /**
     * 获取临床评估记录
     * @param {string} type - 评估类型：pain, anxiety, depression
     */
    async getAssessments(type = null) {
        const endpoint = type ? `/assessments?type=${type}` : '/assessments';
        return this.request(endpoint);
    }

    /**
     * 创建临床评估记录
     */
    async createAssessment(assessmentData) {
        return this.request('/assessments', {
            method: 'POST',
            body: JSON.stringify(assessmentData),
        });
    }

    /**
     * 删除临床评估记录
     */
    async deleteAssessment(id) {
        return this.request(`/assessments/${id}`, {
            method: 'DELETE',
        });
    }

    // ========================================
    // 医生端警报 API
    // ========================================

    /**
     * 获取医生端异常警报列表
     */
    async getDoctorAlerts(isRead = null, alertLevel = null) {
        let endpoint = '/doctor/alerts';
        const params = [];
        if (isRead !== null) {
            params.push(`is_read=${isRead}`);
        }
        if (alertLevel) {
            params.push(`alert_level=${alertLevel}`);
        }
        if (params.length > 0) {
            endpoint += '?' + params.join('&');
        }
        return this.request(endpoint);
    }

    /**
     * 标记警报为已读
     */
    async markAlertRead(alertId) {
        return this.request(`/doctor/alerts/${alertId}/read`, {
            method: 'PUT',
        });
    }

    /**
     * 删除警报
     */
    async deleteAlert(alertId) {
        return this.request(`/doctor/alerts/${alertId}`, {
            method: 'DELETE',
        });
    }

    /**
     * 获取单个患者的异常警报
     */
    async getPatientAlerts(patientId) {
        return this.request(`/doctor/patients/${patientId}/alerts`);
    }

    /**
     * 获取所有患者列表（医生端）
     */
    async getDoctorPatients() {
        return this.request('/doctor/patients');
    }

    /**
     * 获取单个患者的评估记录（医生端）
     */
    async getPatientAssessments(patientId, type = null) {
        let endpoint = `/doctor/patients/${patientId}/assessments`;
        if (type) {
            endpoint += `?type=${type}`;
        }
        return this.request(endpoint);
    }

    /**
     * 获取所有患者的评估记录（医生端）
     */
    async getAllAssessments(type = null, patientId = null) {
        let endpoint = '/doctor/assessments';
        const params = [];
        if (type) {
            params.push(`type=${type}`);
        }
        if (patientId) {
            params.push(`patient_id=${patientId}`);
        }
        if (params.length > 0) {
            endpoint += '?' + params.join('&');
        }
        return this.request(endpoint);
    }

    /**
     * 获取评估统计数据（医生端）
     */
    async getAssessmentStats() {
        return this.request('/doctor/assessments/stats');
    }

    /**
     * AI智能解读评估记录
     */
    async analyzeAssessment(assessmentId) {
        return this.request(`/assessments/${assessmentId}/analyze`, {
            method: 'POST',
        });
    }

    /**
     * 获取评估记录的AI分析结果
     */
    async getAssessmentAnalysis(assessmentId) {
        return this.request(`/assessments/${assessmentId}/analysis`);
    }

    /**
     * 获取患者评估趋势分析
     */
    async getPatientAssessmentTrend(patientId, type = null) {
        let endpoint = `/doctor/patients/${patientId}/assessment-trend`;
        if (type) {
            endpoint += `?type=${type}`;
        }
        return this.request(endpoint);
    }

    /**
     * 获取所有患者的情绪记录（医生端）
     */
    async getAllEmotions(patientId = null, startDate = null, endDate = null) {
        let endpoint = '/doctor/emotions';
        const params = [];
        if (patientId) {
            params.push(`patient_id=${patientId}`);
        }
        if (startDate) {
            params.push(`start_date=${startDate}`);
        }
        if (endDate) {
            params.push(`end_date=${endDate}`);
        }
        if (params.length > 0) {
            endpoint += '?' + params.join('&');
        }
        return this.request(endpoint);
    }

    /**
     * 获取情绪统计数据（医生端）
     */
    async getEmotionStats() {
        return this.request('/doctor/emotions/stats');
    }

    // ========================================
    // 用户设置 API
    // ========================================

    /**
     * 获取用户设置
     */
    async getSettings() {
        return this.request('/settings');
    }

    /**
     * 更新用户设置
     */
    async updateSettings(settings) {
        return this.request('/settings', {
            method: 'PUT',
            body: JSON.stringify(settings),
        });
    }

    // ========================================
    // 医生任务发布 API
    // ========================================

    /**
     * 创建医生任务并分配给患者
     * @param {Object} taskData - { title, description, difficulty, duration, icon, due_date, patient_ids }
     */
    async createDoctorTask(taskData) {
        return this.request('/doctor/tasks', {
            method: 'POST',
            body: JSON.stringify(taskData),
        });
    }

    /**
     * 获取医生发布的任务列表
     */
    async getDoctorTasks() {
        return this.request('/doctor/tasks');
    }

    /**
     * 获取单个医生任务详情
     */
    async getDoctorTaskDetail(taskId) {
        return this.request(`/doctor/tasks/${taskId}`);
    }

    /**
     * 更新医生任务
     */
    async updateDoctorTask(taskId, taskData) {
        return this.request(`/doctor/tasks/${taskId}`, {
            method: 'PUT',
            body: JSON.stringify(taskData),
        });
    }

    /**
     * 删除医生任务
     */
    async deleteDoctorTask(taskId) {
        return this.request(`/doctor/tasks/${taskId}`, {
            method: 'DELETE',
        });
    }

    /**
     * 获取分配给当前患儿的任务
     */
    async getPatientDoctorTasks() {
        return this.request('/patient/doctor-tasks');
    }

    /**
     * 患儿完成医生任务
     * @param {number} assignmentId - 任务分配记录ID
     * @param {number|null} artworkId - 关联的作品ID
     * @param {string} note - 患儿反馈备注
     */
    async completeDoctorTask(assignmentId, artworkId = null, note = '') {
        return this.request(`/patient/doctor-tasks/${assignmentId}/complete`, {
            method: 'POST',
            body: JSON.stringify({ artwork_id: artworkId, patient_note: note }),
        });
    }

    // ========================================
    // 任务评分相关 API
    // ========================================

    /**
     * 获取待批阅任务列表（医生端）
     */
    async getPendingReviews() {
        return this.request('/doctor/tasks/pending-reviews');
    }

    /**
     * 批阅/评分任务（医生端）
     * @param {number} assignmentId - 任务分配ID
     * @param {Object} reviewData - { score, comment, reward_flowers }
     */
    async reviewTask(assignmentId, reviewData) {
        return this.request(`/doctor/tasks/${assignmentId}/review`, {
            method: 'POST',
            body: JSON.stringify(reviewData),
        });
    }

    /**
     * 获取任务批阅详情（患儿端）
     */
    async getTaskReview(assignmentId) {
        return this.request(`/patient/doctor-tasks/${assignmentId}/review`);
    }

    /**
     * 获取小红花记录（患儿端）
     */
    async getPatientFlowers() {
        return this.request('/patient/flowers');
    }

    /**
     * 获取小红花数量（轻量级接口，用于导航栏刷新）
     */
    async getPatientFlowersCount() {
        return this.request('/patient/flowers/count');
    }

    // ========================================
    // 画册解锁 API
    // ========================================

    /**
     * 获取画册详情（含图片列表和解锁状态）
     * @param {number} galleryId - 画册ID
     */
    async getGalleryDetail(galleryId) {
        return this.request(`/gallery/${galleryId}`);
    }

    /**
     * 解锁画册图片
     * @param {number} imageId - 图片ID
     */
    async unlockGalleryImage(imageId) {
        return this.request(`/gallery/images/${imageId}/unlock`, {
            method: 'POST'
        });
    }

    // ========================================
    // 视频解锁 API
    // ========================================

    /**
     * 获取视频列表（含解锁状态）
     */
    async getVideos() {
        return this.request('/videos');
    }

    /**
     * 解锁视频
     * @param {number} videoId - 视频ID
     */
    async unlockVideo(videoId, unlockType = 'flowers') {
        return this.request(`/videos/${videoId}/unlock`, {
            method: 'POST',
            body: JSON.stringify({ unlock_type: unlockType })
        });
    }

    // ========================================
    // 医生端资源管理 API
    // ========================================

    /**
     * 获取画册管理列表（医生端）
     */
    async getDoctorGalleries() {
        return this.request('/doctor/gallery');
    }

    /**
     * 获取画册图片配置（医生端）
     * @param {number} galleryId - 画册ID
     */
    async getDoctorGalleryDetail(galleryId) {
        return this.request(`/doctor/gallery/${galleryId}`);
    }

    /**
     * 更新图片解锁价格（医生端）
     * @param {number} imageId - 图片ID
     * @param {Object} data - { unlock_price, title, is_active }
     */
    async updateGalleryImagePrice(imageId, data) {
        return this.request(`/doctor/gallery/images/${imageId}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    /**
     * 添加画册图片（医生端）
     * @param {Object} data - { gallery_id, image_url, image_order, title, unlock_price }
     */
    async createGalleryImage(data) {
        return this.request('/doctor/gallery/images', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    /**
     * 删除画册图片（医生端）
     * @param {number} imageId - 图片ID
     */
    async deleteGalleryImage(imageId) {
        return this.request(`/doctor/gallery/images/${imageId}`, {
            method: 'DELETE'
        });
    }

    /**
     * 获取视频管理列表（医生端）
     */
    async getDoctorVideos() {
        return this.request('/doctor/videos');
    }

    /**
     * 添加视频（医生端）
     * @param {Object} data - { title, description, video_url, cover_image_url, video_order, unlock_price }
     */
    async createVideo(data) {
        return this.request('/doctor/videos', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    /**
     * 更新视频信息（医生端）
     * @param {number} videoId - 视频ID
     * @param {Object} data - { title, description, video_url, cover_image_url, video_order, unlock_price, is_active }
     */
    async updateVideo(videoId, data) {
        return this.request(`/doctor/videos/${videoId}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    /**
     * 删除视频（医生端）
     * @param {number} videoId - 视频ID
     */
    async deleteVideo(videoId) {
        return this.request(`/doctor/videos/${videoId}`, {
            method: 'DELETE'
        });
    }
}

// 创建全局实例
const authService = new AuthService();
window.authService = authService;

export { authService };
