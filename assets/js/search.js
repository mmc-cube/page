/**
 * 搜索功能JavaScript文件
 * 提供全文搜索和搜索建议功能
 */

'use strict';

class BlogSearch {
  constructor(options = {}) {
    this.options = {
      searchIndexUrl: '/assets/js/search-index.json',
      searchInputSelector: '#searchInput',
      searchResultsSelector: '#searchResults',
      searchOverlaySelector: '#searchOverlay',
      minSearchLength: 2,
      maxResults: 10,
      highlightTerms: true,
      ...options
    };

    this.searchIndex = null;
    this.searchResults = [];
    this.currentQuery = '';
    this.isSearching = false;

    this.init();
  }

  /**
   * 初始化搜索功能
   */
  async init() {
    try {
      await this.loadSearchIndex();
      this.setupEventListeners();
      this.setupKeyboardShortcuts();
      console.log('🔍 搜索功能初始化完成');
    } catch (error) {
      console.warn('搜索功能初始化失败:', error);
      this.showFallbackSearch();
    }
  }

  /**
   * 加载搜索索引
   */
  async loadSearchIndex() {
    try {
      const response = await fetch(this.options.searchIndexUrl);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      this.searchIndex = await response.json();
      console.log(`📚 搜索索引加载完成，共 ${this.searchIndex.length} 篇文章`);
    } catch (error) {
      console.error('搜索索引加载失败:', error);
      throw error;
    }
  }

  /**
   * 设置事件监听器
   */
  setupEventListeners() {
    const searchInput = document.querySelector(this.options.searchInputSelector);
    const searchOverlay = document.querySelector(this.options.searchOverlaySelector);

    if (searchInput) {
      // 输入事件 - 实时搜索
      searchInput.addEventListener('input', this.debounce((e) => {
        this.handleSearch(e.target.value);
      }, 300));

      // 焦点事件
      searchInput.addEventListener('focus', () => {
        if (searchInput.value.trim()) {
          this.handleSearch(searchInput.value);
        }
      });

      // 键盘导航
      searchInput.addEventListener('keydown', (e) => {
        this.handleKeyNavigation(e);
      });
    }

    // 点击遮罩层关闭搜索
    if (searchOverlay) {
      searchOverlay.addEventListener('click', (e) => {
        if (e.target === searchOverlay) {
          this.closeSearch();
        }
      });
    }
  }

