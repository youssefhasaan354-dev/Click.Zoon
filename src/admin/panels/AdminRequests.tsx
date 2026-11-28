import { useEffect, useState, useCallback, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import { DemoRequest } from '@/lib/types';
import { AdminPageHeader, AdminCard, DeleteButton } from '@/admin/ui';
import {
  Trash2,
  Inbox,
  UserCheck,
  UserX,
  Search,
  Download,
  ChevronDown,
  ChevronUp,
  Phone,
  MessageCircle,
  ExternalLink,
  Layers,
  CheckCircle2,
  Clock,
  DollarSign,
  Building,
  FileText,
  Globe,
  Tag,
  Copy,
  Check,
} from 'lucide-react';
import { useI18n } from '@/i18n';

const statusColors: Record<string, string> = {
  new: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  contacted: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  delivered: 'bg-green-500/15 text-green-300 border-green-500/30',
  rejected: 'bg-red-500/15 text-red-300 border-red-500/30',
};

function escapeCsv(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return '"' + value.replace(/"/g, '""') + '"';
  }
  return value;
}

export default function AdminRequests() {
  const { t, language } = useI18n();
  const [requests, setRequests] = useState<DemoRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const sourceLabels: Record<string, string> = useMemo(
    () => ({
      form: t('admin_requests.source_form'),
      wizard: t('admin_requests.source_wizard'),
      exit_intent: t('admin_requests.source_exit_intent'),
      showcase: t('admin_requests.source_showcase'),
      contact: t('admin_requests.source_contact'),
      demo: t('admin_requests.source_demo'),
    }),
    [t]
  );

  const statusLabels: Record<string, string> = useMemo(
    () => ({
      new: t('admin_requests.status_new'),
      contacted: t('admin_requests.status_contacted'),
      delivered: t('admin_requests.status_delivered'),
      rejected: t('admin_requests.status_rejected'),
    }),
    [t]
  );

  const statusOptions = useMemo(
    () => [
      { value: 'all', label: t('admin_requests.status_all') },
      { value: 'new', label: t('admin_requests.status_new') },
      { value: 'contacted', label: t('admin_requests.status_contacted') },
      { value: 'delivered', label: t('admin_requests.status_delivered') },
      { value: 'rejected', label: t('admin_requests.status_rejected') },
    ],
    [t]
  );

  const sourceOptions = useMemo(
    () => [
      { value: 'all', label: t('admin_requests.source_all') },
      { value: 'form', label: t('admin_requests.source_form') },
      { value: 'wizard', label: t('admin_requests.source_wizard') },
      { value: 'exit_intent', label: t('admin_requests.source_exit_intent') },
      { value: 'showcase', label: t('admin_requests.source_showcase') },
    ],
    [t]
  );

  const statusUpdateOptions = useMemo(
    () => [
      { value: 'new', label: t('admin_requests.status_new') },
      { value: 'contacted', label: t('admin_requests.status_contacted') },
      { value: 'delivered', label: t('admin_requests.status_delivered') },
      { value: 'rejected', label: t('admin_requests.status_rejected') },
    ],
    [t]
  );

  const load = useCallback(async () => {
    const { data } = await supabase
      .from('demo_requests')
      .select('*')
      .order('created_at', { ascending: false });
    setRequests((data as DemoRequest[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const remove = async (req: DemoRequest) => {
    const confirmMsg = t('admin_requests.delete_confirm', {
      name: req.name,
      phone: req.phone,
    });
    if (!window.confirm(confirmMsg)) return;

    await supabase.from('demo_requests').delete().eq('id', req.id);
    setRequests((prev) => prev.filter((r) => r.id !== req.id));
  };

  const clearAll = async () => {
    const promptMsg = t('admin_requests.clear_all_prompt');
    const keyword = t('admin_requests.clear_all_keyword');
    const answer = window.prompt(promptMsg);

    if (answer?.trim() !== keyword) {
      alert(t('admin_requests.clear_all_cancelled'));
      return;
    }

    await supabase
      .from('demo_requests')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000');
    load();
  };

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('demo_requests').update({ status }).eq('id', id);
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  // Build clean single-line summary for collapsed card
  const getSummaryLine = (req: DemoRequest): string => {
    const src = sourceLabels[req.source ?? ''] ?? req.source ?? t('admin_requests.source_form');
    const d = req.details;

    if (d) {
      const parts: string[] = [src];

      if (d.plan) {
        parts.push(String(d.plan));
      }

      if (Array.isArray(d.features) && d.features.length > 0) {
        parts.push(`${d.features.length} ${language === 'en' ? 'features' : 'مميزات'}`);
      }

      if (d.estimated_price !== undefined && d.estimated_price !== null && d.estimated_price !== '') {
        parts.push(`${d.estimated_price} ${d.currency || (language === 'en' ? 'EGP' : 'ج.م')}`);
      }

      if (d.item_title) {
        parts.push(String(d.item_title));
      } else if (d.business_name) {
        parts.push(String(d.business_name));
      }

      if (parts.length > 1) {
        return parts.join(' — ');
      }
    }

    // Fallback to message_text snippet or business_type
    if (req.message_text && req.message_text.trim()) {
      const snippet = req.message_text.replace(/\s+/g, ' ').slice(0, 60);
      return `${src} — ${snippet}${req.message_text.length > 60 ? '...' : ''}`;
    }

    return `${src} — ${req.business_type}`;
  };

  // Format details for CSV / Excel
  const formatDetailsForCsv = (req: DemoRequest): string => {
    const d = req.details;
    if (!d || Object.keys(d).length === 0) {
      return req.message_text || req.notes || '';
    }

    const segments: string[] = [];
    if (d.plan) segments.push(`الباقة: ${d.plan}`);
    if (d.business_name) segments.push(`النشاط: ${d.business_name}`);
    if (Array.isArray(d.features) && d.features.length > 0) {
      segments.push(`المميزات: ${d.features.join('، ')}`);
    }
    if (d.timeline) segments.push(`الموعد: ${d.timeline}`);
    if (d.estimated_price) segments.push(`السعر: ${d.estimated_price} ${d.currency || 'ج.م'}`);
    if (d.item_title) segments.push(`المنتج: ${d.item_title}`);
    if (d.notes) segments.push(`ملاحظات: ${d.notes}`);
    if (d.request_text) segments.push(`الطلب: ${d.request_text}`);

    return segments.join(' | ');
  };

  const exportToExcel = (items: DemoRequest[]) => {
    const headers = [
      'التاريخ والوقت',
      'الاسم',
      'الهاتف',
      'المصدر',
      'نوع النشاط',
      'التفاصيل والخيارات',
      'السعر التقديري',
      'موعد التسليم',
      'اللغة',
      'رابط الصفحة',
      'الحالة',
      'عميل مسجل',
      'معرف الطلب',
    ];

    const rows = items.map((r) => [
      new Date(r.created_at).toLocaleString('ar-EG'),
      r.name,
      r.phone,
      sourceLabels[r.source ?? ''] ?? r.source ?? 'form',
      r.business_type,
      formatDetailsForCsv(r),
      r.details?.estimated_price
        ? `${r.details.estimated_price} ${r.details.currency || 'ج.م'}`
        : '',
      r.details?.timeline ? String(r.details.timeline) : '',
      r.lang === 'en' ? 'English' : 'العربية',
      r.page_url ?? '',
      statusLabels[r.status] ?? r.status,
      r.user_id ? 'نعم' : 'لا',
      r.id,
    ]);

    const csv = [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\n');
    const bom = '\uFEFF';
    const blob = new Blob([bom + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `clickzoon-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Comprehensive Search across name, phone, business, message_text, and details
  const filtered = requests.filter((r) => {
    if (statusFilter !== 'all' && (r.status ?? 'new') !== statusFilter) return false;
    if (sourceFilter !== 'all' && (r.source ?? 'form') !== sourceFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();

      const inBasic =
        r.name.toLowerCase().includes(q) ||
        r.phone.toLowerCase().includes(q) ||
        r.business_type.toLowerCase().includes(q) ||
        (r.notes && r.notes.toLowerCase().includes(q)) ||
        (r.message_text && r.message_text.toLowerCase().includes(q));

      if (inBasic) return true;

      // Search in details
      if (r.details) {
        const d = r.details;
        if (typeof d.plan === 'string' && d.plan.toLowerCase().includes(q)) return true;
        if (typeof d.business_name === 'string' && d.business_name.toLowerCase().includes(q)) return true;
        if (typeof d.notes === 'string' && d.notes.toLowerCase().includes(q)) return true;
        if (typeof d.timeline === 'string' && d.timeline.toLowerCase().includes(q)) return true;
        if (typeof d.item_title === 'string' && d.item_title.toLowerCase().includes(q)) return true;
        if (Array.isArray(d.features) && d.features.some((f) => f.toLowerCase().includes(q))) return true;
        if (JSON.stringify(d).toLowerCase().includes(q)) return true;
      }

      return false;
    }
    return true;
  });

  const countByStatus = {
    new: requests.filter((r) => (r.status ?? 'new') === 'new').length,
    contacted: requests.filter((r) => r.status === 'contacted').length,
    delivered: requests.filter((r) => r.status === 'delivered').length,
  };

  if (loading) return <div className="text-navy-400 p-4">{t('common.loading') || 'جارٍ التحميل...'}</div>;

  return (
    <div>
      <AdminPageHeader
        title={t('admin_requests.page_title')}
        subtitle={t('admin_requests.page_subtitle', {
          total: String(requests.length),
          newCount: String(countByStatus.new),
        })}
      />

      {/* Action buttons & counters */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex flex-wrap items-center gap-2">
          {requests.length > 0 && (
            <button
              onClick={() => exportToExcel(filtered)}
              className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white font-bold px-4 py-2 rounded-xl text-sm transition-all shadow-md"
            >
              <Download size={16} />
              <span>{t('admin_requests.export_csv')}</span>
            </button>
          )}
          {requests.length > 0 && (
            <button
              onClick={clearAll}
              className="inline-flex items-center gap-2 text-red-300 hover:text-red-200 hover:bg-red-500/10 px-4 py-2 rounded-xl text-sm font-semibold transition-all border border-red-500/20"
            >
              <Trash2 size={16} />
              <span>{t('admin_requests.clear_all')}</span>
            </button>
          )}
        </div>

        {/* Quick status counters */}
        <div className="flex items-center gap-2 text-xs flex-wrap">
          <span className="px-3 py-1 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30">
            {t('admin_requests.status_new')}: {countByStatus.new}
          </span>
          <span className="px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
            {t('admin_requests.status_contacted')}: {countByStatus.contacted}
          </span>
          <span className="px-3 py-1 rounded-full bg-green-500/15 text-green-300 border border-green-500/30">
            {t('admin_requests.status_delivered')}: {countByStatus.delivered}
          </span>
        </div>
      </div>

      {/* Filters row */}
      <div className="grid sm:grid-cols-3 gap-3 mb-6">
        <div className="relative sm:col-span-1">
          <Search size={18} className="absolute start-3 top-1/2 -translate-y-1/2 text-navy-500 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('admin_requests.search_placeholder')}
            className="w-full bg-navy-800/60 border border-navy-600/40 rounded-xl ps-10 pe-4 py-2.5 text-navy-50 placeholder-navy-400 focus:border-gold-500/50 focus:outline-none transition-all text-sm"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-navy-800/60 border border-navy-600/40 rounded-xl px-4 py-2.5 text-navy-50 focus:border-gold-500/50 focus:outline-none transition-all text-sm"
        >
          {statusOptions.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-navy-800 text-navy-50">
              {opt.label}
            </option>
          ))}
        </select>

        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="bg-navy-800/60 border border-navy-600/40 rounded-xl px-4 py-2.5 text-navy-50 focus:border-gold-500/50 focus:outline-none transition-all text-sm"
        >
          {sourceOptions.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-navy-800 text-navy-50">
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <AdminCard className="text-center py-12">
          <Inbox size={48} className="text-navy-600 mx-auto mb-3" />
          <p className="text-navy-400">
            {requests.length === 0 ? t('admin_requests.no_requests') : t('admin_requests.no_matching_requests')}
          </p>
        </AdminCard>
      ) : (
        <div className="space-y-3">
          {filtered.map((req) => {
            const isExpanded = expandedIds.has(req.id);
            const d = req.details;
            const phoneClean = req.phone.replace(/^0/, '20').replace(/\D/g, '');
            const phoneIntl = phoneClean.startsWith('20') ? phoneClean : `20${phoneClean}`;
            const clientName = req.name || 'العميل';
            const sourceName = sourceLabels[req.source ?? ''] ?? req.source ?? 'Click Zoon';
            const waPrefilled = `${t('admin_requests.wa_prefilled_msg', { name: clientName })} (${sourceName})`;
            const waUrl = `https://wa.me/${phoneIntl}?text=${encodeURIComponent(waPrefilled)}`;
            const telUrl = `tel:${req.phone.replace(/\s+/g, '')}`;

            return (
              <AdminCard key={req.id} className="transition-all duration-200 border border-navy-700/60 hover:border-navy-600/70 p-4 sm:p-5">
                <div className="flex flex-col gap-3">
                  {/* Top Header Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-navy-50 font-bold text-base sm:text-lg">{req.name}</span>

                      {req.user_id ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-green-500/15 text-green-300 border border-green-500/30">
                          <UserCheck size={12} />
                          {t('admin_requests.registered_customer')}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-navy-700/50 text-navy-300 border border-navy-600/40">
                          <UserX size={12} />
                          {t('admin_requests.guest_visitor')}
                        </span>
                      )}

                      {req.source && (
                        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-gold-500/15 text-gold-300 border border-gold-500/30">
                          {sourceName}
                        </span>
                      )}

                      {req.lang && (
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-navy-800 text-teal-300 border border-teal-500/30">
                          {req.lang === 'en' ? 'English' : 'العربية'}
                        </span>
                      )}
                    </div>

                    {/* Expand/Collapse Button & Delete */}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleExpand(req.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-navy-800/80 hover:bg-navy-750 text-gold-300 border border-gold-500/30 transition-all shadow-sm"
                        aria-expanded={isExpanded}
                      >
                        <span>{isExpanded ? t('admin_requests.hide_details') : t('admin_requests.show_details')}</span>
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </button>
                      <DeleteButton onDelete={() => remove(req)} />
                    </div>
                  </div>

                  {/* Activity & Closed Summary Row */}
                  <div className="text-sm space-y-1">
                    <div className="flex items-center gap-2 text-navy-200">
                      <span className="text-navy-400 text-xs font-semibold">{t('common.activity') || 'النشاط'}:</span>
                      <span className="font-bold text-navy-100">{req.business_type}</span>
                    </div>

                    {/* Single-line summary on closed card */}
                    {!isExpanded && (
                      <div className="text-xs text-gold-300/90 bg-navy-950/40 px-3 py-1.5 rounded-lg border border-navy-800/80 mt-1 inline-flex items-center gap-1.5 flex-wrap">
                        <Tag size={12} className="text-gold-400 shrink-0" />
                        <span>{getSummaryLine(req)}</span>
                      </div>
                    )}
                  </div>

                  {/* EXPANDED FULL DETAILS VIEW */}
                  {isExpanded && (
                    <div className="mt-3 pt-4 border-t border-navy-700/60 space-y-4 bg-navy-950/40 p-4 rounded-2xl border border-navy-800">
                      {/* Meta badges row (Date, Request ID, Language) */}
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-navy-400 pb-3 border-b border-navy-800/80">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="inline-flex items-center gap-1 text-navy-300">
                            <Clock size={13} className="text-navy-400" />
                            {new Date(req.created_at).toLocaleString(language === 'en' ? 'en-US' : 'ar-EG', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit',
                            })}
                          </span>

                          <span className="text-navy-600">•</span>

                          <span className="inline-flex items-center gap-1 text-navy-400">
                            <Globe size={13} className="text-navy-400" />
                            {t('admin_requests.language_label')}:{' '}
                            <strong className="text-navy-200">{req.lang === 'en' ? 'English (en)' : 'العربية (ar)'}</strong>
                          </span>
                        </div>

                        {/* Request UUID with Copy button */}
                        <div className="flex items-center gap-1.5 bg-navy-900 px-2.5 py-1 rounded-lg border border-navy-800">
                          <span className="text-navy-400">{t('admin_requests.request_id_label')}:</span>
                          <code className="text-gold-400/90 font-mono text-[11px] select-all truncate max-w-[140px] sm:max-w-none">
                            {req.id}
                          </code>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(req.id, req.id)}
                            className="p-1 hover:text-gold-300 transition-colors"
                            title="Copy UUID"
                          >
                            {copiedId === req.id ? <Check size={12} className="text-green-400" /> : <Copy size={12} />}
                          </button>
                        </div>
                      </div>

                      {/* Contact Actions Row (Tel & WhatsApp buttons) */}
                      <div className="flex flex-wrap items-center gap-3 bg-navy-900/80 p-3 rounded-xl border border-navy-700/60">
                        <div className="text-xs text-navy-300 font-bold me-2">
                          {req.phone}
                        </div>

                        {/* Call button */}
                        <a
                          href={telUrl}
                          className="inline-flex items-center gap-1.5 bg-navy-800 hover:bg-navy-700 text-navy-100 hover:text-gold-300 font-semibold px-3 py-1.5 rounded-lg text-xs border border-navy-600/60 transition-all shadow-sm"
                        >
                          <Phone size={13} className="text-gold-400" />
                          <span>{t('admin_requests.call_client')}</span>
                        </a>

                        {/* WhatsApp button */}
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 bg-green-600 hover:bg-green-500 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition-all shadow-sm"
                        >
                          <MessageCircle size={14} />
                          <span>{t('admin_requests.whatsapp_chat')}</span>
                        </a>
                      </div>

                      {/* Structured Details Box */}
                      {d && Object.keys(d).length > 0 && (
                        <div className="bg-navy-900/60 border border-gold-500/20 rounded-xl p-4 space-y-3">
                          <div className="flex items-center gap-2 text-xs font-bold text-gold-400 uppercase tracking-wider">
                            <Layers size={14} />
                            <span>{t('admin_requests.details_badge')}</span>
                          </div>

                          <div className="grid sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                            {d.plan && (
                              <div className="bg-navy-850/80 p-2.5 rounded-lg border border-navy-800">
                                <span className="text-navy-400 block mb-0.5 text-xs">{t('admin_requests.plan_label')}</span>
                                <span className="font-bold text-gold-300">{String(d.plan)}</span>
                              </div>
                            )}

                            {d.business_name && (
                              <div className="bg-navy-850/80 p-2.5 rounded-lg border border-navy-800">
                                <span className="text-navy-400 block mb-0.5 text-xs">{t('admin_requests.business_name_label')}</span>
                                <span className="font-bold text-navy-100 flex items-center gap-1">
                                  <Building size={13} className="text-gold-400" />
                                  {String(d.business_name)}
                                </span>
                              </div>
                            )}

                            {d.estimated_price !== undefined && d.estimated_price !== null && d.estimated_price !== '' && (
                              <div className="bg-navy-850/80 p-2.5 rounded-lg border border-navy-800">
                                <span className="text-navy-400 block mb-0.5 text-xs">{t('admin_requests.price_label')}</span>
                                <span className="font-extrabold text-green-400 text-sm flex items-center gap-1">
                                  <DollarSign size={13} />
                                  {String(d.estimated_price)} {d.currency ? String(d.currency) : (language === 'en' ? 'EGP' : 'ج.م')}
                                </span>
                              </div>
                            )}

                            {d.timeline && (
                              <div className="bg-navy-850/80 p-2.5 rounded-lg border border-navy-800">
                                <span className="text-navy-400 block mb-0.5 text-xs">{t('admin_requests.timeline_label')}</span>
                                <span className="font-semibold text-navy-100 flex items-center gap-1">
                                  <Clock size={13} className="text-gold-400" />
                                  {String(d.timeline)}
                                </span>
                              </div>
                            )}

                            {d.item_title && (
                              <div className="bg-navy-850/80 p-2.5 rounded-lg border border-navy-800 sm:col-span-2">
                                <span className="text-navy-400 block mb-0.5 text-xs">النموذج المطلوب من المعرض:</span>
                                <span className="font-bold text-gold-300">{String(d.item_title)}</span>
                              </div>
                            )}
                          </div>

                          {/* Features Checklist */}
                          {Array.isArray(d.features) && d.features.length > 0 && (
                            <div className="pt-2">
                              <span className="text-navy-400 text-xs font-semibold block mb-2">{t('admin_requests.features_label')}:</span>
                              <div className="grid sm:grid-cols-2 gap-1.5">
                                {d.features.map((feat, idx) => (
                                  <div
                                    key={idx}
                                    className="flex items-center gap-2 bg-navy-800/70 px-3 py-1.5 rounded-lg text-xs text-navy-100 border border-navy-700/50"
                                  >
                                    <CheckCircle2 size={13} className="text-gold-400 shrink-0" />
                                    <span>{String(feat)}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Notes / Request Text */}
                          {(d.notes || d.request_text) && (
                            <div className="pt-2">
                              <span className="text-navy-400 text-xs font-semibold block mb-1">{t('admin_requests.notes_label')}:</span>
                              <div className="p-3 bg-navy-950/80 border border-navy-700/60 rounded-xl text-navy-200 text-xs sm:text-sm whitespace-pre-wrap leading-relaxed">
                                {String(d.notes || d.request_text)}
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Raw message_text fallback container (essential for older requests without details) */}
                      {req.message_text && (
                        <div className="bg-navy-900/60 border border-navy-800 rounded-xl p-3">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-navy-400 mb-1.5">
                            <FileText size={13} />
                            <span>{t('admin_requests.raw_message_label')}</span>
                          </div>
                          <p className="text-navy-300 text-xs font-mono whitespace-pre-wrap leading-relaxed bg-navy-950/60 p-2.5 rounded-lg border border-navy-800/80">
                            {req.message_text}
                          </p>
                        </div>
                      )}

                      {/* Source Page URL Link */}
                      {req.page_url && (
                        <div className="flex items-center gap-2 text-xs pt-1">
                          <span className="text-navy-400 font-semibold">{t('admin_requests.source_page_label')}:</span>
                          <a
                            href={req.page_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-gold-400 hover:text-gold-300 hover:underline truncate inline-flex items-center gap-1 max-w-md"
                            dir="ltr"
                          >
                            <span>{req.page_url}</span>
                            <ExternalLink size={12} className="shrink-0" />
                          </a>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Status Dropdown Bottom Bar */}
                  <div className="mt-2 pt-3 border-t border-navy-800/60 flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="text-navy-400 text-xs font-semibold">{t('admin_requests.status_change')}:</span>
                      <select
                        value={req.status ?? 'new'}
                        onChange={(e) => updateStatus(req.id, e.target.value)}
                        className={`text-xs font-bold px-3 py-1 rounded-full border cursor-pointer outline-none transition-all ${
                          statusColors[req.status ?? 'new'] ?? statusColors.new
                        }`}
                      >
                        {statusUpdateOptions.map((opt) => (
                          <option key={opt.value} value={opt.value} className="bg-navy-800 text-navy-50">
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <span className="text-navy-500 text-xs">
                      {new Date(req.created_at).toLocaleDateString(language === 'en' ? 'en-US' : 'ar-EG', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>
              </AdminCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
