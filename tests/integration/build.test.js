/**
 * 构建系统集成测试
 */
const BlogBuilder = require('../../build/build');
const fs = require('fs');
const path = require('path');

describe('BlogBuilder Integration', () => {
  let builder;
  let testPostsDir;

  beforeEach(() => {
    builder = new BlogBuilder({
      postsDir: './tests/fixtures/posts',
      outputDir: './tests/temp/output',
      cacheDir: './tests/temp/cache',
      optimizeAssets: false, // 测试时关闭资源优化
      generateSearchIndex: true,
      generateRSS: true,
      generateSitemap: true
    });

    testPostsDir = path.join(__dirname, '../fixtures/posts');

    // 创建测试临时目录
    if (!fs.existsSync('./tests/temp')) {
      fs.mkdirSync('./tests/temp', { recursive: true });
    }
  });

  afterEach(() => {
    // 清理测试文件
    if (fs.existsSync('./tests/temp')) {
      fs.rmSync('./tests/temp', { recursive: true, force: true });
    }
  });

  describe('build', () => {
    test('应该成功构建完整的博客站点', async () => {
      // 创建测试文章
      createTestPosts();

      const result = await builder.build();

      expect(result.success).toBe(true);
      expect(result.stats.postsProcessed).toBeGreaterThan(0);

      // 验证输出文件
      expect(fs.existsSync('./tests/temp/output')).toBe(true);
      expect(fs.existsSync('./tests/temp/output/_data')).toBe(true);
      expect(fs.existsSync('./tests/temp/output/assets/js/search-index.json')).toBe(true);
    });

    test('应该处理空的posts目录', async () => {
      const result = await builder.build();

      expect(result.success).toBe(true);
      expect(result.stats.postsProcessed).toBe(0);
    });

    test('应该处理损坏的Markdown文件', async () => {
      // 创建损坏的Markdown文件
      fs.writeFileSync(path.join(testPostsDir, 'broken.md'), '---\ninvalid: yaml\n---');

      const result = await builder.build();

      expect(result.success).toBe(true);
      expect(result.stats.errors.length).toBeGreaterThan(0);
      expect(result.stats.errors.some(error => error.includes('broken.md'))).toBe(true);
    });
  });

  describe('parsePosts', () => {
    test('应该正确解析所有文章', async () => {
      createTestPosts();

      const posts = await builder.parsePosts();

      expect(posts.length).toBe(2);
      expect(posts[0].title).toBe('测试文章1');
      expect(posts[1].title).toBe('测试文章2');
      expect(posts[0].tags).toContain('test');
    });

    test('应该按日期排序文章', async () => {
      createTestPosts();

      const posts = await builder.parsePosts();

      expect(posts.length).toBe(2);
      // 第一篇文章应该是最新的
      expect(new Date(posts[0].date).getTime()).toBeGreaterThan(new Date(posts[1].date).getTime());
    });
  });

  describe('generateSearchIndex', () => {
    test('应该生成搜索索引文件', async () => {
      createTestPosts();

      await builder.generateSearchIndex(await builder.parsePosts());

      const searchIndexPath = './tests/temp/output/assets/js/search-index.json';
      expect(fs.existsSync(searchIndexPath)).toBe(true);

      const searchIndex = JSON.parse(fs.readFileSync(searchIndexPath, 'utf8'));
      expect(Array.isArray(searchIndex)).toBe(true);
      expect(searchIndex.length).toBe(2);
      expect(searchIndex[0]).toHaveProperty('title');
      expect(searchIndex[0]).toHaveProperty('content');
      expect(searchIndex[0]).toHaveProperty('url');
    });
  });

  describe('generateRSSFeed', () => {
    test('应该生成RSS订阅文件', async () => {
      createTestPosts();

      await builder.generateRSSFeed(await builder.parsePosts());

      const rssPath = './tests/temp/output/rss.xml';
      expect(fs.existsSync(rssPath)).toBe(true);

      const rssContent = fs.readFileSync(rssPath, 'utf8');
      expect(rssContent).toContain('<?xml version="1.0" encoding="UTF-8"?>');
      expect(rssContent).toContain('<rss version="2.0">');
      expect(rssContent).toContain('<title>博客订阅</title>');
      expect(rssContent).toContain('测试文章1');
    });
  });

  describe('generateSitemap', () => {
    test('应该生成站点地图文件', async () => {
      createTestPosts();

      await builder.generateSitemap(await builder.parsePosts());

      const sitemapPath = './tests/temp/output/sitemap.xml';
      expect(fs.existsSync(sitemapPath)).toBe(true);

      const sitemapContent = fs.readFileSync(sitemapPath, 'utf8');
      expect(sitemapContent).toContain('<?xml version="1.0" encoding="UTF-8"?>');
      expect(sitemapContent).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
      expect(sitemapContent).toContain('<loc>https://yourusername.github.io/</loc>');
    });
  });

  describe('performance', () => {
    test('构建时间应该在合理范围内', async () => {
      createTestPosts();

      const startTime = Date.now();
      await builder.build();
      const endTime = Date.now();

      const buildTime = endTime - startTime;
      expect(buildTime).toBeLessThan(10000); // 10秒内完成
    });
  });

  // 辅助函数：创建测试文章
  function createTestPosts() {
    if (!fs.existsSync(testPostsDir)) {
      fs.mkdirSync(testPostsDir, { recursive: true });
    }

    const post1 = `---
title: "测试文章1"
date: "2024-01-02"
excerpt: "这是第一篇测试文章"
tags: ["test", "example"]
author: "测试作者"
---

# 测试文章1

这是第一篇测试文章的内容。

## 子标题

这是一些详细内容。`;

    const post2 = `---
title: "测试文章2"
date: "2024-01-01"
excerpt: "这是第二篇测试文章"
tags: ["test", "demo"]
author: "测试作者"
---

# 测试文章2

这是第二篇测试文章的内容。

\`\`\`javascript
console.log('Hello, World!');
\`\`\`

> 这是一个引用。`;

    fs.writeFileSync(path.join(testPostsDir, 'post1.md'), post1);
    fs.writeFileSync(path.join(testPostsDir, 'post2.md'), post2);
  }
});