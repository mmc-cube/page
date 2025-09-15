# GitHub Pages 博客管理系统

一个基于 Eleventy 的静态博客管理系统，支持自动 Markdown 解析、搜索功能和响应式设计。

## ✨ 特性

- 🚀 **零配置**: 只需将 Markdown 文件放入 `_posts/` 文件夹即可自动构建
- 🔍 **智能搜索**: 基于标题、标签、内容的全文搜索
- 📱 **响应式设计**: 完美适配移动端和桌面端
- 🏷️ **标签系统**: 自动生成分类和归档页面
- 🌓 **深色模式**: 支持明暗主题切换
- ⚡ **高性能**: 优化的构建流程和资源压缩
- 🎨 **现代化UI**: 简洁美观的用户界面
- 📊 **SEO友好**: 自动生成 sitemap 和 RSS 订阅
- 🔧 **自动部署**: GitHub Actions CI/CD 流程

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 创建文章

在 `_posts/` 目录下创建 Markdown 文件，文件名格式：`YYYY-MM-DD-title.md`

```markdown
---
title: "我的第一篇博客文章"
date: "2024-01-01"
excerpt: "这是文章摘要"
tags: ["博客", "教程"]
author: "你的名字"
---

# 文章标题

文章内容...
```

### 3. 本地预览

```bash
npm start
```

访问 http://localhost:8080 查看博客

### 4. 构建网站

```bash
npm run build
```

### 5. 部署到 GitHub Pages

1. 将代码推送到 GitHub 仓库
2. 确保 GitHub Actions 已启用
3. 系统会自动构建并部署到 GitHub Pages

## 📁 项目结构

```
blog-system/
├── _posts/                   # Markdown 文章源文件
├── _includes/                # 可重用组件
├── _layouts/                 # 页面布局模板
├── assets/                   # 静态资源
│   ├── css/                 # 样式文件
│   ├── js/                  # JavaScript 文件
│   └── images/              # 图片资源
├── build/                    # 构建工具
│   ├── build.js             # 主构建脚本
│   ├── parser.js            # Markdown 解析器
│   ├── utils/               # 工具函数
│   └── optimizer/           # 资源优化器
├── tests/                    # 测试文件
├── dist/                     # 构建输出目录（Git忽略）
└── .github/                  # GitHub Actions 配置
```

## 📝 文章格式

### Front-Matter 支持的字段

```yaml
---
title: "文章标题"              # 必需
date: "2024-01-01"           # 必需，格式：YYYY-MM-DD
excerpt: "文章摘要"           # 可选，用于SEO和列表显示
tags: ["标签1", "标签2"]       # 可选，标签数组
author: "作者名"              # 可选，默认为站点配置的作者
category: "分类名"            # 可选
draft: false                 # 可选，是否为草稿
featured: true               # 可选，是否为精选文章
image: "/images/post.jpg"    # 可选，文章封面图片
---

文章内容...
```

### Markdown 语法支持

- **基础语法**: 标题、段落、列表、链接、图片
- **扩展语法**: 表格、代码块、引用、删除线
- **代码高亮**: 支持多种编程语言
- **数学公式**: 支持 LaTeX 数学公式（需要额外配置）

## 🔧 自定义配置

### 站点配置

编辑 `.eleventy.js` 文件中的 `site` 对象：

```javascript
site: {
  title: '我的博客',
  description: '基于 GitHub Pages 的静态博客',
  url: 'https://yourusername.github.io',
  author: {
    name: 'Your Name',
    email: 'your.email@example.com'
  },
  theme: {
    primary: '#007bff',
    secondary: '#6c757d',
    darkMode: true
  },
  features: {
    search: true,
    comments: false,
    analytics: false
  },
  social: {
    github: 'https://github.com/yourusername',
    twitter: 'https://twitter.com/yourusername'
  }
}
```

### 主题定制

编辑 `assets/css/main.css` 文件中的 CSS 变量：

```css
:root {
  --primary-color: #007bff;
  --secondary-color: #6c757d;
  /* 更多颜色变量... */
}
```

## 🧪 开发和测试

### 运行测试

```bash
# 运行所有测试
npm test

# 运行单元测试
npm run test:unit

# 运行集成测试
npm run test:integration

# 生成测试覆盖率报告
npm run coverage
```

### 开发模式

```bash
# 启动开发服务器（支持热重载）
npm start

# 监听文件变化并自动构建
npx @11ty/eleventy --serve --watch
```

## 🚀 部署指南

### GitHub Pages 自动部署

1. **创建 GitHub 仓库**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/yourusername/yourrepo.git
   git push -u origin main
   ```

2. **启用 GitHub Pages**
   - 进入仓库 Settings
   - 找到 Pages 部分
   - Source 选择 GitHub Actions

3. **配置自定义域名（可选）**
   - 在仓库根目录创建 `CNAME` 文件
   - 内容为你的域名：`example.com`

### 手动部署

```bash
# 构建项目
npm run build

# 部署到 GitHub Pages
npm run deploy
```

## 🔍 搜索功能

系统提供强大的搜索功能：

- **全文搜索**: 搜索标题、内容和标签
- **实时搜索**: 输入即搜索，无需按回车
- **搜索建议**: 提供相关搜索词建议
- **键盘快捷键**: `Ctrl/Cmd + K` 快速打开搜索

## 📱 响应式设计

博客系统完美适配各种设备：

- **桌面端**: 完整功能，多列布局
- **平板端**: 优化布局，触摸友好
- **手机端**: 简化界面，快速加载

## 🌓 主题功能

支持明暗主题切换：

- **自动检测**: 根据系统设置自动选择主题
- **手动切换**: 点击主题切换按钮
- **记住选择**: 主题选择会保存在本地

## 📊 性能优化

### 构建优化

- **增量构建**: 只重新构建修改的文件
- **资源压缩**: 自动压缩 CSS、JS 和图片
- **缓存机制**: 智能缓存提升构建速度

### 运行时优化

- **图片懒加载**: 延迟加载非首屏图片
- **代码分割**: 按需加载 JavaScript
- **CDN 加速**: 静态资源通过 CDN 分发

## 🛠️ 故障排除

### 常见问题

1. **构建失败**
   ```bash
   # 清理缓存和构建文件
   npm run clean
   npm run build
   ```

2. **搜索功能不工作**
   - 确保 `assets/js/search-index.json` 文件存在
   - 检查 JavaScript 控制台是否有错误

3. **样式问题**
   - 检查 CSS 文件是否正确加载
   - 清除浏览器缓存

### 调试模式

启用详细日志：

```bash
DEBUG=eleventy:* npm start
```

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

### 开发流程

1. Fork 项目
2. 创建功能分支
3. 提交更改
4. 推送到分支
5. 创建 Pull Request

### 代码规范

- 使用 ES6+ 语法
- 遵循现有代码风格
- 添加适当的注释
- 编写测试用例

## 📄 许可证

本项目采用 MIT 许可证。详情请参阅 [LICENSE](LICENSE) 文件。

## 🙏 致谢

- [Eleventy](https://www.11ty.dev/) - 静态站点生成器
- [Tailwind CSS](https://tailwindcss.com/) - CSS 框架
- [Marked](https://marked.js.org/) - Markdown 解析器

## 📞 支持

如果你遇到问题或有建议，请：

1. 查看 [常见问题](docs/FAQ.md)
2. 提交 [Issue](https://github.com/yourusername/yourrepo/issues)
3. 参与 [讨论](https://github.com/yourusername/yourrepo/discussions)

---

**开始写作吧！** 🎉