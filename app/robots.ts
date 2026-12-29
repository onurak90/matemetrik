import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // Search result URLs are endless and each one is rendered from scratch
        disallow: ['/admin/', '/api/', '/yonetim', '/filtre/', '/*?q=', '/*&q='],
      },
      {
        // Block aggressive AI scrapers and crawlers that burn through edge requests
        userAgent: [
          'Bytespider',
          'PetalBot',
          'MJ12bot',
          'DotBot',
          'AhrefsBot',
          'SemrushBot',
          'CCBot',
          'ClaudeBot',
          'GPTBot',
          'Amazonbot',
        ],
        disallow: '/',
      },
    ],
    sitemap: [
      'https://www.matemetrik.com/sitemap.xml',
      'https://www.matemetrik.com/sitemap-gr.xml',
    ],
    host: 'https://www.matemetrik.com',
  };
}
