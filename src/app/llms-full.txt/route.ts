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
 * Generates `/llms-full.txt` (extended llmstxt.org standard) containing full project specifications,
 * multilingual facts, complete FAQ answers, legal dossier, sales kit, floorplans, and editorial summaries.
 * @returns Plain-text Markdown response optimized for LLM retrieval and AI search engines.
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

  const [
    settings,
    articlesVi,
    articlesEn,
    apartments,
    faqsVi,
    faqsEn,
    legalDocs,
    units,
    levels,
    salesKit,
  ] = await Promise.all([
    withTimeout(getWpSiteSettings(), fallbackSettings),
    withTimeout(getWpNewsArticles('vi'), getLocalizedArticles('vi')),
    withTimeout(getWpNewsArticles('en'), getLocalizedArticles('en')),
    withTimeout(getWpApartments('vi'), APARTMENTS_DATA),
    withTimeout(getWpFaqItems('vi'), getLocalizedFaqItems('vi')),
    withTimeout(getWpFaqItems('en'), getLocalizedFaqItems('en')),
    withTimeout(getWpLegalDocs('vi'), getLocalizedLegalDocs('vi')),
    withTimeout(getWpUnitTypologies('vi'), getLocalizedUnitTypologies('vi')),
    withTimeout(getWpFloorLevels('vi'), getLocalizedFloorLevels('vi')),
    withTimeout(getWpSalesKitItems('vi'), getLocalizedSalesKit('vi')),
  ]);

  const apartmentDetails = apartments
    .map((apt) => {
      const extras = [
        apt.terrace ? `Terrace: ${apt.terrace} m²` : null,
        apt.garden ? `Garden: ${apt.garden} m²` : null,
      ]
        .filter(Boolean)
        .join(', ');
      const benefits = apt.benefits?.length ? `\n  Highlights: ${apt.benefits.join(' | ')}` : '';
      return `### Apartment No. ${apt.number} (${apt.typology})
- URL: ${baseUrl}/apartments/${apt.id} (EN: ${baseUrl}/en/apartments/${apt.id})
- Specs: ${apt.bedrooms} Bedrooms, ${apt.area} m², Block ${apt.block}, Floor ${apt.floor}, Completion ${apt.completion}${extras ? `, ${extras}` : ''}
- Overview: ${apt.description ?? ''}${benefits}`;
    })
    .join('\n\n');

  const floorSections = levels
    .map(
      (lvl) =>
        `### ${lvl.levelNumber} (${lvl.range}) — ${lvl.name}
- Zone: ${lvl.zoneLabel} | Units: ${lvl.unitsCount} | Ceiling: ${lvl.ceilingHeight} | Elevation: ${lvl.elevationMeters}m
- Views: ${lvl.viewOrientations.join(', ')}
- Highlights: ${lvl.highlights.join(' | ')}
- Description: ${lvl.description}`,
    )
    .join('\n\n');

  const typologySections = units
    .map(
      (u) =>
        `### ${u.code} — ${u.name}
- Layout: ${u.bedrooms}BR / ${u.bathrooms}BA | Gross: ${u.grossArea} m² | Net: ${u.netArea} m² | Balcony: ${u.balconyArea} m² | Ceiling: ${u.ceilingHeight}
- Facing: ${u.facing} | Features: ${u.features.join(' | ')}
- Description: ${u.description}`,
    )
    .join('\n\n');

  const legalSection = legalDocs
    .map(
      (doc) =>
        `- **${doc.title}** | Code: ${doc.code} | Authority: ${doc.authority} | Issued: ${doc.issueDate} | Status: ${doc.status}\n  ${doc.summary}`,
    )
    .join('\n');

  const salesSection = salesKit
    .map(
      (item) =>
        `- **${item.title}** (${item.category}, ${item.fileFormat}, ${item.fileSize}, released ${item.releaseDate})\n  ${item.description}`,
    )
    .join('\n');

  const faqViSection = faqsVi.map((faq) => `### Q: ${faq.question}\n${faq.answer}`).join('\n\n');

  const faqEnSection = faqsEn.map((faq) => `### Q: ${faq.question}\n${faq.answer}`).join('\n\n');

  const newsViSection = articlesVi
    .map(
      (art) =>
        `- [${art.title}](${baseUrl}/news/${art.slug}) (${art.date} — ${art.categoryLabel}): ${art.excerpt}`,
    )
    .join('\n');

  const newsEnSection = articlesEn
    .map(
      (art) =>
        `- [${art.title}](${baseUrl}/en/news/${art.slug}) (${art.date} — ${art.categoryLabel}): ${art.excerpt}`,
    )
    .join('\n');

  const body = `# ${settings.name} — Complete AI Knowledge Base

> ${settings.llmsIntro}

## Verified Official Entity & Local SEO (NAP)

- **Official Brand**: ${settings.name} (Alizé Residence Da Nang)
- **Website**: ${baseUrl}/ (EN: ${baseUrl}/en | ZH: ${baseUrl}/zh)
- **Developer**: A&T Group & DXMD Vietnam
- **Lead Architect**: AEDAS
- **Address**: ${settings.address}
- **Geo Coordinates**: 16.0617, 108.2435 (My Khe Beach, Son Tra District, Da Nang, Vietnam)
- **Hotline**: ${settings.displayPhone} (${settings.telephone})
- **Email**: ${settings.email}
- **Opening Hours**: Monday–Sunday, 08:30–18:30 (GMT+7)
- **Google Maps**: ${LOCAL_BUSINESS_CONFIG.hasMap}
- **Tower Specifications**: 1 Tower, 39 Above-Ground Floors, 3 Basements, 145m Height, 2,867 m² Land Area

---

## Vertical Floor Plan Zoning

${floorSections}

---

## Apartment Unit Typologies

${typologySections}

---

## Complete Residence Inventory

${apartmentDetails}

---

## Legal Approvals & Compliance Dossier

${legalSection}

---

## Official Sales Kit & Investment Materials

${salesSection}

---

## Frequently Asked Questions (Vietnamese)

${faqViSection}

---

## Frequently Asked Questions (English)

${faqEnSection}

---

## Editorial Journal & News Updates (Vietnamese)

${newsViSection}

## Editorial Journal & News Updates (English)

${newsEnSection}
`;

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
