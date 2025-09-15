module.exports = function(eleventyConfig) {
  // 静态资源复制
  eleventyConfig.addPassthroughCopy('assets');
  eleventyConfig.addPassthroughCopy('favicon.ico');
  eleventyConfig.addPassthroughCopy('robots.txt');

  return {
    dir: {
      input: '.',
      output: 'dist',
      includes: '_includes',
      layouts: '_layouts'
    }
  };
};