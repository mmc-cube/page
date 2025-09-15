/**
 * Markdown解析器单元测试
 */
const MarkdownParser = require('../../build/parser');
const path = require('path');
const fs = require('fs');

describe('MarkdownParser', () => {
  let parser;

  beforeEach(() => {
    parser = new MarkdownParser();
  });

  describe('parseContent', () => {
    test('应该正确解析包含front-matter的内容', () => {
      const content = `---
title: "测试文章"
date: "2024-01-01"
tags: ["test", "markdown"]
author: "测试作者"
---

# 测试内容

这是一个测试文章的内容。`;

      const result = parser.parseContent(content);

      expect(result.title).toBe('测试文章');
      expect(result.date).toBe('2024-01-01');
      expect(result.tags).toEqual(['test', 'markdown']);
      expect(result.author).toBe('测试作者');
      expect(result.content).toContain('<h1>测试内容</h1>');
      expect(result.rawContent).toBe('# 测试内容\n\n这是一个测试文章的内容。');
    });

    test('应该正确处理没有front-matter的内容', () => {
      const content = `# 普通文章

这是一篇没有front-matter的文章。`;

      const result = parser.parseContent(content);

      expect(result.title).toBe('Untitled');
      expect(result.content).toContain('<h1>普通文章</h1>');
    });

    test('应该正确生成摘要', () => {
      const content = `---
title: "长文章"
---

这是一篇很长的文章内容，超过150个字符。这是一篇很长的文章内容，超过150个字符。这是一篇很长的文章内容，超过150个字符。这是一篇很长的文章内容，超过150个字符。`;

      const result = parser.parseContent(content);

      expect(result.excerpt.length).toBeLessThanOrEqual(153); // 150 + '...'
      expect(result.excerpt).toContain('...');
    });

    test('应该正确计算字数和阅读时间', () => {
      const content = `---
title: "字数测试"
---

这是一篇测试文章，包含二十个汉字。`;

      const result = parser.parseContent(content);

      expect(result.wordCount).toBeGreaterThan(0);
      expect(result.readingTime).toBeGreaterThan(0);
      expect(result.readingTime).toBe(Math.ceil(result.wordCount / 200));
    });

    test('应该正确生成目录', () => {
      const content = `---
title: "目录测试"
---

# 标题1

## 标题1.1

### 标题1.1.1

# 标题2`;

      const result = parser.parseContent(content);

      expect(result.tableOfContents).toHaveLength(4);
      expect(result.tableOfContents[0].text).toBe('标题1');
      expect(result.tableOfContents[0].level).toBe(1);
    });
  });

  describe('validateFrontMatter', () => {
    test('应该验证有效的front-matter', () => {
      const frontMatter = {
        title: '测试标题',
        date: '2024-01-01',
        tags: ['test']
      };

      const result = parser.validateFrontMatter(frontMatter);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    test('应该检测缺失的必需字段', () => {
      const frontMatter = {
        author: '测试作者'
      };

      const result = parser.validateFrontMatter(frontMatter);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Missing required field: title');
      expect(result.errors).toContain('Missing required field: date');
    });

    test('应该检测无效的日期格式', () => {
      const frontMatter = {
        title: '测试标题',
        date: 'invalid-date'
      };

      const result = parser.validateFrontMatter(frontMatter);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid date format. Use YYYY-MM-DD format.');
    });

    test('应该检测标签格式', () => {
      const frontMatter = {
        title: '测试标题',
        date: '2024-01-01',
        tags: 'not-an-array'
      };

      const result = parser.validateFrontMatter(frontMatter);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Tags must be an array.');
    });
  });

  describe('slugify', () => {
    test('应该正确生成slug', () => {
      expect(parser.slugify('Hello World')).toBe('hello-world');
      expect(parser.slugify('Hello World!')).toBe('hello-world');
      expect(parser.slugify('Hello   World')).toBe('hello-world');
      expect(parser.slugify('Hello--World')).toBe('hello-world');
    });
  });

  describe('generateExcerpt', () => {
    test('应该生成指定长度的摘要', () => {
      const html = '<p>这是一篇很长的文章内容，超过50个字符。这是一篇很长的文章内容，超过50个字符。</p>';
      const excerpt = parser.generateExcerpt(html, 50);

      expect(excerpt.length).toBeLessThanOrEqual(53); // 50 + '...'
      expect(excerpt).toContain('...');
    });

    test('如果内容短于指定长度，应该返回完整内容', () => {
      const html = '<p>短内容</p>';
      const excerpt = parser.generateExcerpt(html, 50);

      expect(excerpt).toBe('短内容');
      expect(excerpt).not.toContain('...');
    });
  });

  describe('generateTableOfContents', () => {
    test('应该从HTML内容生成目录', () => {
      const html = `
        <h1>标题1</h1>
        <h2>标题1.1</h2>
        <h3>标题1.1.1</h3>
        <h1>标题2</h1>
      `;

      const toc = parser.generateTableOfContents(html);

      expect(toc).toHaveLength(4);
      expect(toc[0]).toEqual({
        level: 1,
        text: '标题1',
        id: '标题1'
      });
    });
  });

  describe('getStats', () => {
    test('应该正确计算统计信息', () => {
      const posts = [
        {
          title: '文章1',
          tags: ['tech', 'web'],
          author: '作者1',
          wordCount: 500,
          readingTime: 3
        },
        {
          title: '文章2',
          tags: ['tech', 'js'],
          author: '作者1',
          wordCount: 300,
          readingTime: 2
        }
      ];

      const stats = parser.getStats(posts);

      expect(stats.totalPosts).toBe(2);
      expect(stats.publishedPosts).toBe(2);
      expect(stats.draftPosts).toBe(0);
      expect(stats.totalWords).toBe(800);
      expect(stats.totalReadingTime).toBe(5);
      expect(stats.uniqueTags).toBe(3); // tech, web, js
      expect(stats.uniqueAuthors).toBe(1);
    });
  });
});