import type { MetadataRoute } from 'next';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export default function robots(): MetadataRoute.Robots {
  const aiAndSearchBots = [
    'GPTBot',
    'ChatGPT-User',
    'PerplexityBot',
    'ClaudeBot',
    'anthropic-ai',
    'Google-Extended',
    'Bingbot',
    '*',
  ];

  return {
    rules: aiAndSearchBots.map((userAgent) => ({
      userAgent,
      allow: ['/'],
      disallow: ['/api/', '/*/dashboard', '/*/login', '/*/register'],
    })),
    sitemap: `${APP_URL}/sitemap.xml`,
  };
}
