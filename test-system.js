/**
 * 博客系统测试脚本
 * 用于验证系统各功能是否正常工作
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

class SystemTester {
  constructor() {
    this.testResults = [];
    this.totalTests = 0;
    this.passedTests = 0;
    this.failedTests = 0;
  }

  /**
   * 运行所有测试
   */
  async runAllTests() {
    console.log('🧪 开始测试博客系统...\n');

    // 1. 检查项目结构
    this.testProjectStructure();

    // 2. 检查依赖安装
    await this.testDependencies();

    // 3. 测试构建功能
    await this.testBuild();

    // 4. 测试解析器
    this.testParser();

    // 5. 测试文章处理
    await this.testPostProcessing();

    // 6. 测试搜索功能
    this.testSearch();

    // 7. 测试配置文件
    this.testConfiguration();

    // 输出测试结果
    this.printResults();
  }

  /**
   * 测试项目结构
   */
  testProjectStructure() {
    console.log('📁 检查项目结构...');

    const requiredFiles = [
      'package.json',
      '.eleventy.js',
      'README.md',
      '.gitignore'
    ];

    const requiredDirs = [
      '_posts',
      '_includes',
      '_layouts',
      'assets',
      'build',
      'tests'
    ];

    requiredFiles.forEach(file => {
      this.test(`文件存在: ${file}`, () => {
        if (fs.existsSync(file)) {
          return { pass: true, message: '✅ 文件存在' };
        } else {
          return { pass: false, message: '❌ 文件不存在' };
        }
      });
    });

    requiredDirs.forEach(dir => {
      this.test(`目录存在: ${dir}`, () => {
        if (fs.existsSync(dir)) {
          return { pass: true, message: '✅ 目录存在' };
        } else {
          return { pass: false, message: '❌ 目录不存在' };
        }
      });
    });
  }

  /**
   * 测试依赖安装
   */
  async testDependencies() {
    console.log('\n📦 检查依赖安装...');

    this.test('package.json 文件格式正确', () => {
      try {
        const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
        if (pkg.name && pkg.version && pkg.dependencies) {
          return { pass: true, message: '✅ package.json 格式正确' };
        } else {
          return { pass: false, message: '❌ package.json 格式错误' };
        }
      } catch (error) {
        return { pass: false, message: `❌ 无法解析 package.json: ${error.message}` };
      }
    });

    this.test('node_modules 目录存在', () => {
      if (fs.existsSync('node_modules')) {
        return { pass: true, message: '✅ node_modules 目录存在' };
      } else {
        return { pass: false, message: '❌ node_modules 目录不存在，请运行 npm install' };
      }
    });

    // 检查关键依赖
    const keyDeps = ['@11ty/eleventy', 'markdown-it', 'front-matter'];
    keyDeps.forEach(dep => {
      this.test(`关键依赖存在: ${dep}`, () => {
        if (fs.existsSync(`node_modules/${dep}`)) {
          return { pass: true, message: `✅ ${dep} 已安装` };
        } else {
          return { pass: false, message: `❌ ${dep} 未安装` };
        }
      });
    });
  }

  /**
   * 测试构建功能
   */
  async testBuild() {
    console.log('\n🔨 测试构建功能...');

    this.test('Eleventy 配置文件有效', () => {
      try {
        // 尝试加载配置文件
        delete require.cache[require.resolve('./.eleventy.js')];
        require('./.eleventy.js');
        return { pass: true, message: '✅ Eleventy 配置文件有效' };
      } catch (error) {
        return { pass: false, message: `❌ Eleventy 配置文件无效: ${error.message}` };
      }
    });

    this.test('构建脚本存在', () => {
      if (fs.existsSync('build/build.js')) {
        return { pass: true, message: '✅ 构建脚本存在' };
      } else {
        return { pass: false, message: '❌ 构建脚本不存在' };
      }
    });

    this.test('构建工具可执行', () => {
      try {
        const BlogBuilder = require('./build/build');
        if (typeof BlogBuilder === 'function') {
          return { pass: true, message: '✅ 构建工具可执行' };
        } else {
          return { pass: false, message: '❌ 构建工具格式错误' };
        }
      } catch (error) {
        return { pass: false, message: `❌ 构建工具无法执行: ${error.message}` };
      }
    });
  }

  /**
   * 测试解析器
   */
  testParser() {
    console.log('\n📝 测试解析器...');

    this.test('Markdown 解析器可加载', () => {
      try {
        const MarkdownParser = require('./build/parser');
        if (typeof MarkdownParser === 'function') {
          return { pass: true, message: '✅ Markdown 解析器可加载' };
        } else {
          return { pass: false, message: '❌ Markdown 解析器格式错误' };
        }
      } catch (error) {
        return { pass: false, message: `❌ Markdown 解析器加载失败: ${error.message}` };
      }
    });

    this.test('解析器功能正常', () => {
      try {
        const MarkdownParser = require('./build/parser');
        const parser = new MarkdownParser();

        const testContent = `---
title: "测试文章"
date: "2024-01-01"
---

# 测试内容

这是一篇测试文章。`;

        const result = parser.parseContent(testContent);

        if (result.title === '测试文章' && result.content.includes('<h1>')) {
          return { pass: true, message: '✅ 解析器功能正常' };
        } else {
          return { pass: false, message: '❌ 解析器功能异常' };
        }
      } catch (error) {
        return { pass: false, message: `❌ 解析器测试失败: ${error.message}` };
      }
    });
  }

  /**
   * 测试文章处理
   */
  async testPostProcessing() {
    console.log('\n📄 测试文章处理...');

    this.test('文章目录存在', () => {
      if (fs.existsSync('_posts')) {
        const files = fs.readdirSync('_posts').filter(f => f.endsWith('.md'));
        return {
          pass: true,
          message: `✅ _posts 目录存在，包含 ${files.length} 篇文章`
        };
      } else {
        return { pass: false, message: '❌ _posts 目录不存在' };
      }
    });

    // 如果有文章，测试文章格式
    if (fs.existsSync('_posts')) {
      const postFiles = fs.readdirSync('_posts').filter(f => f.endsWith('.md'));
      if (postFiles.length > 0) {
        this.test('文章格式正确', () => {
          try {
            const MarkdownParser = require('./build/parser');
            const parser = new MarkdownParser();

            let validPosts = 0;
            postFiles.forEach(file => {
              try {
                const post = parser.parseFile(`_posts/${file}`);
                if (post.title && post.date) {
                  validPosts++;
                }
              } catch (error) {
                // 忽略单个文章错误
              }
            });

            if (validPosts === postFiles.length) {
              return { pass: true, message: `✅ 所有 ${validPosts} 篇文章格式正确` };
            } else {
              return {
                pass: false,
                message: `❌ ${validPosts}/${postFiles.length} 篇文章格式正确`
              };
            }
          } catch (error) {
            return { pass: false, message: `❌ 文章格式检查失败: ${error.message}` };
          }
        });
      }
    }
  }

  /**
   * 测试搜索功能
   */
  testSearch() {
    console.log('\n🔍 测试搜索功能...');

    this.test('搜索脚本存在', () => {
      if (fs.existsSync('assets/js/search.js')) {
        return { pass: true, message: '✅ 搜索脚本存在' };
      } else {
        return { pass: false, message: '❌ 搜索脚本不存在' };
      }
    });

    this.test('搜索样式存在', () => {
      const mainCss = fs.existsSync('assets/css/main.css');
      if (mainCss) {
        const cssContent = fs.readFileSync('assets/css/main.css', 'utf8');
        if (cssContent.includes('.search-')) {
          return { pass: true, message: '✅ 搜索样式存在' };
        } else {
          return { pass: false, message: '❌ 搜索样式缺失' };
        }
      } else {
        return { pass: false, message: '❌ 主样式文件不存在' };
      }
    });
  }

  /**
   * 测试配置文件
   */
  testConfiguration() {
    console.log('\n⚙️ 测试配置文件...');

    this.test('GitHub Actions 配置存在', () => {
      if (fs.existsSync('.github/workflows/deploy.yml')) {
        return { pass: true, message: '✅ GitHub Actions 配置存在' };
      } else {
        return { pass: false, message: '❌ GitHub Actions 配置不存在' };
      }
    });

    this.test('Jest 测试配置存在', () => {
      if (fs.existsSync('jest.config.js')) {
        return { pass: true, message: '✅ Jest 测试配置存在' };
      } else {
        return { pass: false, message: '❌ Jest 测试配置不存在' };
      }
    });

    this.test('.gitignore 配置正确', () => {
      if (fs.existsSync('.gitignore')) {
        const gitignore = fs.readFileSync('.gitignore', 'utf8');
        const requiredIgnores = ['node_modules/', 'dist/', '.cache/'];
        const missing = requiredIgnores.filter(ig => !gitignore.includes(ig));

        if (missing.length === 0) {
          return { pass: true, message: '✅ .gitignore 配置正确' };
        } else {
          return {
            pass: false,
            message: `❌ .gitignore 缺少: ${missing.join(', ')}`
          };
        }
      } else {
        return { pass: false, message: '❌ .gitignore 文件不存在' };
      }
    });
  }

  /**
   * 执行单个测试
   */
  test(name, testFn) {
    this.totalTests++;
    process.stdout.write(`  ${name} `);

    try {
      const result = testFn();
      this.testResults.push({ name, ...result });

      if (result.pass) {
        this.passedTests++;
        console.log(result.message);
      } else {
        this.failedTests++;
        console.log(result.message);
      }
    } catch (error) {
      this.failedTests++;
      this.testResults.push({
        name,
        pass: false,
        message: `❌ 测试异常: ${error.message}`
      });
      console.log(`❌ 测试异常: ${error.message}`);
    }
  }

  /**
   * 打印测试结果
   */
  printResults() {
    console.log('\n📊 测试结果汇总');
    console.log('=' .repeat(50));
    console.log(`总计: ${this.totalTests} 个测试`);
    console.log(`通过: ${this.passedTests} ✅`);
    console.log(`失败: ${this.failedTests} ❌`);
    console.log(`成功率: ${((this.passedTests / this.totalTests) * 100).toFixed(1)}%`);

    if (this.failedTests > 0) {
      console.log('\n❌ 失败的测试:');
      this.testResults
        .filter(r => !r.pass)
        .forEach(r => {
          console.log(`  • ${r.name}: ${r.message}`);
        });
    }

    console.log('\n🎯 下一步建议:');

    if (this.failedTests === 0) {
      console.log('✅ 所有测试通过！系统已就绪。');
      console.log('  • 运行 npm start 启动开发服务器');
      console.log('  • 运行 npm run build 构建生产版本');
      console.log('  • 提交代码到 GitHub 自动部署');
    } else {
      console.log('⚠️ 部分测试失败，建议：');
      console.log('  • 检查失败的项目并修复');
      console.log('  • 运行 npm install 安装缺失依赖');
      console.log('  • 查看错误信息并排查问题');
    }

    console.log('\n🎉 博客系统测试完成！');
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  const tester = new SystemTester();
  tester.runAllTests().catch(console.error);
}

module.exports = SystemTester;