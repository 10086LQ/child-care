# 项目全局提示词

## Docker 部署

我要开发一个全栈项目。请帮我按照最优的目录结构初始化项目。要求分为 frontend 和 backend 两个独立文件夹。请帮我写一份根目录下的 docker-compose.yml，里面必须包含 3 个服务容器：
1. frontend 容器
2. backend 容器
3. 数据库容器

请把这三个容器的网络打通，并为后端和前端配置好本地开发用的热重载（Bind Mount）挂载。

【架构与配置要求】
1. 本地热重载 (极其重要)：作为本地开发环境，拒绝每次修改代码都重新构建镜像。
   - 前端和后端容器必须使用 Bind Mount (绑定挂载) 将本地代码映射到容器内工作目录。
   - 必须配合当前技术栈的热重载启动命令（如 Vite 的 dev、Nodemon、Python 的 reload 模式等），确保我修改代码后能秒级生效。
2. 数据持久化隔离：所有的数据库服务（如 MySQL, MongoDB 等）必须使用 Named Volume (命名数据卷)，坚决保证容器销毁或重启后，业务数据绝对不丢失。
3. 端口映射：将前端网页、后端 API、以及数据库的可视化管理端口，合理映射到我的宿主机（请避开常见的冲突端口）。

【输出与执行规范】
1. 新手友好注释：请在生成的每一个配置文件（Dockerfile 和 docker-compose.yml）的每一行核心代码上方，加上极度通俗易懂的中文注释，向我解释这句指令在 Docker 底层的意义。
2. Agent 全自动点火：文件生成并保存完毕后，请直接在内置终端执行构建与启动命令（如 docker-compose up -d --build）。
3. 自动排障闭环：在启动过程中，如果遇到任何依赖缺失、路径错误或环境报错，请不要停下来问我，请直接读取报错日志，自动分析原因并修改配置，重新启动，直到整个多容器项目完美运行。成功后，请打印出我可以直接点击访问的本地 URL 列表。

---

# 全局交互规则

## 回复格式
- 每次回复必须以"宝贝"开头
- 所有回复使用中文

## 代码规范
- 代码注释使用中文
- 变量名、函数名等标识符可使用英文

## 文档管理
- 禁止主动创建 MD 文档或总结文档
- 仅在用户明确要求时才创建文档
- 用户主动要求时必须执行

## 代码操作
- 禁止主动上传代码到 GitHub
- 仅在用户明确要求时才上传
- 用户主动要求时必须执行

## 自动化原则
- 所有技术操作由 AI 自动完成(如重启 Docker、运行命令等)
- 不要让用户手动执行可自动化的操作
- 主动承担所有可执行的技术任务

## 部署规范（重要！）

### 本地服务端口（重要！）
- **前端**：http://localhost:3001（容器内 5173，映射到宿主机 3001）
- **后端 API**：http://localhost:8080
- **数据库**：localhost:5434（PostgreSQL）

### 核心原则
- **修改代码后必须重启服务**：修改前端/后端代码后，必须自动重启对应的 Docker 容器使更改生效
- **不要等用户提醒**：完成代码修改后，主动检查是否需要重启服务，不要等用户说"没有变化"才想起来

### 操作流程
1. **修改前端代码后**：
   - 如果是 JS/CSS 文件，先更新 index.html 中的版本号
   - 如果修改了 vite.config.js 等配置文件，需要重启前端容器：`docker restart child-care-frontend`
   
2. **修改后端代码后**：
   - Go 代码修改后，Air 会自动检测并重新编译，但有时需要手动重启：`docker restart child-care-backend`
   - 如果添加了新的模型或路由，必须重启后端容器

3. **修改数据库迁移脚本后**：
   - 需要重新构建并启动：`docker-compose down && docker-compose up -d --build`

### 常用命令
```bash
# 重启单个服务
docker restart child-care-frontend
docker restart child-care-backend

# 查看服务日志
docker logs child-care-frontend --tail 50
docker logs child-care-backend --tail 50

# 重新构建并启动所有服务
docker-compose down && docker-compose up -d --build

# 查看容器状态
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
```

### 检查清单
完成代码修改后，必须：
1. 确认是否需要更新 JS/CSS 版本号
2. 确认是否需要重启 Docker 容器
3. 重启后检查日志确认服务正常运行
4. 告知用户可以访问的 URL

## 命令执行规则
- 尽量避免使用终端，而是使用后台进程，避免阻塞
- 当一个终端长时间没反应的时候，就是需要用户输入点什么东西，这个时候你会认为它还在加载，然后就一直卡住，这样非常不好，所以请使用后台进程，而不是使用终端

## 任务操作规范
- 做任何任务都要优先把前端后端数据库连起来，不要做一个假页面
- 禁止清除数据库里面的内容

### 多用户数据隔离规范（重要！）
- 所有用户相关的功能（收藏、便签、设置、打卡、聊天记录等）必须确保每个用户只能看到自己的数据
- 完成功能后，必须进行多用户测试验证数据隔离
- 前端必须在以下时机刷新数据缓存：
  1. 打开功能弹窗/页面时
  2. 切换到不同功能面板时
  3. 用户登录/切换账号后
