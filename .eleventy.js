/**
 * Eleventy Configuration
 * 静态站点生成器主配置文件
 */
const path = require('path');
const moment = require('moment');
const lunr = require('lunr');
const BuildCache = require('./build/utils/cache');
const AssetOptimizer = require('./build/optimizer/asset-optimizer');

// 初始化缓存
const cache = new BuildCache();
const assetOptimizer = new AssetOptimizer();

module.exports = function(eleventyConfig) {

  // ==============================
  // 静态资源复制
  // ==============================
  eleventyConfig.addPassthroughCopy('assets/css');
  eleventyConfig.addPassthroughCopy('assets/js');
  eleventyConfig.addPassthroughCopy('assets/images');
  eleventyConfig.addPassthroughCopy('favicon.ico');
  eleventyConfig.addPassthroughCopy('robots.txt');

  // ==============================
  // 自定义过滤器
  // ==============================

  // 日期格式化
  eleventyConfig.addFilter('dateDisplay', (date, format = 'YYYY年MM月DD日') => {
    return moment(date).format(format);
  });

  // 日期排序
  eleventyConfig.addFilter('sortByDate', (posts) => {
    return posts.sort((a, b) => {
      const dateA = new Date(a.data.date);
      const dateB = new Date(b.data.date);
      return dateB - dateA;
    });
  });

  // 字数统计
  eleventyConfig.addFilter('wordCount', (content) => {
    if (!content) return 0;
    const text = content.replace(/<[^>]*>/g, ''); // 移除HTML标签
    return text.split(/\s+/).length;
  });

  // 阅读时间估算
  eleventyConfig.addFilter('readingTime', (content) => {
    if (!content) return 0;
    const wordsPerMinute = 200;
    const words = content.replace(/<[^>]*>/g, '').split(/\s+/).length;
    return Math.ceil(words / wordsPerMinute);
  });

  // 标签分组
  eleventyConfig.addFilter('groupByTags', (posts) => {
    const tags = {};
    posts.forEach(post => {
      if (post.data.tags && Array.isArray(post.data.tags)) {
        post.data.tags.forEach(tag => {
          if (!tags[tag]) tags[tag] = [];
          tags[tag].push(post);
        });
      }
    });
    return tags;
  });

  // 生成摘要
  eleventyConfig.addFilter('excerpt', (content, length = 150) => {
    if (!content) return '';
    const text = content.replace(/<[^>]*>/g, ''); // 移除HTML标签
    if (text.length <= length) return text;
    return text.substring(0, length).trim() + '...';
  });

  // URL编码
  eleventyConfig.addFilter('slugify', (str) => {
    return str
      .toLowerCase()
      .replace(/[^\w\s-]/g, '') // 移除特殊字符
      .replace(/\s+/g, '-') // 空格替换为连字符
      .replace(/--+/g, '-'); // 多个连字符替换为一个
  });

  // 过滤精选文章
  eleventyConfig.addFilter('filterByFeatured', (posts) => {
    return posts.filter(post => post.data.featured);
  });

  // 按标签过滤
  eleventyConfig.addFilter('filterByTag', (posts, tag) => {
    return posts.filter(post =>
      post.data.tags && post.data.tags.includes(tag)
    );
  });

  // 标签大小类
  eleventyConfig.addFilter('tagSizeClass', (count) => {
    if (count >= 10) return 'large';
    if (count >= 5) return 'medium';
    return 'small';
  });

  // 总字数统计
  eleventyConfig.addFilter('getTotalWords', (posts) => {
    return posts.reduce((total, post) => {
      return total + (post.templateContent || '').split(/\s+/).length;
    }, 0);
  });

  // 总阅读时间统计
  eleventyConfig.addFilter('getTotalReadingTime', (posts) => {
    const totalWords = posts.reduce((total, post) => {
      return total + (post.templateContent || '').split(/\s+/).length;
    }, 0);
    return Math.ceil(totalWords / 200); // 每分钟200字
  });

  // 上一篇/下一篇文章导航
  eleventyConfig.addFilter('getAdjacentPosts', (collection, currentPost) => {
    const posts = collection.filter(post => post.url !== currentPost.url);
    const currentIndex = posts.findIndex(post => post.url === currentPost.url);

    return {
      previous: posts[currentIndex + 1] || null,
      next: posts[currentIndex - 1] || null
    };
  });

  // 相关文章推荐
  eleventyConfig.addFilter('getRelatedPosts', (currentPost, allPosts, limit = 3) => {
    return allPosts
      .filter(post => {
        // 排除当前文章
        if (post.url === currentPost.url) return false;

        // 通过标签计算相关性
        const commonTags = post.data.tags?.filter(tag =>
          currentPost.data.tags?.includes(tag)
        ) || [];

        return commonTags.length > 0;
      })
      .sort((a, b) => {
        // 按共同标签数量排序
        const aTags = a.data.tags?.filter(tag =>
          currentPost.data.tags?.includes(tag)
        ) || [];
        const bTags = b.data.tags?.filter(tag =>
          currentPost.data.tags?.includes(tag)
        ) || [];

        return bTags.length - aTags.length;
      })
      .slice(0, limit);
  });

  // ==============================
  // 短代码
  // ==============================

  // 图片响应式短代码
  eleventyConfig.addShortcode('responsiveImage', function(src, alt, sizes = '100vw') {
    const ext = path.extname(src);
    const basename = path.basename(src, ext);
    const dir = path.dirname(src);

    return `
      <picture>
        <source type="image/webp" srcset="${dir}/${basename}-800.webp 800w, ${dir}/${basename}-1200.webp 1200w" sizes="${sizes}">
        <img src="${src}" alt="${alt}" loading="lazy" class="responsive-image">
      </picture>
    `;
  });

  // ==============================
  // 集合定义
  // ==============================

  // 文章集合 - 自动排除草稿
  eleventyConfig.addCollection('posts', function(collection) {
    return collection.getFilteredByGlob('_posts/*.md')
      .filter(post => {
        // 过滤掉草稿文章
        return !post.data.draft;
      })
      .sort((a, b) => {
        // 按日期倒序排列
        const dateA = new Date(a.data.date);
        const dateB = new Date(b.data.date);
        return dateB - dateA;
      });
  });

  // 标签集合
  eleventyConfig.addCollection('tagList', function(collection) {
    const tagSet = new Set();
    collection.getAll().forEach(item => {
      if (item.data.tags && Array.isArray(item.data.tags)) {
        item.data.tags.forEach(tag => tagSet.add(tag));
      }
    });
    return Array.from(tagSet).sort();
  });

  // 归档集合 - 按年份分组
  eleventyConfig.addCollection('archive', function(collection) {
    const archive = {};
    collection.getFilteredByGlob('_posts/*.md').forEach(post => {
      if (!post.data.draft) {
        const year = new Date(post.data.date).getFullYear();
        if (!archive[year]) archive[year] = [];
        archive[year].push(post);
      }
    });
    return archive;
  });

  // ==============================
  // 搜索索引生成
  // ==============================

  eleventyConfig.addCollection('searchIndex', function(collection) {
    const posts = collection.getFilteredByGlob('_posts/*.md')
      .filter(post => !post.data.draft);

    const documents = posts.map(post => ({
      id: post.fileSlug,
      title: post.data.title,
      content: post.templateContent.replace(/<[^>]*>/g, ''),
      tags: post.data.tags || [],
      category: post.data.category || '',
      excerpt: post.data.excerpt || '',
      url: post.url,
      date: post.data.date
    }));

    return JSON.stringify(documents);
  });

  // ==============================
  // 自定义数据文件
  // ==============================

  // 站点配置
  eleventyConfig.addGlobalData('site', {
    title: '我的博客',
    description: '基于GitHub Pages的静态博客系统',
    url: 'https://yourusername.github.io',
    author: {
      name: 'Your Name',
      email: 'your.email@example.com',
      avatar: '/assets/images/avatar.jpg'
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
  });

  // ==============================
  // 性能优化配置
  // ==============================

  // 启用增量构建
  eleventyConfig.setUseGitIgnore(false);

  // 设置浏览器同步配置
  eleventyConfig.setBrowserSyncConfig({
    notify: false,
    open: false,
    port: 8080,
    files: ['_posts/**/*', '_includes/**/*', '_layouts/**/*', 'assets/**/*']
  });

  // 数据文件深度合并
  eleventyConfig.setDataDeepMerge(true);

  // ==============================
  // 返回配置
  // ==============================

  return {
    // 输入目录
    dir: {
      input: '.',
      output: 'dist',
      includes: '_includes',
      layouts: '_layouts',
      data: '_data'
    },

    // 模板格式
    templateFormats: ['md', 'html', 'njk'],

    // 模板引擎
    markdownTemplateEngine: 'njk',
    htmlTemplateEngine: 'njk',

    // 性能优化
    fastWatch: true,
    htmlOutputSuffix: '-o',

    // 路径前缀
    pathPrefix: '/'
  };
};