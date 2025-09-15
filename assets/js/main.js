/**
 * 博客系统主JavaScript文件
 * 提供交互功能和用户体验增强
 */

'use strict';

// ===== 全局状态管理 =====
const BlogState = {
  theme: localStorage.getItem('theme') || 'light',
  searchOpen: false,
  mobileMenuOpen: false,
  scrollTop: 0,
  posts: [],
  searchIndex: null
};

// ===== 初始化函数 =====
document.addEventListener('DOMContentLoaded', function() {
  initializeTheme();
  initializeScrollEffects();
  initializeCopyCode();
  initializeImageLazyLoading();
  initializeSmoothScroll();
  initializeAccessibility();
  initializePerformanceOptimization();
});

// ===== 主题切换 =====
function initializeTheme() {
  applyTheme(BlogState.theme);

  // 监听系统主题变化
  if (window.matchMedia) {
    const colorSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)');
    colorSchemeQuery.addEventListener('change', (e) => {
      if (!localStorage.getItem('theme')) {
        applyTheme(e.matches ? 'dark' : 'light');
      }
    });
  }
}

function toggleTheme() {
  BlogState.theme = BlogState.theme === 'light' ? 'dark' : 'light';
  applyTheme(BlogState.theme);
  localStorage.setItem('theme', BlogState.theme);

  // 添加切换动画
  document.body.style.transition = 'background-color 0.3s ease, color 0.3s ease';
  setTimeout(() => {
    document.body.style.transition = '';
  }, 300);
}

function applyTheme(theme) {
  if (theme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.body.classList.add('theme-dark');
    document.body.classList.remove('theme-light');
  } else {
    document.documentElement.removeAttribute('data-theme');
    document.body.classList.add('theme-light');
    document.body.classList.remove('theme-dark');
  }

  BlogState.theme = theme;
  updateThemeIcon(theme);
}

function updateThemeIcon(theme) {
  const sunIcon = document.querySelector('.theme-toggle .sun');
  const moonIcon = document.querySelector('.theme-toggle .moon');

  if (theme === 'dark') {
    sunIcon.style.display = 'none';
    moonIcon.style.display = 'block';
  } else {
    sunIcon.style.display = 'block';
    moonIcon.style.display = 'none';
  }
}

// ===== 搜索功能 =====
let searchTimeout;

function toggleSearch() {
  const searchOverlay = document.getElementById('searchOverlay');
  const searchInput = document.getElementById('searchInput');

  BlogState.searchOpen = !BlogState.searchOpen;

  if (BlogState.searchOpen) {
    searchOverlay.classList.add('active');
    searchInput.focus();
    loadSearchIndex();
  } else {
    searchOverlay.classList.remove('active');
    searchInput.value = '';
    clearSearchResults();
  }
}

function handleSearch(event) {
  const query = event.target.value.trim();

  // 防抖处理
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    if (query.length > 0) {
      performSearch(query);
    } else {
      clearSearchResults();
    }
  }, 300);
}

async function loadSearchIndex() {
  if (BlogState.searchIndex) return;

  try {
    const response = await fetch('/assets/js/search-index.json');
    if (response.ok) {
      BlogState.searchIndex = await response.json();
    }
  } catch (error) {
    console.warn('Failed to load search index:', error);
  }
}

function performSearch(query) {
  if (!BlogState.searchIndex) {
    displaySearchResults([], true);
    return;
  }

  const results = BlogState.searchIndex.filter(post => {
    const searchText = `${post.title} ${post.content} ${post.tags.join(' ')}`.toLowerCase();
    return searchText.includes(query.toLowerCase());
  }).slice(0, 10); // 限制结果数量

  displaySearchResults(results);
}

function displaySearchResults(results, loading = false) {
  const resultsContainer = document.getElementById('searchResults');

  if (loading) {
    resultsContainer.innerHTML = '<div class="search-loading">搜索中...</div>';
    return;
  }

  if (results.length === 0) {
    resultsContainer.innerHTML = '<div class="search-no-results">未找到相关文章</div>';
    return;
  }

  const resultsHTML = results.map(post => `
    <div class="search-result-item" onclick="navigateToPost('${post.url}')">
      <div class="search-result-title">${highlightSearchTerm(post.title, document.getElementById('searchInput').value)}</div>
      <div class="search-result-excerpt">${highlightSearchTerm(post.excerpt, document.getElementById('searchInput').value)}</div>
      <div class="search-result-meta">
        <span>${formatDate(post.date)}</span>
        ${post.tags.length > 0 ? `<span>标签: ${post.tags.join(', ')}</span>` : ''}
      </div>
    </div>
  `).join('');

  resultsContainer.innerHTML = resultsHTML;
}

