import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { APARTMENTS_DATA } from '../src/data/apartments';
import { FAQ_ITEMS } from '../src/data/faq';
import { FLOOR_LEVELS, UNIT_TYPOLOGIES } from '../src/data/floorplans';
import { GALLERY_ITEMS } from '../src/data/gallery';
import { LEGAL_DOCUMENTS } from '../src/data/legal';
import type { NewsContentBlock } from '../src/data/news';
import { NEWS_ARTICLES } from '../src/data/news';
import { SALES_KIT_ITEMS } from '../src/data/sales';

function loadEnvLocal(): Record<string, string> {
  const env: Record<string, string> = {};
  try {
    const raw = readFileSync(resolve(process.cwd(), '.env.local'), 'utf-8');
    for (const line of raw.split(/\r?\n/u)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) {
        continue;
      }
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) {
        continue;
      }
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed
        .slice(eqIdx + 1)
        .trim()
        .replaceAll(/^["']|["']$/gu, '');
      env[key] = val;
    }
  } catch {
    // Fallback to process.env if .env.local does not exist
  }
  return env;
}

const fileEnv = loadEnvLocal();

function getEnvValue(key: string): string {
  const processVal = process.env[key]?.trim();
  if (processVal) {
    return processVal;
  }
  return fileEnv[key]?.trim() ?? '';
}

const WP_URL = getEnvValue('WORDPRESS_API_URL').replace(/\/+$/u, '');
const WP_USER = getEnvValue('WORDPRESS_APP_USER');
const WP_PASS = getEnvValue('WORDPRESS_APP_PASSWORD');

if (!WP_URL || !WP_USER || !WP_PASS) {
  console.error(
    'Missing WORDPRESS_API_URL, WORDPRESS_APP_USER, or WORDPRESS_APP_PASSWORD in .env.local',
  );
  process.exit(1);
}

const AUTH_HEADER = `Basic ${Buffer.from(`${WP_USER}:${WP_PASS}`, 'utf-8').toString('base64')}`;

