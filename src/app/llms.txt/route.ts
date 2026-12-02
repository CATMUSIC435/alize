import { setTimeout as delay } from 'node:timers/promises';
import { APARTMENTS_DATA } from '@/data/apartments';
import { getLocalizedFaqItems } from '@/data/faq';
import { getLocalizedFloorLevels, getLocalizedUnitTypologies } from '@/data/floorplans';
import { getLocalizedLegalDocs } from '@/data/legal';
import { getLocalizedArticles } from '@/data/news';
import { getLocalizedSalesKit } from '@/data/sales';
import {
  getWpApartments,
  getWpFaqItems,
  getWpFloorLevels,
  getWpLegalDocs,
  getWpNewsArticles,
  getWpSalesKitItems,
  getWpSiteSettings,
  getWpUnitTypologies,
} from '@/libs/wordpress/api';
import { getBaseUrl } from '@/utils/Helpers';
import { LOCAL_BUSINESS_CONFIG } from '@/utils/Seo';

export const dynamic = 'force-static';
export const revalidate = 3600;

async function waitFallback<T>(fallback: T, timeoutMs: number, signal: AbortSignal): Promise<T> {
  try {
    return await delay(timeoutMs, fallback, { signal });
  } catch {
    return fallback;
  }
}

async function withTimeout<T>(promise: Promise<T>, fallback: T, timeoutMs = 2000): Promise<T> {
  const controller = new AbortController();
  try {
    return await Promise.race([promise, waitFallback(fallback, timeoutMs, controller.signal)]);
  } catch {
    return fallback;
  } finally {
    controller.abort();
  }
}

/**
 * Generates `/llms.txt` (AI Optimization / GEO standard per llmstxt.org) statically with 1h ISR
 * so AI crawlers (GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot) receive instant structured facts.
 * @returns Plain-text Markdown response formatted according to the llms.txt specification.
 */
