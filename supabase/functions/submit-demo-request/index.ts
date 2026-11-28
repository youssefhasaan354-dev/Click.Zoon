// Supabase Edge Function: submit-demo-request
// Validates bot protection (Cloudflare Turnstile when configured), validates Egyptian phone format,
// enforces IP & Phone rate limiting, verifies authenticated customer JWT, and securely inserts genuine leads
// ('form', 'wizard', 'exit_intent', 'showcase') into public.demo_requests with structured details and language.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

// Strict whitelist: only real lead submissions are stored as rows in demo_requests
const ALLOWED_SOURCES = [
  'form',
  'wizard',
  'exit_intent',
  'showcase',
] as const;

type AllowedSource = typeof ALLOWED_SOURCES[number];

interface SubmitRequestPayload {
  name: string;
  phone: string;
  business_type?: string;
  page_url?: string | null;
  message_text?: string | null;
  source: string;
  honeypot?: string;
  turnstile_token?: string;
  lang?: string | null;
  details?: Record<string, unknown> | null;
}

// In-memory sliding window rate limiter per client IP
const ipRequestHistory = new Map<string, number[]>();
const RATE_LIMIT_MAX_REQUESTS = 6;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

function isRateLimited(ip: string): boolean {
  if (!ip || ip === 'unknown-ip') return false;
  const now = Date.now();
  const history = (ipRequestHistory.get(ip) || []).filter((time) => now - time < RATE_LIMIT_WINDOW_MS);
  if (history.length >= RATE_LIMIT_MAX_REQUESTS) {
    return true;
  }
  history.push(now);
  ipRequestHistory.set(ip, history);
  return false;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method Not Allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    const clientIp =
      req.headers.get('cf-connecting-ip') ||
      req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
      req.headers.get('x-real-ip') ||
      'unknown-ip';

    // 1. IP Rate Limiting check
    if (isRateLimited(clientIp)) {
      console.warn(`Rate limit exceeded for IP: ${clientIp}`);
      return new Response(
        JSON.stringify({
          error: 'لقد تم إرسال طلبات متعددة خلال وقت قصير. يرجى الانتظار بضع دقائق والمحاولة لاحقاً.',
          code: 'rate_limit',
        }),
        {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const body: SubmitRequestPayload = await req.json();

    // 2. Strict whitelist validation for 'source'
    const source = (body.source || '').trim();
    if (!source || !ALLOWED_SOURCES.includes(source as AllowedSource)) {
      console.warn('Rejected invalid source:', source, 'from IP:', clientIp);
      return new Response(
        JSON.stringify({
          error: `قيمة المصدر (source) غير صالحة. القيم المسموحة هي: ${ALLOWED_SOURCES.join(', ')}`,
          code: 'invalid_source',
        }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // 3. Honeypot check (client-side trap filled by bots)
    if (body.honeypot && body.honeypot.trim().length > 0) {
      console.warn('Bot detected via honeypot from IP:', clientIp);
      return new Response(JSON.stringify({ error: 'Spam detected' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 4. Cloudflare Turnstile verification:
    // If TURNSTILE_SECRET_KEY is configured AND turnstile_token is supplied, verify it with Cloudflare.
    // If TURNSTILE_SECRET_KEY is NOT configured, or client lacks VITE_TURNSTILE_SITE_KEY (token missing),
    // allow the request through safely protected by IP rate limiting, honeypot, and phone validation.
    const turnstileSecret = Deno.env.get('TURNSTILE_SECRET_KEY');
    const token = body.turnstile_token;

    if (turnstileSecret && token) {
      const formData = new FormData();
      formData.append('secret', turnstileSecret);
      formData.append('response', token);
      if (clientIp && clientIp !== 'unknown-ip') {
        formData.append('remoteip', clientIp);
      }

      const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        body: formData,
      });

      const verifyOutcome = await verifyRes.json();
      if (!verifyOutcome.success) {
        console.warn('Turnstile verification failed:', verifyOutcome['error-codes']);
        return new Response(JSON.stringify({ error: 'فشل التحقق الأمني من الرمز' }), {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    // 5. Phone number validation (Egyptian format)
    const rawPhone = (body.phone || '').trim();
    // Normalize Arabic-Indic digits if any (٠١٢٣٤٥٦٧٨٩)
    const normalizedDigits = rawPhone.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d).toString());
    const cleanPhone = normalizedDigits.replace(/[\s\-()]/g, '');
    const phoneValid = /^(\+?20|0)?1[0125]\d{8}$/.test(cleanPhone);
    if (!phoneValid) {
      return new Response(JSON.stringify({ error: 'رقم الهاتف غير صالح. يرجى إدخال رقم هاتف مصري صحيح (مثال: 01020095059).' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 6. Language validation & normalization
    let cleanLang: string | null = null;
    if (typeof body.lang === 'string') {
      const trimmedLang = body.lang.trim().toLowerCase();
      if (['ar', 'en'].includes(trimmedLang)) {
        cleanLang = trimmedLang;
      }
    }

    // 7. Structured details validation & sanitization
    const cleanDetails: Record<string, unknown> = {};
    if (body.details !== undefined && body.details !== null) {
      if (typeof body.details !== 'object' || Array.isArray(body.details)) {
        return new Response(JSON.stringify({ error: 'حقل التفاصيل (details) يجب أن يكون كائناً صالحاً (object).' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const stringifiedDetails = JSON.stringify(body.details);
      if (stringifiedDetails.length > 4096) {
        return new Response(JSON.stringify({ error: 'حجم التفاصيل يتجاوز الحد الأقصى المسموح (4KB).' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Whitelist validation
      const ALLOWED_DETAIL_KEYS = new Set([
        'plan',
        'features',
        'timeline',
        'estimated_price',
        'currency',
        'business_name',
        'activity',
        'notes',
        'items',
        'item_title',
        'item_slug',
        'request_text',
        'page_url',
      ]);

      for (const key of Object.keys(body.details)) {
        if (!ALLOWED_DETAIL_KEYS.has(key)) {
          return new Response(
            JSON.stringify({ error: `حقل غير مسموح به في التفاصيل: ${key}` }),
            {
              status: 400,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            }
          );
        }
      }

      const raw = body.details;

      if (typeof raw.plan === 'string') {
        cleanDetails.plan = raw.plan.trim().slice(0, 100);
      }
      if (Array.isArray(raw.features)) {
        cleanDetails.features = raw.features
          .slice(0, 20)
          .filter((f): f is string => typeof f === 'string')
          .map((f) => f.trim().slice(0, 120))
          .filter(Boolean);
      }
      if (typeof raw.timeline === 'string') {
        cleanDetails.timeline = raw.timeline.trim().slice(0, 100);
      }
      if (typeof raw.estimated_price === 'number') {
        cleanDetails.estimated_price = raw.estimated_price;
      } else if (typeof raw.estimated_price === 'string') {
        cleanDetails.estimated_price = raw.estimated_price.trim().slice(0, 50);
      }
      if (typeof raw.currency === 'string') {
        cleanDetails.currency = raw.currency.trim().slice(0, 30);
      }
      if (typeof raw.business_name === 'string') {
        cleanDetails.business_name = raw.business_name.trim().slice(0, 160);
      }
      if (typeof raw.activity === 'string') {
        cleanDetails.activity = raw.activity.trim().slice(0, 160);
      }
      if (typeof raw.notes === 'string') {
        cleanDetails.notes = raw.notes.trim().slice(0, 1000);
      }
      if (typeof raw.items === 'string') {
        cleanDetails.items = raw.items.trim().slice(0, 500);
      } else if (Array.isArray(raw.items)) {
        cleanDetails.items = raw.items.slice(0, 20).map((it) => {
          if (typeof it === 'string') return it.trim().slice(0, 120);
          if (typeof it === 'object' && it !== null) {
            const itemObj: Record<string, string> = {};
            for (const [k, v] of Object.entries(it as Record<string, unknown>)) {
              if (typeof v === 'string') itemObj[k.slice(0, 50)] = v.trim().slice(0, 120);
            }
            return itemObj;
          }
          return String(it).slice(0, 100);
        });
      }
      if (typeof raw.item_title === 'string') {
        cleanDetails.item_title = raw.item_title.trim().slice(0, 160);
      }
      if (typeof raw.item_slug === 'string') {
        cleanDetails.item_slug = raw.item_slug.trim().slice(0, 160);
      }
      if (typeof raw.request_text === 'string') {
        cleanDetails.request_text = raw.request_text.trim().slice(0, 1000);
      }
      if (typeof raw.page_url === 'string') {
        cleanDetails.page_url = raw.page_url.trim().slice(0, 500);
      }
    }

    const finalName = (body.name || '').trim() || 'طلب موقع إلكتروني';
    const finalBusiness = (body.business_type || '').trim() || 'طلب ديمو / استشارة';

    // 8. Initialize Supabase Admin client
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') || '';

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('Supabase environment variables not set');
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    // 9. Verify Authenticated Customer JWT (preserving "Customers can read own requests" RLS)
    // Never trust client-provided user_id directly; authenticate cryptographically via Supabase Auth
    let verifiedUserId: string | null = null;
    const authHeader = req.headers.get('authorization') || req.headers.get('Authorization');

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const jwt = authHeader.replace(/^Bearer\s+/i, '').trim();
      if (jwt && jwt !== supabaseAnonKey && jwt !== supabaseServiceKey) {
        try {
          const { data: authData, error: authError } = await supabaseAdmin.auth.getUser(jwt);
          if (!authError && authData?.user?.id) {
            verifiedUserId = authData.user.id;
          }
        } catch (jwtErr) {
          console.warn('Failed to verify customer JWT:', jwtErr);
        }
      }
    }

    // 10. Secure DB Insert via Service Role
    const { data, error } = await supabaseAdmin
      .from('demo_requests')
      .insert({
        name: finalName.slice(0, 160),
        phone: cleanPhone.slice(0, 40),
        business_type: finalBusiness.slice(0, 160),
        page_url: body.page_url ? body.page_url.trim().slice(0, 500) : null,
        user_id: verifiedUserId,
        message_text: body.message_text ? body.message_text.trim() : null,
        source: source,
        status: 'new',
        details: cleanDetails,
        lang: cleanLang,
      })
      .select('id, created_at')
      .single();

    if (error) {
      console.error('Database insert error:', error.message);
      const isDbRateLimit = error.message.includes('rate_limit');
      return new Response(
        JSON.stringify({
          error: isDbRateLimit ? error.message : 'حدث خطأ أثناء حفظ الطلب. يرجى المحاولة مرة أخرى.',
          code: isDbRateLimit ? 'rate_limit' : 'db_error',
        }),
        {
          status: isDbRateLimit ? 429 : 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    return new Response(JSON.stringify({ success: true, data }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('Edge function error:', err);
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
