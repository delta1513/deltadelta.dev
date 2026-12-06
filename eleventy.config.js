module.exports = function (eleventyConfig) {
  // Used by markdown.njk to render a post's date.
  eleventyConfig.addFilter("dateFormat", function (date) {
    return new Date(date).toLocaleDateString('en-AU', { year: 'numeric', month: 'long' });
  });

  // input is "." so repo docs would otherwise be built as pages.
  eleventyConfig.ignores.add("README.md");
  eleventyConfig.ignores.add("AGENTS.md");
  eleventyConfig.ignores.add("CLAUDE.md");
  eleventyConfig.ignores.add(".claude");
  // Archived posts: kept in git but not built or served.
  eleventyConfig.ignores.add("archive/**");

  // Static files. nginx used to serve the repo root directly, so these never
  // needed copying; Cloudflare only serves what lands in dist/.
  eleventyConfig.addPassthroughCopy("directory/icons");
  eleventyConfig.addPassthroughCopy("media");
  // Self-hosted Atkinson Hyperlegible (SIL OFL) used by markdown.njk.
  eleventyConfig.addPassthroughCopy("fonts");
  eleventyConfig.addPassthroughCopy("favicon.png");
  eleventyConfig.addPassthroughCopy("robots.txt");
  // IndexNow ownership key: served at /<key>.txt, content is the key itself.
  eleventyConfig.addPassthroughCopy("8f437d0722fee333fc946330e29ba8bd.txt");
  // Not served as an asset — Workers parses it and applies the rules.
  eleventyConfig.addPassthroughCopy("_redirects");
  eleventyConfig.addPassthroughCopy("_headers");

  return {
    dir: {
      input: ".",
      output: "dist",
      includes: "_includes"
    }
  };
};