export async function GET() {
  const baseUrl = getBaseUrl().replace(/\/+$/u, '');
  const fallbackSettings = {
    name: LOCAL_BUSINESS_CONFIG.name,
    telephone: LOCAL_BUSINESS_CONFIG.telephone,
    displayPhone: LOCAL_BUSINESS_CONFIG.displayPhone,
    email: LOCAL_BUSINESS_CONFIG.email,
    address: `${LOCAL_BUSINESS_CONFIG.address.streetAddress}, ${LOCAL_BUSINESS_CONFIG.address.addressLocality}, ${LOCAL_BUSINESS_CONFIG.address.addressRegion}`,
    llmsIntro:
      'Alizé Residence is a luxury oceanfront condotel and penthouse complex situated directly on My Khe Beach in Da Nang, Vietnam. Developed by A&T Group with aerodynamic architectural design by AEDAS, the project features 39 above-ground floors and 3 basements.',
  };

  const [settings, articles, apartments, faqs, legalDocs, units, levels, salesKit] =
    await Promise.all([
      withTimeout(getWpSiteSettings(), fallbackSettings),
      withTimeout(getWpNewsArticles('vi'), getLocalizedArticles('vi')),
      withTimeout(getWpApartments(), APARTMENTS_DATA),
      withTimeout(getWpFaqItems('vi'), getLocalizedFaqItems('vi')),
      withTimeout(getWpLegalDocs('vi'), getLocalizedLegalDocs('vi')),
      withTimeout(getWpUnitTypologies('vi'), getLocalizedUnitTypologies('vi')),
      withTimeout(getWpFloorLevels('vi'), getLocalizedFloorLevels('vi')),
      withTimeout(getWpSalesKitItems('vi'), getLocalizedSalesKit('vi')),
    ]);

  const unitLines = units
    .map(
      (u) =>
        `- **${u.code} — ${u.name}**: ${u.bedrooms} bedrooms, ${u.bathrooms} bathrooms, Gross ${u.grossArea} m² / Net ${u.netArea} m², Ceiling ${u.ceilingHeight}, Facing ${u.facing}.`,
    )
    .join('\n');

  const levelLines = levels
    .map(
      (lvl) =>
        `- **${lvl.levelNumber} (${lvl.range}) — ${lvl.name}**: ${lvl.description} (${lvl.unitsCount} units, ceiling ${lvl.ceilingHeight}).`,
    )
    .join('\n');

  const apartmentLines = apartments
    .map(
      (apt) =>
        `- [Apartment ${apt.number} (${apt.typology})](${baseUrl}/apartments/${apt.id}): ${apt.bedrooms} bedrooms, ${apt.area} m², Block ${apt.block}, Floor ${apt.floor}, Completion ${apt.completion}.`,
    )
    .join('\n');

  const legalLines = legalDocs
    .map((doc) => `- **${doc.title}** (${doc.code}, ${doc.status}): ${doc.summary}`)
    .join('\n');

  const salesKitLines = salesKit
    .map(
      (item) => `- **${item.title}** (${item.fileFormat}, ${item.fileSize}): ${item.description}`,
    )
    .join('\n');

  const articleLines = articles
    .map((art) => `- [${art.title}](${baseUrl}/news/${art.slug}): ${art.excerpt}`)
    .join('\n');

  const faqLines = faqs
    .slice(0, 12)
    .map((faq) => `- **${faq.question}** — ${faq.answer}`)
    .join('\n');

  const body = `# ${settings.name}

> ${settings.llmsIntro}

## Full AI Context & Machine-Readable Endpoints

- [Complete Project Knowledge Base (llms-full.txt)](${baseUrl}/llms-full.txt): Expanded Markdown dossier containing all apartment specifications, floor plates, legal approvals, sales kit, FAQs, and articles.
- [XML Sitemap](${baseUrl}/sitemap.xml): Multilingual index of all Vietnamese, English, and Chinese pages.
- [English Version](${baseUrl}/en): Full English project portal for international buyers and investors.
- [Chinese Version (中文)](${baseUrl}/zh): Full Simplified Chinese project portal.

## Key Pages & Navigation

- [Trang chủ | Home](${baseUrl}/): Tổng quan về dự án tổ hợp căn hộ khách sạn và dinh thự biển Alizé Residence Đà Nẵng.
- [Bộ sưu tập căn hộ | Apartments](${baseUrl}/apartments): Danh mục căn hộ condotel và penthouse cao cấp, thông số kỹ thuật, diện tích và chính sách.
- [Sơ đồ phân tầng & Mặt bằng | Floor Plans](${baseUrl}/floorplans): Bản vẽ kỹ thuật 2D & 3D bóc mái chi tiết 39 tầng căn hộ và tiện ích.
- [Thư viện hình ảnh | Gallery](${baseUrl}/gallery): Hình ảnh thực tế, phối cảnh 3D kiến trúc ngoại thất, nội thất cao cấp và hồ bơi vô cực.
- [Tin tức & Nhật ký phát triển | News](${baseUrl}/news): Cập nhật tiến độ thi công, kiến trúc Địa Trung Hải và phân tích thị trường bất động sản.
- [Tài liệu pháp lý | Legal Documents](${baseUrl}/legal): Hồ sơ pháp lý minh bạch, giấy phép xây dựng, quy hoạch 1/500 và chứng nhận PCCC.
- [Tài liệu bán hàng | Sales Kit](${baseUrl}/sales-kit): E-Brochure 4K, bảng giá và bài toán dòng tiền khai thác vận hành.
- [Hỏi đáp thường gặp | FAQ](${baseUrl}/faq): Giải đáp chi tiết về pháp lý, chính sách chia sẻ doanh thu và quyền sở hữu.
- [Liên hệ & Đặt lịch tư vấn | Contact](${baseUrl}/contact): Kênh liên hệ chính thức, đặt lịch xem nhà mẫu.

## Project Overview & Official Contact (NAP)

- **Project Name**: ${settings.name}
- **Developer**: A&T Group & DXMD Vietnam
- **Architectural Design**: AEDAS
- **Address**: ${settings.address}
- **Coordinates**: 16.0617° N, 108.2435° E (My Khe Beach, Son Tra, Da Nang, Vietnam)
- **Hotline**: ${settings.displayPhone} (${settings.telephone})
- **Email**: ${settings.email}
- **Opening Hours**: Daily 08:30 – 18:30 (GMT+7)
- **Scale**: 1 tower (39 above-ground floors, 3 basements, 145m height, 2,867 sq.m land area)

## Vertical Zoning & Floor Levels

${levelLines}

## Unit Typologies

${unitLines}

## Available Residences

${apartmentLines}

## Legal Dossier & Transparency

${legalLines}

## Official Sales Kit

${salesKitLines}

## Editorial Journal & Latest Updates

${articleLines}

## Frequently Asked Questions (Key Facts)

${faqLines}
`;

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
