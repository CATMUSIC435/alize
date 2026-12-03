import type { MetadataRoute } from 'next';
import { getBaseUrl } from '@/utils/Helpers';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getBaseUrl().replace(/\/+$/u, '');

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/dashboard', '/api/'],
      },
      {
        userAgent: [
          'GPTBot',
          'OAI-SearchBot',
          'ChatGPT-User',
          'ClaudeBot',
          'Claude-SearchBot',
          'Claude-User',
          'Anthropic-ai',
          'PerplexityBot',
          'Google-Extended',
          'Applebot-Extended',
          'DuckAssistBot',
          'Meta-ExternalAgent',
          'Bytespider',
          'cohere-ai',
          'CCBot',
        ],
        allow: [
          '/',
          '/llms.txt',
          '/llms-full.txt',
          '/news/',
          '/apartments/',
          '/contact/',
          '/gallery/',
          '/floorplans/',
          '/legal/',
          '/sales-kit/',
          '/faq/',
          '/privacy/',
          '/terms/',
          '/regulations/',
        ],
        disallow: ['/dashboard', '/api/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
