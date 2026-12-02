import { NextResponse } from 'next/server';
import * as z from 'zod';
import { redisCheckRateLimit } from '@/libs/cache/upstash';
import { getWordPressAuthHeader, getWordPressBaseUrl } from '@/libs/wordpress/client';

const ContactSubmissionSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(30),
  email: z
    .string()
    .trim()
    .pipe(z.union([z.email().max(160), z.literal('')]))
    .optional(),
  typology: z.string().trim().max(40).default('all'),
  preferredTime: z.string().trim().max(120).optional().default(''),
  message: z.string().trim().max(2000).optional().default(''),
  locale: z.string().trim().max(10).optional().default('vi'),
  website: z.string().max(100).optional().default(''), // Hidden anti-bot honeypot
});

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) {
      return first;
    }
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) {
    return realIp;
  }
  return 'unknown';
}

/**
 * Validates VIP consultation form submissions, applies Upstash Redis rate-limiting (5 req / 10 min / IP),
 * and forwards leads securely to WordPress (`POST /wp-json/alize/v1/leads`).
 * @param request - Incoming POST request containing the consultation form JSON body.
 * @returns JSON response indicating submission status, validation errors, or created WordPress lead ID.
 */
export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = await redisCheckRateLimit(`contact:${ip}`, 5, 600);

  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: 'Too many requests. Please try again later.' },
      {
        status: 429,
        headers: {
          'Retry-After': String(rate.resetInSeconds),
        },
      },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = ContactSubmissionSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: 'Validation failed', details: z.flattenError(parsed.error).fieldErrors },
      { status: 400 },
    );
  }

  // Silently accept honeypot bot submissions without hitting WordPress
  if (parsed.data.website.trim() !== '') {
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  const wpBase = getWordPressBaseUrl();
  const authHeader = getWordPressAuthHeader();

  if (!wpBase || !authHeader) {
    return NextResponse.json(
      { ok: true, mode: 'local-fallback', message: 'Lead received (WordPress CMS not configured)' },
      { status: 200 },
    );
  }

  const leadData = {
    fullName: parsed.data.fullName,
    phone: parsed.data.phone,
    email: parsed.data.email,
    typology: parsed.data.typology,
    preferredTime: parsed.data.preferredTime,
    message: parsed.data.message,
    locale: parsed.data.locale,
  };

  try {
    const wpResponse = await fetch(`${wpBase}/wp-json/alize/v1/leads`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authHeader,
      },
      body: JSON.stringify(leadData),
      signal: AbortSignal.timeout(8000),
    });

    if (!wpResponse.ok) {
      return NextResponse.json(
        { ok: false, error: 'Failed to store inquiry in CMS' },
        { status: 502 },
      );
    }

    const rawResult: unknown = await wpResponse.json();
    const leadId =
      typeof rawResult === 'object' &&
      rawResult !== null &&
      'leadId' in rawResult &&
      typeof rawResult.leadId === 'number'
        ? rawResult.leadId
        : undefined;
    return NextResponse.json({ ok: true, leadId }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false, error: 'CMS connection timeout' }, { status: 504 });
  }
}
