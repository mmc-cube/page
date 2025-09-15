/**
 * Jest测试配置
 */
module.exports = {
  // 测试环境
  testEnvironment: 'node',

  // 测试匹配模式
  testMatch: [
    '**/tests/**/*.test.js',
    '**/tests/**/*.spec.js'
  ],

  // 测试覆盖配置
  collectCoverage: true,
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],

  // 覆盖率阈值
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  },

  // 覆盖文件
  collectCoverageFrom: [
    'build/**/*.js',
    '!build/**/*.test.js',
    '!**/node_modules/**',
    '!**/coverage/**',
    '!**/dist/**'
  ],

  // 忽略的文件
  testPathIgnorePatterns: [
    '/node_modules/',
    '/dist/',
    '/coverage/'
  ],

  // 模块名映射
  moduleNameMapping: {
    '^@/(.*)$': '<rootDir>/$1'
  },

  // 安装前设置
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],

  // 测试超时时间
  testTimeout: 30000,

  // 并行测试
  maxWorkers: '50%',

  // 缓存配置
  cache: true,
  cacheDirectory: '.jest-cache',

  // 详细输出
  verbose: true
};