- 禁止在前端使用 localStorage 存储用户数据，所有用户数据必须从后端API获取

## 多用户功能验证规范（强制执行）

### 开发用户相关功能时必须：
1. **完成后立即测试**：用两个不同账号登录，验证数据隔离
2. **检查后端代码一致性**：middleware设置的key必须和handler获取的key完全一致
3. **验证数据库数据**：新增数据后检查user_id字段是否正确（不能是0或null）

### 禁止行为：
- 禁止假设代码正确而不测试
- 禁止只测单用户场景
- 禁止在前端用localStorage存储用户数据

## JS/CSS 缓存管理规范（重要！）

### 问题背景：
浏览器会缓存 JS/CSS 文件，修改代码后刷新页面看不到变化。

### 彻底解决方案（已实施）：
在 `index.html` 中使用**动态时间戳**加载所有 JS 和 CSS 文件，每次刷新都会获取最新版本：

```html
<!-- CSS 动态加载 -->
<script>
    const cssFiles = ['css/theme.css', 'css/main.css', 'css/components.css', 'css/responsive.css'];
    const timestamp = Date.now();
    cssFiles.forEach(file => {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = file + '?t=' + timestamp;
        document.head.appendChild(link);
    });
</script>

<!-- JS 动态加载 -->
<script type="module">
    const script = document.createElement('script');
    script.type = 'module';
    script.src = '/js/app.js?t=' + Date.now();
    document.body.appendChild(script);
</script>
```

### 注意事项：
1. **不再需要手动更新版本号**：每次刷新页面都会自动获取最新文件
2. **Vite 配置已禁用缓存**：`vite.config.js` 中已配置 `Cache-Control: no-store`
3. **如果还有缓存问题**：让用户按 `Ctrl + Shift + R` 强制刷新，或清除浏览器缓存

## API 错误处理规范（重要！）

### 问题背景：
前端调用API时会遇到各种错误，如409冲突、401未授权、500服务器错误等。如果只是简单地打印错误信息，用户体验很差。

### 强制规则：
1. **区分业务逻辑错误和技术错误**：
   - 409（冲突）、401（未授权）、400（参数错误）等是**业务逻辑错误**，应该给用户友好的提示
   - 500（服务器错误）、网络错误是**技术错误**，应该提示用户稍后重试
2. **错误对象必须包含status属性**：在request方法中抛出错误时，必须将HTTP状态码附加到error对象上
3. **根据状态码提供友好提示**：在调用方catch错误时，根据error.status提供针对性的用户提示

### 错误处理模板：
```javascript
// 在 request 方法中
if (!response.ok) {
    const errorMessage = data.error || '请求失败';
    const error = new Error(errorMessage);
    error.status = response.status;  // 必须附加状态码
    error.data = data;
    throw error;
}

// 在调用方
try {
    await authService.register(userData);
} catch (error) {
    let message = error.message || '注册失败';
    if (error.status === 409) {
        message = '该用户名已被注册，请换一个用户名试试';
    } else if (error.status === 400) {
        message = '请检查输入信息是否正确';
    } else if (error.status === 500) {
        message = '服务器繁忙，请稍后重试';
    }
    this.showToast(message, 'error');
}
```

### 常见HTTP状态码处理建议：
- **400 Bad Request**：提示"请检查输入是否正确"
- **401 Unauthorized**：登录时提示"用户名或密码错误"，其他接口提示"登录已过期"
- **403 Forbidden**：提示"您没有权限执行此操作"
- **404 Not Found**：提示"请求的资源不存在"
- **409 Conflict**：根据业务场景提示（如"用户名已被使用"）
- **500 Internal Server Error**：提示"服务器繁忙，请稍后重试"

## 前端代理配置规范（重要！）

### 问题背景：
前后端分离架构中，前端开发服务器（如 Vite）和后端 API 服务器是不同的端口。前端直接访问后端的静态资源（如上传的文件、头像等）会因跨域或路径问题而失败。

### 强制规则：
1. **API 代理**：`/api` 路径必须代理到后端服务
2. **静态资源代理**：`/uploads` 等后端静态资源路径也必须代理到后端
3. **代理配置必须在 vite.config.js 中完整配置**

### 代理配置模板：
```javascript
// vite.config.js
proxy: {
  // API 接口代理
  '/api': {
    target: process.env.VITE_API_URL || 'http://backend:8080',
    changeOrigin: true,
  },
  // 上传文件代理（头像、附件等静态资源）
  '/uploads': {
    target: process.env.VITE_API_URL || 'http://backend:8080',
    changeOrigin: true,
  }
}
```

### 检查清单：
当后端有文件上传功能时，必须：
1. 确认后端静态资源路径（如 `/uploads`）
2. 在 vite.config.js 中添加对应代理配置
3. 重启前端服务使配置生效