async function wpRequest(path: string, init: RequestInit = {}): Promise<unknown> {
  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json');
  headers.set('Authorization', AUTH_HEADER);

  const res = await fetch(`${WP_URL}${path}`, {
    ...init,
    headers,
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(
      `WP API ${init.method ?? 'GET'} ${path} failed (${res.status}): ${errText.slice(0, 300)}`,
    );
  }

  const data: unknown = await res.json();
  return data;
}

function extractNumericId(value: unknown): number | null {
  if (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    typeof value.id === 'number'
  ) {
    return value.id;
  }
  return null;
}

function blocksToHtml(blocks: NewsContentBlock[]): string {
  return blocks
    .map((block) => {
      switch (block.type) {
        case 'heading': {
          return `<h${block.level}>${block.text}</h${block.level}>`;
        }
        case 'paragraph': {
          return `<p>${block.text}</p>`;
        }
        case 'pullQuote': {
          return `<blockquote><p>${block.quote}</p>${block.author ? `<cite>${block.author}</cite>` : ''}</blockquote>`;
        }
        case 'image': {
          return `<figure><img src="${block.src}" alt="${block.alt ?? ''}" />${block.caption ? `<figcaption>${block.caption}</figcaption>` : ''}</figure>`;
        }
        case 'takeaway': {
          return `<h3>${block.title}</h3><ul>${block.items.map((item) => `<li>${item}</li>`).join('')}</ul>`;
        }
        default: {
          return '';
        }
      }
    })
    .join('\n');
}

async function upsertPost(
  restBase: string,
  slug: string,
  payload: Record<string, unknown>,
): Promise<void> {
  const existing = await wpRequest(
    `/wp-json/wp/v2/${restBase}?slug=${encodeURIComponent(slug)}&status=any`,
  );
  const existingId = Array.isArray(existing) ? extractNumericId(existing[0]) : null;

  if (existingId !== null) {
    await wpRequest(`/wp-json/wp/v2/${restBase}/${existingId}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    console.log(`Updated ${restBase}/${slug} (ID ${existingId})`);
    return;
  }

  const created = await wpRequest(`/wp-json/wp/v2/${restBase}`, {
    method: 'POST',
    body: JSON.stringify({ ...payload, slug }),
  });
  const createdId = extractNumericId(created);
  console.log(`Created ${restBase}/${slug} (ID ${createdId ?? 'unknown'})`);
}

async function main() {
  console.log(`Seeding Alizé Residence data into ${WP_URL}...`);

  // 1. News Articles -> WP core posts
  for (const article of NEWS_ARTICLES) {
    await upsertPost('posts', article.slug, {
      status: 'publish',
      title: article.title,
      excerpt: article.excerpt,
      content: blocksToHtml(article.content),
      date: article.isoDate,
      meta: {
        alize_meta: JSON.stringify({
          category: article.category,
          categoryLabel: article.categoryLabel,
          date: article.date,
          readTime: article.readTime,
          featured: article.featured,
          coverImage: article.coverImage,
          author: article.author,
          tags: article.tags,
          contentBlocks: article.content,
          translations: article.translations,
        }),
      },
    });
  }

  // 2. Apartments
  for (const [idx, apt] of APARTMENTS_DATA.entries()) {
    await upsertPost('apartment', apt.id, {
      status: 'publish',
      title: `Căn hộ No. ${apt.number} — ${apt.bedrooms}PN (${apt.area}m²)`,
      excerpt: apt.description ?? '',
      content: `<p>${apt.description ?? ''}</p>`,
      menu_order: idx + 1,
      meta: { alize_meta: JSON.stringify(apt) },
    });
  }

  // 3. FAQ
  for (const [idx, faq] of FAQ_ITEMS.entries()) {
    await upsertPost('faq_item', faq.id, {
      status: 'publish',
      title: faq.question,
      content: `<p>${faq.answer}</p>`,
      menu_order: idx + 1,
      meta: { alize_meta: JSON.stringify(faq) },
    });
  }

  // 4. Legal Documents
  for (const [idx, doc] of LEGAL_DOCUMENTS.entries()) {
    await upsertPost('legal_doc', doc.id, {
      status: 'publish',
      title: doc.title,
      excerpt: doc.summary,
      menu_order: idx + 1,
      meta: { alize_meta: JSON.stringify(doc) },
    });
  }

  // 5. Sales Kit
  for (const [idx, kit] of SALES_KIT_ITEMS.entries()) {
    await upsertPost('sales_kit', kit.id, {
      status: 'publish',
      title: kit.title,
      excerpt: kit.description,
      menu_order: idx + 1,
      meta: { alize_meta: JSON.stringify(kit) },
    });
  }

  // 6. Gallery
  for (const [idx, gal] of GALLERY_ITEMS.entries()) {
    await upsertPost('gallery_item', gal.id, {
      status: 'publish',
      title: gal.title,
      excerpt: gal.description,
      menu_order: idx + 1,
      meta: { alize_meta: JSON.stringify(gal) },
    });
  }

  // 7. Floorplans (Levels & Unit Typologies)
  for (const [idx, level] of FLOOR_LEVELS.entries()) {
    await upsertPost('floor_level', level.id, {
      status: 'publish',
      title: `${level.levelNumber} — ${level.name}`,
      excerpt: level.description,
      menu_order: idx + 1,
      meta: { alize_meta: JSON.stringify(level) },
    });
  }

  for (const [idx, unit] of UNIT_TYPOLOGIES.entries()) {
    await upsertPost('unit_typology', unit.id, {
      status: 'publish',
      title: `${unit.code} — ${unit.name}`,
      excerpt: unit.description,
      menu_order: idx + 1,
      meta: { alize_meta: JSON.stringify(unit) },
    });
  }

  console.log('WordPress seeding completed successfully!');
}

try {
  await main();
} catch (error: unknown) {
  console.error('WordPress seed error:', error);
  process.exit(1);
}
