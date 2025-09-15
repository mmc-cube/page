/**
 * Jest测试环境设置
 */
const path = require('path');
const fs = require('fs');

// 设置测试环境变量
process.env.NODE_ENV = 'test';
process.env.TEST_MODE = 'true';

// 创建测试临时目录
const tempDir = path.join(__dirname, 'temp');
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

// 全局测试工具
global.testUtils = {
  /**
   * 创建测试文件
   */
  createTestFile: (filename, content) => {
    const filepath = path.join(tempDir, filename);
    fs.writeFileSync(filepath, content);
    return filepath;
  },

  /**
   * 清理测试文件
   */
  cleanupTestFiles: () => {
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  },

  /**
   * 创建模拟的front-matter内容
   */
  createMockPost: (overrides = {}) => {
    return {
      title: '测试文章',
      date: '2024-01-01',
      excerpt: '这是一个测试文章',
      tags: ['test', 'jest'],
      author: 'Test Author',
      content: '# 测试内容\n\n这是一篇测试文章的内容。',
      ...overrides
    };
  }
};

// 测试完成后清理
afterAll(() => {
  global.testUtils.cleanupTestFiles();
});