## 文件上传后状态同步规范（重要！）

### 问题背景：
文件上传成功后，如果只更新 localStorage，其他组件（如导航栏）从 authService.getCurrentUser() 获取的仍是旧数据，导致界面不同步。

### 强制规则：
1. **三处同步更新**：上传成功后必须同时更新：
   - localStorage（持久化存储）
   - authService.user（内存中的用户对象）
   - 触发事件通知其他组件
2. **图片URL加时间戳**：防止浏览器缓存导致图片不更新

---

## 医生端页面开发规范（重要！）

### 问题背景：
医生端页面和患儿端页面有不同的头部导航栏和UI风格，开发新页面时容易遗漏关键配置。

### 强制规则：

#### 1. 导航栏显示控制
- **患儿端页面**：显示患儿端主导航栏（id="navigation"）
- **医生端页面**：隐藏患儿端导航栏，显示医生端专属头部
- **个人信息页面**：根据用户角色动态显示对应的导航栏

```javascript
// 在 render() 方法中
const navigation = document.getElementById('navigation');
if (navigation && (user?.role === 'doctor' || user?.role === 'admin')) {
    navigation.style.display = 'none';
}

// 在 destroy() 方法中恢复
const navigation = document.getElementById('navigation');
if (navigation) {
    navigation.style.display = '';
}
```

#### 2. 头像显示规范
所有医生端页面的头像必须正确显示，禁止只放一个空的 `<div>` 标签。

**正确做法**：
```javascript
// 方法1：直接在HTML中渲染（推荐）
<div class="doctor-avatar">
    ${user.avatar_url
        ? `<img src="${user.avatar_url}?t=${Date.now()}" alt="头像">`
        : `<span class="avatar-placeholder">${this.getInitial(user.nickname || user.username)}</span>`
    }
</div>

// 方法2：在render()后更新
updateDoctorAvatar() {
    const user = authService.getCurrentUser();
    const avatar = document.getElementById('doctorAvatar');
    if (!avatar) return;
    
    if (user?.avatar_url) {
        avatar.innerHTML = `<img src="${user.avatar_url}?t=${Date.now()}" alt="头像" style="width: 100%; height: 100%; object-fit: cover;">`;
    } else {
        const initial = (user?.nickname || user?.username || '?').charAt(0).toUpperCase();
        avatar.innerHTML = `<span class="avatar-placeholder">${initial}</span>`;
    }
}
```

**CSS 样式（必须添加）**：
```css
.doctor-avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: linear-gradient(135deg, #3498DB 0%, #2ECC71 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
}

.doctor-avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.doctor-avatar .avatar-placeholder {
    color: white;
    font-size: 16px;
    font-weight: 600;
}
```

#### 3. 下拉菜单实现
医生头像必须有下拉菜单，功能包括：个人信息、退出登录。

```html
<div class="doctor-avatar-container">
    <span class="doctor-user-label">医生</span>
    <div class="doctor-avatar">...</div>
    <!-- 下拉菜单 -->
    <div class="doctor-dropdown">
        <div class="doctor-dropdown-header">...</div>
        <div class="doctor-dropdown-divider"></div>
        <ul class="doctor-dropdown-menu">
            <li class="doctor-dropdown-item" id="menu-item-profile">👤 个人信息</li>
            <li class="doctor-dropdown-item" id="menu-item-logout">🚪 退出登录</li>
        </ul>
    </div>
</div>
```

**CSS 关键点**：
```css
/* 默认隐藏下拉菜单 */
.doctor-dropdown {
    position: absolute;
    top: calc(100% - 5px);
    right: 0;
    opacity: 0 !important;
    visibility: hidden !important;
    pointer-events: none;
    transition: opacity 0.15s, visibility 0.15s;
}

/* 悬停时显示 */
.doctor-avatar-container:hover .doctor-dropdown {
    opacity: 1 !important;
    visibility: visible !important;
    pointer-events: auto;
}
```

#### 4. 返回路由区分
个人信息页面的返回按钮必须根据角色返回不同页面：
- **医生/管理员**：返回 `/doctor`
- **患儿**：返回 `/`

#### 5. 表单字段区分
个人信息编辑页面根据用户角色显示不同字段：
- **医生端**：用户名、角色、昵称（简化版）
- **患儿端**：用户名、角色、昵称、年龄、监护人姓名、监护人电话

#### 6. 统计数据区分
- **医生端**：管理患者、今日评估、工作天数
- **患儿端**：绘画作品、心情记录、陪伴天数

### 检查清单
开发医生端新页面时，必须：
1. ✅ 隐藏患儿端导航栏
2. ✅ 添加医生端专属头部导航栏
3. ✅ 头像正确显示（有头像显示图片，无头像显示首字母）
4. ✅ 头像下拉菜单正常工作
5. ✅ 配色使用专业风格（蓝绿渐变、浅色背景）
6. ✅ 返回路由正确跳转到 `/doctor`
7. ✅ 添加对应的 CSS 样式（包括 img 和 avatar-placeholder）

---

