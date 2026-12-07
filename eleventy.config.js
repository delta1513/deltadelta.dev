module.exports = function (eleventyConfig) {
  // Used by markdown.njk to render a post's date.
  eleventyConfig.addFilter("dateFormat", function (date) {
    return new Date(date).toLocaleDateString('en-AU', { year: 'numeric', month: 'long' });
  });

  // Build a nested contents list from a post's rendered headings (used when
  // front matter sets `toc: true`). Relies on the ids added by heading_ids.
  eleventyConfig.addFilter("toc", function (html) {
    const re = /<h([1-6])[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g;
    const root = { level: 0, kids: [] };
    const stack = [root];
    for (const [, lvl, id, inner] of html.matchAll(re)) {
      const span = inner.match(/<span class="heading-text">([\s\S]*?)<\/span>/);
      const text = (span ? span[1] : inner).replace(/<[^>]+>/g, "").trim();
      const node = { level: +lvl, id, text, kids: [] };
      while (stack.length > 1 && stack[stack.length - 1].level >= node.level) stack.pop();
      stack[stack.length - 1].kids.push(node);
      stack.push(node);
    }
    const render = (kids) => kids.length
      ? `<ul>${kids.map((k) => `<li><a href="#${k.id}">${k.text}</a>${render(k.kids)}</li>`).join("")}</ul>`
      : "";
    return render(root.kids);
  });

  // Give every markdown heading an id (e.g. "Melting butter" -> #melting-butter)
  // so posts can link to their own sections.
  eleventyConfig.amendLibrary("md", (md) => {
    md.core.ruler.push("heading_ids", (state) => {
      const used = new Set();
      state.tokens.forEach((t, i) => {
        if (t.type !== "heading_open" || t.attrGet("id")) return;
        const text = state.tokens[i + 1].content;
        const base = text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section";
        let id = base, n = 2;
        while (used.has(id)) id = `${base}-${n++}`;
        used.add(id);
        t.attrSet("id", id);

        // Wrap the heading in a self-link ending in a pilcrow. Skipped when the
        // heading already holds a link, since links can't nest.
        const inline = state.tokens[i + 1];
        if (inline.children.some((c) => c.type === "link_open")) return;
        const html = (content) => Object.assign(new state.Token("html_inline", "", 0), { content });
        inline.children.unshift(html(`<a class="heading-anchor" href="#${id}"><span class="heading-text">`));
        inline.children.push(html(`</span><span class="pilcrow" aria-hidden="true">¶</span></a>`));
      });
    });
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
