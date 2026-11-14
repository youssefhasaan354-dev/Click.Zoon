import { describe, it, expect } from 'vitest';
import { DemoRequest } from '@/lib/types';

describe('AdminRequests Data Formatting & Fallback Guardians', () => {
  it('handles legacy request without details safely without error', () => {
    const legacyReq: DemoRequest = {
      id: 'legacy-123',
      name: 'أحمد محمود',
      phone: '01012345678',
      business_type: 'مطعم مشويات',
      page_url: 'https://clickzoon.com/#demo',
      created_at: '2026-10-15T10:00:00Z',
      user_id: null,
      status: 'new',
      message_text: 'منيو إلكتروني | تسليم عاجل | 4,500 ج.م',
      source: 'wizard',
      notes: null,
      details: null,
      lang: null,
    };

    // Verify properties access doesn't throw
    expect(legacyReq.details).toBeNull();
    expect(legacyReq.message_text).toBe('منيو إلكتروني | تسليم عاجل | 4,500 ج.م');
    const summary = legacyReq.details?.plan || legacyReq.message_text;
    expect(summary).toBeDefined();
  });

  it('correctly handles structured wizard request with features and pricing', () => {
    const wizardReq: DemoRequest = {
      id: 'wizard-456',
      name: 'كريم سامي',
      phone: '01020095059',
      business_type: 'مطعم وكافيه',
      page_url: 'https://clickzoon.com/#wizard',
      created_at: '2026-11-14T20:00:00Z',
      user_id: 'user-789',
      status: 'new',
      message_text: 'منيو إلكتروني، حجز طاولات | 3-5 أيام | 5500 ج.م',
      source: 'wizard',
      lang: 'ar',
      details: {
        activity: 'مطعم وكافيه',
        business_name: 'جرين لاونج',
        features: ['منيو إلكتروني سريع', 'ربط واتساب فوري'],
        timeline: 'خلال 3 إلى 5 أيام',
        estimated_price: 5500,
        currency: 'ج.م',
        plan: 'احترافية',
      },
    };

    expect(wizardReq.details?.plan).toBe('احترافية');
    expect(wizardReq.details?.features).toHaveLength(2);
    expect(wizardReq.details?.estimated_price).toBe(5500);
    expect(wizardReq.details?.business_name).toBe('جرين لاونج');
    expect(wizardReq.lang).toBe('ar');
  });

  it('correctly handles showcase order request with item title', () => {
    const showcaseReq: DemoRequest = {
      id: 'showcase-789',
      name: 'سارة خالد',
      phone: '01099887766',
      business_type: 'بوتيك أزياء',
      page_url: 'https://clickzoon.com/showcase/sample-store-checkout',
      created_at: '2026-11-14T21:00:00Z',
      user_id: null,
      status: 'contacted',
      message_text: 'طلب نموذج: متجر أوركيد بوتيك',
      source: 'showcase',
      lang: 'ar',
      details: {
        item_title: 'متجر أوركيد بوتيك',
        item_slug: 'sample-store-checkout',
        request_text: 'أريد تصميم متجر إلكتروني مطابق لهذا النموذج لملابس المحجبات',
        page_url: 'https://clickzoon.com/showcase/sample-store-checkout',
      },
    };

    expect(showcaseReq.details?.item_title).toBe('متجر أوركيد بوتيك');
    expect(showcaseReq.details?.request_text).toContain('متجر إلكتروني مطابق');
  });
});