  /**
   * 设置键盘快捷键
   */
  setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      // Ctrl/Cmd + K 打开搜索
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        this.openSearch();
      }

      // ESC 关闭搜索
      if (e.key === 'Escape' && this.isSearchOpen()) {
        this.closeSearch();
      }
    });
  }

  /**
   * 处理搜索
   */
  handleSearch(query) {
    this.currentQuery = query.trim();

    if (this.currentQuery.length < this.options.minSearchLength) {
      this.clearResults();
      return;
    }

    this.performSearch(this.currentQuery);
  }

  /**
   * 执行搜索
   */
  performSearch(query) {
    if (!this.searchIndex || this.isSearching) return;

    this.isSearching = true;
    this.showLoading();

    // 使用 requestAnimationFrame 优化性能
    requestAnimationFrame(() => {
      try {
        const results = this.search(query);
        this.displayResults(results);
      } catch (error) {
        console.error('搜索执行失败:', error);
        this.showError('搜索出现错误，请稍后重试');
      } finally {
        this.isSearching = false;
      }
    });
  }

  /**
   * 搜索算法实现
   */
  search(query) {
    const searchTerms = query.toLowerCase().split(/\s+/).filter(term => term.length > 0);

    if (searchTerms.length === 0) return [];

    const results = this.searchIndex
      .map(post => {
        let score = 0;
        let matchDetails = {
          titleMatches: [],
          contentMatches: [],
          tagMatches: []
        };

        // 标题匹配 (权重最高)
        searchTerms.forEach(term => {
          const titleLower = post.title.toLowerCase();
          const titleIndex = titleLower.indexOf(term);
          if (titleIndex !== -1) {
            score += 10; // 标题匹配权重
            matchDetails.titleMatches.push({
              term,
              index: titleIndex,
              length: term.length
            });
          }
        });

        // 标签匹配 (权重中等)
        if (post.tags && Array.isArray(post.tags)) {
          searchTerms.forEach(term => {
            post.tags.forEach(tag => {
              if (tag.toLowerCase().includes(term)) {
                score += 5; // 标签匹配权重
                matchDetails.tagMatches.push({
                  term,
                  tag
                });
              }
            });
          });
        }

        // 内容匹配 (权重较低)
        const contentLower = post.content.toLowerCase();
        searchTerms.forEach(term => {
          const contentIndex = contentLower.indexOf(term);
          if (contentIndex !== -1) {
            score += 1; // 内容匹配权重
            matchDetails.contentMatches.push({
              term,
              index: contentIndex,
              length: term.length
            });
          }
        });

        // 分类匹配
        if (post.category && post.category.toLowerCase().includes(query.toLowerCase())) {
          score += 3;
        }

        return {
          ...post,
          score,
          matchDetails
        };
      })
      .filter(post => post.score > 0)
      .sort((a, b) => {
        // 按分数降序排列
        if (b.score !== a.score) {
          return b.score - a.score;
        }
        // 分数相同时，按日期降序排列
        return new Date(b.date) - new Date(a.date);
      })
      .slice(0, this.options.maxResults);

    return results;
  }

  /**
   * 显示搜索结果
   */
  displayResults(results) {
    const resultsContainer = document.querySelector(this.options.searchResultsSelector);

    if (results.length === 0) {
      this.showNoResults();
      return;
    }

    const resultsHTML = results.map((post, index) => {
      return this.createResultHTML(post, index);
    }).join('');

    resultsContainer.innerHTML = resultsHTML;
    this.addResultEventListeners();
  }

  /**
   * 创建单个搜索结果的HTML
   */
  createResultHTML(post, index) {
    const highlightedTitle = this.highlightText(post.title, this.currentQuery);
    const highlightedExcerpt = this.highlightText(post.excerpt, this.currentQuery);

    return `
      <div class="search-result-item" data-index="${index}" tabindex="0">
        <div class="search-result-title">
          ${highlightedTitle}
          ${post.featured ? '<span class="search-result-featured">精选</span>' : ''}
        </div>
        <div class="search-result-excerpt">
          ${highlightedExcerpt}
        </div>
        <div class="search-result-meta">
          <span class="search-result-date">${this.formatDate(post.date)}</span>
          ${post.tags && post.tags.length > 0 ? `
            <span class="search-result-tags">
              ${post.tags.slice(0, 3).map(tag =>
                `<span class="search-result-tag">${tag}</span>`
              ).join('')}
            </span>
          ` : ''}
          ${post.readingTime ? `
            <span class="search-result-reading-time">${post.readingTime} 分钟阅读</span>
          ` : ''}
        </div>
        ${post.score ? `
          <div class="search-result-score" style="display: none;">${post.score}</div>
        ` : ''}
      </div>
    `;
  }

  /**
   * 高亮文本
   */
  highlightText(text, query) {
    if (!query || !this.options.highlightTerms) return text;

    const searchTerms = query.toLowerCase().split(/\s+/).filter(term => term.length > 0);
    let highlightedText = text;

    searchTerms.forEach(term => {
      const regex = new RegExp(`(${this.escapeRegExp(term)})`, 'gi');
      highlightedText = highlightedText.replace(regex, '<mark>$1</mark>');
    });

    return highlightedText;
  }

  /**
   * 转义正则表达式特殊字符
   */
  escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  /**
   * 格式化日期
   */
  formatDate(dateString) {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffTime = Math.abs(now - date);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 0) {
        return '今天';
      } else if (diffDays === 1) {
        return '昨天';
      } else if (diffDays < 7) {
        return `${diffDays} 天前`;
      } else if (diffDays < 30) {
        return `${Math.ceil(diffDays / 7)} 周前`;
      } else if (diffDays < 365) {
        return `${Math.ceil(diffDays / 30)} 个月前`;
      } else {
        return date.toLocaleDateString('zh-CN');
      }
    } catch (error) {
      return dateString;
    }
  }

  /**
   * 添加搜索结果事件监听器
   */
  addResultEventListeners() {
    const resultItems = document.querySelectorAll('.search-result-item');

    resultItems.forEach((item, index) => {
      // 鼠标点击
      item.addEventListener('click', () => {
        const post = this.searchResults[index];
        if (post) {
          this.navigateToPost(post);
        }
      });

      // 键盘导航
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const post = this.searchResults[index];
          if (post) {
            this.navigateToPost(post);
          }
        }
      });
    });
  }

  /**
   * 导航到文章
   */
  navigateToPost(post) {
    // 记录搜索点击事件（用于分析）
    this.trackSearchClick(post);

    // 关闭搜索
    this.closeSearch();

    // 导航到文章
    window.location.href = post.url;
  }

  /**
   * 跟踪搜索点击事件
   */
  trackSearchClick(post) {
    if (typeof gtag !== 'undefined') {
      gtag('event', 'search_click', {
        event_category: 'search',
        event_label: post.title,
        value: post.score
      });
    }
  }

  /**
   * 处理键盘导航
   */
  handleKeyNavigation(e) {
    const resultItems = document.querySelectorAll('.search-result-item');
    const currentIndex = Array.from(resultItems).findIndex(item =>
      item === document.activeElement
    );

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        this.focusNextResult(currentIndex);
        break;
      case 'ArrowUp':
        e.preventDefault();
        this.focusPreviousResult(currentIndex);
        break;
      case 'Enter':
        if (currentIndex >= 0) {
          e.preventDefault();
          resultItems[currentIndex].click();
        }
        break;
    }
  }

  /**
   * 聚焦下一个结果
   */
  focusNextResult(currentIndex) {
    const resultItems = document.querySelectorAll('.search-result-item');
    const nextIndex = currentIndex < resultItems.length - 1 ? currentIndex + 1 : 0;
    resultItems[nextIndex].focus();
  }

  /**
   * 聚焦上一个结果
   */
  focusPreviousResult(currentIndex) {
    const resultItems = document.querySelectorAll('.search-result-item');
    const prevIndex = currentIndex > 0 ? currentIndex - 1 : resultItems.length - 1;
    resultItems[prevIndex].focus();
  }

  /**
   * 显示加载状态
   */
  showLoading() {
    const resultsContainer = document.querySelector(this.options.searchResultsSelector);
    resultsContainer.innerHTML = `
      <div class="search-loading">
        <div class="search-loading-spinner"></div>
        <span>搜索中...</span>
      </div>
    `;
  }

  /**
   * 显示无结果状态
   */
  showNoResults() {
    const resultsContainer = document.querySelector(this.options.searchResultsSelector);
    const suggestions = this.getSearchSuggestions();

    resultsContainer.innerHTML = `
      <div class="search-no-results">
        <div class="search-no-results-icon">🔍</div>
        <div class="search-no-results-text">
          未找到包含 "${this.currentQuery}" 的文章
        </div>
        ${suggestions.length > 0 ? `
          <div class="search-suggestions">
            <div class="search-suggestions-title">搜索建议：</div>
            <div class="search-suggestions-list">
              ${suggestions.map(suggestion =>
                `<button class="search-suggestion" onclick="blogSearch.handleSearch('${suggestion}')">${suggestion}</button>`
              ).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  /**
   * 获取搜索建议
   */
  getSearchSuggestions() {
    if (!this.searchIndex) return [];

    // 从标题和标签中提取关键词
    const keywords = new Set();

    this.searchIndex.forEach(post => {
      // 从标题提取关键词
      const titleWords = post.title.toLowerCase().split(/\s+/);
      titleWords.forEach(word => {
        if (word.length > 1 && !this.isStopWord(word)) {
          keywords.add(word);
        }
      });

      // 从标签提取
      if (post.tags) {
        post.tags.forEach(tag => {
          keywords.add(tag.toLowerCase());
        });
      }
    });

    return Array.from(keywords).slice(0, 5);
  }

  /**
   * 检查是否为停用词
   */
  isStopWord(word) {
    const stopWords = ['的', '了', '在', '是', '我', '有', '和', '就', '不', '人', '都', '一', '个', '上', '也', '很', '到', '说', '要', '去', '你', '会', '着', '没有', '看', '好', '自己', '这'];
    return stopWords.includes(word);
  }

  /**
   * 显示错误状态
   */
  showError(message) {
    const resultsContainer = document.querySelector(this.options.searchResultsSelector);
    resultsContainer.innerHTML = `
      <div class="search-error">
        <div class="search-error-icon">⚠️</div>
        <div class="search-error-text">${message}</div>
      </div>
    `;
  }

  /**
   * 清空结果
   */
  clearResults() {
    const resultsContainer = document.querySelector(this.options.searchResultsSelector);
    resultsContainer.innerHTML = '';
  }

  /**
   * 打开搜索
   */
  openSearch() {
    const searchOverlay = document.querySelector(this.options.searchOverlaySelector);
    const searchInput = document.querySelector(this.options.searchInputSelector);

    if (searchOverlay) {
      searchOverlay.classList.add('active');
      searchInput.focus();
    }
  }

  /**
   * 关闭搜索
   */
  closeSearch() {
    const searchOverlay = document.querySelector(this.options.searchOverlaySelector);
    const searchInput = document.querySelector(this.options.searchInputSelector);

    if (searchOverlay) {
      searchOverlay.classList.remove('active');
      searchInput.value = '';
      this.clearResults();
    }
  }

  /**
   * 检查搜索是否打开
   */
  isSearchOpen() {
    const searchOverlay = document.querySelector(this.options.searchOverlaySelector);
    return searchOverlay && searchOverlay.classList.contains('active');
  }

  /**
   * 显示备用搜索（当搜索索引加载失败时）
   */
  showFallbackSearch() {
    console.log('搜索功能将使用备用方案');
    // 可以在这里添加基于Google搜索的备用方案
  }

  /**
   * 防抖函数
   */
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  /**
   * 节流函数
   */
  throttle(func, limit) {
    let inThrottle;
    return function() {
      const args = arguments;
      const context = this;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }
}

// 当DOM加载完成后初始化搜索
document.addEventListener('DOMContentLoaded', function() {
  // 初始化搜索功能
  window.blogSearch = new BlogSearch({
    searchIndexUrl: '/assets/js/search-index.json',
    highlightTerms: true,
    maxResults: 10
  });

  // 全局搜索函数
  window.handleSearch = function(query) {
    if (window.blogSearch) {
      window.blogSearch.handleSearch(query);
    }
  };

  window.toggleSearch = function() {
    if (window.blogSearch) {
      const isOpen = window.blogSearch.isSearchOpen();
      if (isOpen) {
        window.blogSearch.closeSearch();
      } else {
        window.blogSearch.openSearch();
      }
    }
  };
});

// 导出搜索类
window.BlogSearch = BlogSearch;