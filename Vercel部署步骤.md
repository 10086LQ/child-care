# 🚀 Vercel 部署步骤 (超简单!)

## 方法1: 网页部署 (最简单 - 推荐!)

### 步骤1: 准备 GitHub 仓库

1. 访问 GitHub: https://github.com
2. 如果没有账号,先注册一个(免费)
3. 点击右上角 "+" → "New repository"
4. 填写信息:
   - Repository name: `tongxin-peizhen`
   - 选择 "Public" (公开)
   - 点击 "Create repository"

### 步骤2: 上传代码到 GitHub

在项目文件夹打开命令行(PowerShell),依次执行:

```bash
# 初始化 Git
git init

# 添加所有文件
git add .

# 提交
git commit -m "初始提交"

# 设置主分支
git branch -M main

# 添加远程仓库(替换成你的仓库地址)
git remote add origin https://github.com/你的用户名/tongxin-peizhen.git

# 推送代码
git push -u origin main
```

### 步骤3: 在 Vercel 部署

1. 访问 Vercel: https://vercel.com
2. 点击 "Sign Up" (注册)
3. 选择 "Continue with GitHub" (用 GitHub 登录)
4. 授权 Vercel 访问你的 GitHub
5. 点击 "Add New..." → "Project"
6. 找到 `tongxin-peizhen` 仓库
7. 点击 "Import"
8. 配置项目:
   - Framework Preset: 选择 "Vite"
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`
9. 点击 "Deploy"

### 步骤4: 等待部署完成

- 大约需要 1-2 分钟
- 部署完成后会显示 "Congratulations!"
- 你会看到一个网址,例如: `https://tongxin-peizhen.vercel.app`

🎉 完成! 现在任何人都可以访问这个网址了!

---

## 方法2: 命令行部署 (适合熟悉命令行的用户)

### 步骤1: 登录 Vercel

在项目文件夹打开 PowerShell:

```bash
npx vercel login
```

- 会打开浏览器
- 选择登录方式(推荐用 GitHub)
- 登录成功后回到命令行

### 步骤2: 部署项目

```bash
# 第一次部署
npx vercel

# 按提示操作:
# - Set up and deploy? Yes
# - Which scope? 选择你的账号
# - Link to existing project? No
# - What's your project's name? tongxin-peizhen
# - In which directory is your code located? ./
# - Want to override the settings? No

# 部署到生产环境
npx vercel --prod
```

### 步骤3: 获取网址

部署完成后,命令行会显示网址,例如:
```
✅ Production: https://tongxin-peizhen.vercel.app
```

🎉 完成! 分享这个网址给其他人!

---

## 📝 常见问题

### Q: 需要付费吗?
A: 不需要! Vercel 对个人项目完全免费。

### Q: 我更新代码后怎么办?
A: 
- 方法1(网页): 推送到 GitHub,Vercel 会自动重新部署
- 方法2(命令行): 运行 `npx vercel --prod`

### Q: 可以自定义域名吗?
A: 可以! 在 Vercel 项目设置中可以添加自定义域名。

### Q: 部署失败怎么办?
A: 
1. 检查 `package.json` 是否正确
2. 确保 `npm run build` 能成功运行
3. 查看 Vercel 的构建日志

### Q: 网址太长,可以改短吗?
A: 可以! 在 Vercel 项目设置中可以修改项目名称。

---

## 🎯 推荐方案

**新手推荐: 方法1 (网页部署)**
- 界面友好
- 不需要命令行
- 自动部署

**进阶用户: 方法2 (命令行)**
- 更快速
- 更灵活
- 适合频繁更新

---

## 📞 需要帮助?

如果遇到问题:
1. 检查 Git 是否已安装: `git --version`
2. 检查 Node.js 是否已安装: `node --version`
3. 确保网络连接正常
4. 查看 Vercel 文档: https://vercel.com/docs

祝你部署顺利! 🎉
