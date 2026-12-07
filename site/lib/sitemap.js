import DEFAULT_CONFIG from '../config/default_config.js';

const generateSitemapItem = (item, pathname = `/blog/${item.id}`) => `
  <url>
    <loc>${DEFAULT_CONFIG.baseUrl}${pathname}</loc>
    <lastmod>${new Date(item.date).toISOString().slice(0,10)}</lastmod>
    <changefreq>never</changefreq>
  </url>
`;

const generateSitemap = (posts, projects = []) => `
  <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    <url>
      <loc>${DEFAULT_CONFIG.baseUrl}/</loc>
      <changefreq>weekly</changefreq>
    </url>
    <url>
      <loc>${DEFAULT_CONFIG.baseUrl}/about</loc>
      <changefreq>monthly</changefreq>
    </url>
    <url>
      <loc>${DEFAULT_CONFIG.baseUrl}/books</loc>
      <changefreq>monthly</changefreq>
    </url>
    <url>
      <loc>${DEFAULT_CONFIG.baseUrl}/blog</loc>
      <lastmod>${new Date(posts[0].date).toISOString().slice(0,10)}</lastmod>
      <changefreq>weekly</changefreq>
    </url>
    ${posts.map((item) => generateSitemapItem(item)).join('')}
    ${projects.map((item) => generateSitemapItem(item, item.href ?? `/tools/${item.id}`)).join('')}
  </urlset>
`;

export default generateSitemap;