function clearSearchResults() {
  const resultsContainer = document.getElementById('searchResults');
  resultsContainer.innerHTML = '';
}

function highlightSearchTerm(text, term) {
  if (!term) return text;
  const regex = new RegExp(`(${term})`, 'gi');
  return text.replace(regex, '<mark>$1</mark>');
}

function navigateToPost(url) {
  window.location.href = url;
}

// ===== 移动端菜单 =====
function toggleMobileMenu() {
  const navMenu = document.querySelector('.nav-menu');
  BlogState.mobileMenuOpen = !BlogState.mobileMenuOpen;

  if (BlogState.mobileMenuOpen) {
    navMenu.classList.add('active');
    document.body.style.overflow = 'hidden';
  } else {
    navMenu.classList.remove('active');
    document.body.style.overflow = '';
  }
}

// ===== 滚动效果 =====
function initializeScrollEffects() {
  let ticking = false;

  function updateScrollEffects() {
    BlogState.scrollTop = window.pageYOffset;

    // 更新返回顶部按钮
    updateBackToTopButton();

    // 更新头部样式
    updateHeaderStyle();

    ticking = false;
  }

  function requestTick() {
    if (!ticking) {
      window.requestAnimationFrame(updateScrollEffects);
      ticking = true;
    }
  }

  window.addEventListener('scroll', requestTick, { passive: true });
}

function updateBackToTopButton() {
  const backToTopButton = document.getElementById('backToTop');
  const scrollThreshold = 300;

  if (BlogState.scrollTop > scrollThreshold) {
    backToTopButton.classList.add('visible');
  } else {
    backToTopButton.classList.remove('visible');
  }
}

function updateHeaderStyle() {
  const header = document.querySelector('.site-header');
  const scrollThreshold = 50;

  if (BlogState.scrollTop > scrollThreshold) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
}

function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
}

// ===== 代码复制功能 =====
function initializeCopyCode() {
  // 添加复制代码的全局函数
  window.copyCode = function(blockId) {
    const codeBlock = document.getElementById(blockId);
    if (codeBlock) {
      const text = codeBlock.textContent;
      copyToClipboard(text, '代码已复制到剪贴板');
    }
  };
}

function copyToClipboard(text, successMessage = '已复制到剪贴板') {
  if (navigator.clipboard && window.isSecureContext) {
    // 现代浏览器
    navigator.clipboard.writeText(text).then(() => {
      showNotification(successMessage, 'success');
    }).catch(err => {
      fallbackCopyTextToClipboard(text, successMessage);
    });
  } else {
    // 旧浏览器fallback
    fallbackCopyTextToClipboard(text, successMessage);
  }
}

function fallbackCopyTextToClipboard(text, successMessage) {
  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.style.position = 'fixed';
  textArea.style.left = '-999999px';
  textArea.style.top = '-999999px';
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();

  try {
    document.execCommand('copy');
    showNotification(successMessage, 'success');
  } catch (err) {
    showNotification('复制失败，请手动复制', 'error');
  }

  document.body.removeChild(textArea);
}

// ===== 图片懒加载 =====
function initializeImageLazyLoading() {
  const images = document.querySelectorAll('img[data-src]');

  if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src;
          img.classList.add('loaded');
          observer.unobserve(img);
        }
      });
    });

    images.forEach(img => imageObserver.observe(img));
  } else {
    // Fallback for browsers without IntersectionObserver
    images.forEach(img => {
      img.src = img.dataset.src;
      img.classList.add('loaded');
    });
  }
}

// ===== 平滑滚动 =====
function initializeSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        targetElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
}

