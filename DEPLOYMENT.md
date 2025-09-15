# GitHub Pages 博客系统部署教程

本教程将指导你如何将博客系统部署到 GitHub Pages 上。

## 📋 部署前准备

### 1. 环境要求
- Node.js 18.0 或更高版本
- Git 账户
- GitHub 账户

### 2. 检查环境
```bash
# 检查 Node.js 版本
node --version

# 检查 Git 版本
git --version
```

## 🚀 部署步骤

### 步骤 1: 创建 GitHub 仓库

1. **登录 GitHub**
   - 访问 [github.com](https://github.com) 并登录
   - 点击右上角的 "+" 号，选择 "New repository"

2. **创建仓库**
   - **Repository name**: `yourusername.github.io` (替换为你的用户名)
   - **Description**: `我的博客系统`
   - 设置为 **Public** (GitHub Pages 需要)
   - **Add a README file**: 可选
   - 点击 "Create repository"

   > ⚠️ **重要**: 如果你想使用自定义域名，仓库名称可以是任意名称，但推荐使用用户名.github.io 格式。

### 步骤 2: 初始化本地项目

```bash
# 清理之前的安装（如果需要）
rm -rf node_modules package-lock.json

# 重新安装依赖
npm install

# 初始化 Git 仓库
git init

# 添加所有文件到 Git
git add .

# 提交初始代码
git commit -m "🎉 初始化博客系统"
```

### 步骤 3: 连接到 GitHub 仓库

```bash
# 添加远程仓库（替换 yourusername 为你的 GitHub 用户名）
git remote add origin https://github.com/yourusername/yourusername.github.io.git

# 推送到 GitHub
git branch -M main
git push -u origin main
```

### 步骤 4: 配置 GitHub Pages

#### 方法 1: 通过 GitHub 网页界面配置

1. **进入仓库设置**
   - 打开你的 GitHub 仓库
   - 点击 "Settings" 标签

2. **找到 Pages 设置**
   - 在左侧菜单中找到 "Pages"
   - 在 "Source" 部分选择 "GitHub Actions"

3. **确认设置**
   - 系统会自动检测到你的仓库中的 Actions 配置
   - 保存设置

#### 方法 2: 使用 GitHub Actions（推荐）

项目已经包含了完整的 GitHub Actions 配置 (`.github/workflows/deploy.yml`)，它会：

- 自动检测代码推送
- 安装依赖并构建项目
- 部署到 GitHub Pages
- 提供构建状态反馈

### 步骤 5: 触发首次部署

```bash
# 推送代码触发自动部署
git push origin main
```

### 步骤 6: 查看部署状态

1. **检查 Actions 状态**
   - 在 GitHub 仓库中点击 "Actions" 标签
   - 查看 "Build and Deploy Blog to GitHub Pages" 工作流
   - 等待构建完成（通常需要 2-5 分钟）

2. **访问你的博客**
   - 构建成功后，访问 `https://yourusername.github.io`
   - 或者通过仓库 Settings -> Pages 中提供的链接

## 🛠️ 常见问题解决

### 问题 1: 构建失败

**症状**: GitHub Actions 显示构建失败

**解决方案**:
1. 检查 Actions 日志中的错误信息
2. 确保所有依赖在 `package.json` 中正确配置
3. 验证 Eleventy 配置文件没有语法错误
4. 检查 Markdown 文件格式是否正确

**调试命令**:
```bash
# 本地测试构建
npm run build

# 本地启动开发服务器
npm start
```

### 问题 2: 样式或资源加载失败

**症状**: 网站显示但样式丢失

**解决方案**:
1. 检查资源文件路径是否正确
2. 确保 `assets` 目录被正确复制到构建输出
3. 验证 CSS 和 JS 文件路径在 HTML 中正确引用

### 问题 3: 搜索功能不工作

**症状**: 搜索功能无响应

**解决方案**:
1. 确保 `search-index.json` 文件在 `assets/js/` 目录中
2. 检查浏览器控制台是否有 JavaScript 错误
3. 验证搜索脚本是否正确加载

### 问题 4: 自定义域名配置

如果你有自定义域名：

1. **在仓库设置中配置**
   - Settings -> Pages -> Custom domain
   - 输入你的域名 (如 `blog.yourdomain.com`)

2. **配置 DNS**
   - 在你的域名提供商处添加 CNAME 记录
   - `blog.yourdomain.com` -> `yourusername.github.io`

3. **创建 CNAME 文件**
   ```bash
   echo "blog.yourdomain.com" > CNAME
   git add CNAME
   git commit -m "添加自定义域名"
   git push origin main
   ```

## 📝 内容管理

### 添加新文章

1. **创建 Markdown 文件**
   ```bash
   # 在 _posts 目录创建新文章
   touch _posts/2024-09-16-my-new-post.md
   ```

2. **编辑文章内容**
   ```markdown
   ---
   title: "我的新文章"
   date: "2024-09-16"
   excerpt: "这是文章摘要"
   tags: ["博客", "教程"]
   author: "你的名字"
   ---

   # 文章标题

   文章内容...
   ```

3. **发布文章**
   ```bash
   git add _posts/2024-09-16-my-new-post.md
   git commit -m "✨ 添加新文章：我的新文章"
   git push origin main
   ```

### 更新网站配置

编辑 `.eleventy.js` 文件中的 `site` 对象：

```javascript
site: {
  title: '我的博客',
  description: '基于 GitHub Pages 的静态博客',
  url: 'https://yourusername.github.io',
  author: {
    name: 'Your Name',
    email: 'your.email@example.com'
  }
  // 其他配置...
}
```

## 🎨 自定义主题

### 修改颜色主题

编辑 `assets/css/main.css` 中的 CSS 变量：

```css
:root {
  --primary-color: #007bff;    /* 主色调 */
  --secondary-color: #6c757d;  /* 次要色 */
  --text-primary: #2c3e50;     /* 主要文字色 */
  --text-secondary: #6c757d;   /* 次要文字色 */
}
```

### 添加自定义样式

1. 创建新的 CSS 文件：`assets/css/custom.css`
2. 在 `_layouts/default.html` 中引入：
```html
<link rel="stylesheet" href="/assets/css/custom.css">
```

## 📊 监控和分析

### 添加 Google Analytics

1. **修改配置**
   编辑 `.eleventy.js`，启用分析功能：
   ```javascript
   features: {
     search: true,
     comments: false,
     analytics: true  // 启用分析
   }
   ```

2. **添加分析代码**
   在 `_layouts/default.html` 的 `</head>` 前添加：
   ```html
   {% if site.features.analytics %}
   <script async src="https://www.googletagmanager.com/gtag/js?id=GA_TRACKING_ID"></script>
   <script>
     window.dataLayer = window.dataLayer || [];
     function gtag(){dataLayer.push(arguments);}
     gtag('js', new Date());
     gtag('config', 'GA_TRACKING_ID');
   </script>
   {% endif %}
   ```

## 🔧 高级配置

### 启用评论系统

推荐使用 Gitalk：

1. **创建 GitHub OAuth App**
   - 在 GitHub Settings -> Developer settings -> OAuth Apps
   - 创建新应用，回调 URL 设置为你的博客地址

2. **配置 Gitalk**
   修改 `_layouts/post.html`，在合适位置添加：
   ```html
   <div id="gitalk-container"></div>
   <script src="https://cdn.jsdelivr.net/npm/gitalk@1/dist/gitalk.min.js"></script>
   <script>
     const gitalk = new Gitalk({
       clientID: 'YOUR_CLIENT_ID',
       clientSecret: 'YOUR_CLIENT_SECRET',
       repo: 'your-repo',
       owner: 'yourusername',
       admin: ['yourusername'],
       id: location.pathname,
       distractionFreeMode: false
     });
     gitalk.render('gitalk-container');
   </script>
   ```

### 添加搜索增强

项目已包含基于 Lunr 的搜索功能。如需更强大的搜索，可考虑：

1. **Algolia 搜索**
   - 注册 Algolia 账户
   - 上传搜索索引
   - 替换现有的搜索实现

2. **本地搜索优化**
   - 增加搜索权重配置
   - 添加搜索结果高亮
   - 实现搜索建议

## 🔄 自动化维护

### 定期更新依赖

```bash
# 检查过时的依赖
npm outdated

# 更新依赖
npm update
```

### 备份策略

```bash
# 创建备份脚本
cat > backup.sh << 'EOF'
#!/bin/bash
tar -czf blog-backup-$(date +%Y%m%d).tar.gz \
  --exclude=node_modules \
  --exclude=.git \
  --exclude=dist \
  .
EOF

chmod +x backup.sh
```

## 🎉 部署成功后的操作

1. **验证网站**
   - 访问你的博客地址
   - 测试所有功能（搜索、导航、主题切换等）
   - 在不同设备上测试响应式设计

2. **提交初始文章**
   - 迁移现有文章到 `_posts` 目录
   - 确保所有文章格式正确
   - 提交并推送

3. **设置域名（可选）**
   - 配置自定义域名
   - 设置 HTTPS
   - 配置 DNS 解析

4. **告诉朋友**
   - 分享你的新博客
   - 在社交媒体上发布
   - 开始写作！

## 📚 相关资源

- [Eleventy 官方文档](https://www.11ty.dev/docs/)
- [GitHub Pages 官方文档](https://pages.github.com/)
- [Markdown 语法指南](https://www.markdownguide.org/)
- [Git 教程](https://git-scm.com/docs/gittutorial)

---

**🎊 恭喜！你的博客现在已经部署完成！**

如果遇到任何问题，请查看项目的 GitHub Issues 或提交新的问题。