/**
 * 简化版构建脚本
 * 用于解决依赖问题
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

class SimpleBlogBuilder {
  constructor() {
    this.options = {
      postsDir: '_posts',
      outputDir: 'dist'
    };
  }

  async build() {
    try {
      console.log('🚀 开始构建博客系统...');

      // 清理输出目录
      this.cleanOutputDir();

      // 解析文章
      const posts = this.parsePosts();
      console.log(`✅ 解析了 ${posts.length} 篇文章`);

      // 运行 Eleventy 构建
      this.runEleventy();

      // 生成搜索索引
      this.generateSearchIndex(posts);

      console.log('✅ 构建完成!');
      return { success: true };
    } catch (error) {
      console.error('❌ 构建失败:', error.message);
      return { success: false, error: error.message };
    }
  }

  cleanOutputDir() {
    if (fs.existsSync(this.options.outputDir)) {
      fs.rmSync(this.options.outputDir, { recursive: true, force: true });
    }
    fs.mkdirSync(this.options.outputDir, { recursive: true });
  }

  parsePosts() {
    const postsDir = this.options.postsDir;
    if (!fs.existsSync(postsDir)) {
      console.warn('⚠️ 文章目录不存在');
      return [];
    }

    const files = fs.readdirSync(postsDir).filter(file => file.endsWith('.md'));
    const posts = [];

    files.forEach(file => {
      try {
        const content = fs.readFileSync(path.join(postsDir, file), 'utf8');

        // 简单解析 front-matter
        const frontMatterMatch = content.match(/^---\s*\n([\s\S]*?)\n---\s*\n/);
        const frontMatter = frontMatterMatch ? this.parseYAML(frontMatterMatch[1]) : {};
        const contentWithoutFrontMatter = content.replace(/^---\s*\n[\s\S]*?\n---\s*\n/, '');

        posts.push({
          title: frontMatter.title || 'Untitled',
          date: frontMatter.date || new Date().toISOString(),
          excerpt: frontMatter.excerpt || '',
          tags: frontMatter.tags || [],
          author: frontMatter.author || 'Anonymous',
          content: contentWithoutFrontMatter,
          slug: file.replace('.md', '')
        });
      } catch (error) {
        console.warn(`解析文章 ${file} 失败:`, error.message);
      }
    });

    return posts.sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  parseYAML(yaml) {
    const result = {};
    yaml.split('\n').forEach(line => {
      const match = line.match(/^([^:]+):\s*(.*)$/);
      if (match) {
        const key = match[1].trim();
        let value = match[2].trim();

        // 处理数组
        if (typeof value === 'string' && value.startsWith('[') && value.endsWith(']')) {
          value = value.slice(1, -1).split(',').map(item =>
            item.trim().replace(/^["']|["']$/g, '')
          );
        }

        // 处理字符串
        if (typeof value === 'string' && value.startsWith('"') && value.endsWith('"')) {
          value = value.slice(1, -1);
        }

        result[key] = value;
      }
    });
    return result;
  }

  runEleventy() {
    try {
      console.log('⚙️ 运行 Eleventy 构建...');
      execSync('npx @11ty/eleventy', {
        encoding: 'utf8',
        stdio: 'pipe'
      });
      console.log('✅ Eleventy 构建完成');
    } catch (error) {
      console.error('Eleventy 构建失败:', error.message);
      throw error;
    }
  }

  generateSearchIndex(posts) {
    try {
      const searchIndex = posts.map(post => ({
        id: post.slug,
        title: post.title,
        content: post.content.substring(0, 500),
        tags: post.tags,
        excerpt: post.excerpt,
        url: `/posts/${post.slug}/`,
        date: post.date
      }));

      const jsDir = path.join(this.options.outputDir, 'assets', 'js');
      fs.mkdirSync(jsDir, { recursive: true });
      fs.writeFileSync(
        path.join(jsDir, 'search-index.json'),
        JSON.stringify(searchIndex, null, 2)
      );
      console.log('✅ 搜索索引生成完成');
    } catch (error) {
      console.warn('搜索索引生成失败:', error.message);
    }
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  const builder = new SimpleBlogBuilder();
  builder.build()
    .then(result => {
      if (!result.success) {
        process.exit(1);
      }
    })
    .catch(error => {
      console.error('构建失败:', error);
      process.exit(1);
    });
}

module.exports = SimpleBlogBuilder;