// ===== 通知系统 =====
function showNotification(message, type = 'info', duration = 3000) {
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.textContent = message;

  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: var(--${type === 'success' ? 'success' : type === 'error' ? 'error' : 'primary'}-color);
    color: white;
    padding: 12px 24px;
    border-radius: 6px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    z-index: 10000;
    opacity: 0;
    transform: translateY(-20px);
    transition: all 0.3s ease;
    max-width: 300px;
  `;

  document.body.appendChild(notification);

  // 触发动画
  setTimeout(() => {
    notification.style.opacity = '1';
    notification.style.transform = 'translateY(0)';
  }, 10);

  // 自动移除
  setTimeout(() => {
    notification.style.opacity = '0';
    notification.style.transform = 'translateY(-20px)';
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  }, duration);
}

// ===== 可访问性增强 =====
function initializeAccessibility() {
  // 键盘导航支持
  document.addEventListener('keydown', function(e) {
    // ESC键关闭弹窗
    if (e.key === 'Escape') {
      if (BlogState.searchOpen) {
        toggleSearch();
      }
      if (BlogState.mobileMenuOpen) {
        toggleMobileMenu();
      }
    }

    // 搜索快捷键
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      toggleSearch();
    }
  });

  // 跳过链接聚焦
  const skipLink = document.querySelector('.skip-link');
  if (skipLink) {
    skipLink.addEventListener('focus', function() {
      this.style.top = '0';
    });
    skipLink.addEventListener('blur', function() {
      this.style.top = '-40px';
    });
  }
}

// ===== 性能优化 =====
function initializePerformanceOptimization() {
  // 预加载关键资源
  preloadCriticalResources();

  // 延迟加载非关键JavaScript
  deferNonCriticalScripts();

  // 监控页面性能
  monitorPagePerformance();
}

function preloadCriticalResources() {
  const criticalResources = [
    '/assets/css/main.css',
    '/assets/js/main.js'
  ];

  criticalResources.forEach(url => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = url.endsWith('.css') ? 'style' : 'script';
    link.href = url;
    document.head.appendChild(link);
  });
}

function deferNonCriticalScripts() {
  const scripts = document.querySelectorAll('script[data-defer]');
  scripts.forEach(script => {
    script.setAttribute('defer', '');
  });
}

function monitorPagePerformance() {
  if ('performance' in window) {
    window.addEventListener('load', function() {
      setTimeout(() => {
        const perfData = performance.getEntriesByType('navigation')[0];
        const loadTime = perfData.loadEventEnd - perfData.loadEventStart;

        // 如果加载时间过长，记录警告
        if (loadTime > 3000) {
          console.warn(`页面加载时间较长: ${loadTime}ms`);
        }
      }, 0);
    });
  }
}

// ===== 分享功能 =====
function shareOnTwitter(title, url) {
  const text = encodeURIComponent(`推荐阅读：${title} ${url}`);
  window.open(`https://twitter.com/intent/tweet?text=${text}`, '_blank', 'width=550,height=420');
}

function shareOnLinkedIn(title, url, description) {
  const shareUrl = encodeURIComponent(url);
  const shareTitle = encodeURIComponent(title);
  const shareSummary = encodeURIComponent(description || '');

  window.open(
    `https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}&title=${shareTitle}&summary=${shareSummary}`,
    '_blank',
    'width=550,height=420'
  );
}

function copyPostUrl(url) {
  copyToClipboard(url, '文章链接已复制');
}

// ===== 工具函数 =====
function formatDate(dateString) {
  const date = new Date(dateString);
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  return date.toLocaleDateString('zh-CN', options);
}

function debounce(func, wait) {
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

function throttle(func, limit) {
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

// ===== 错误处理 =====
window.addEventListener('error', function(e) {
  console.error('JavaScript Error:', e.message);
  // 可以在这里添加错误上报逻辑
});

window.addEventListener('unhandledrejection', function(e) {
  console.error('Unhandled Promise Rejection:', e.reason);
  // 可以在这里添加错误上报逻辑
});

// ===== 导出全局函数 =====
window.BlogState = BlogState;
window.toggleTheme = toggleTheme;
window.toggleSearch = toggleSearch;
window.handleSearch = handleSearch;
window.toggleMobileMenu = toggleMobileMenu;
window.scrollToTop = scrollToTop;
window.shareOnTwitter = shareOnTwitter;
window.shareOnLinkedIn = shareOnLinkedIn;
window.copyPostUrl = copyPostUrl;
window.showNotification = showNotification;