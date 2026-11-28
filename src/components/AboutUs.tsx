import { useReveal } from '@/hooks/useReveal';
import { useSiteConfig } from '@/siteConfig';
import { useSectionVisibility } from '@/lib/site-data-context';
import Counter from '@/components/Counter';
import { useI18n } from '@/i18n';

export default function AboutUs() {
  const { t, language } = useI18n();
  const { ref, revealed } = useReveal();
  const cfg = useSiteConfig();
  const visible = useSectionVisibility('about');

  const stats: { value: number; suffix: string; label: string }[] = cfg.aboutStats ?? [];
  const hasStats = stats.length > 0;
  const activeAboutTitle = language === 'en' ? t('about_us.badge') : (cfg.aboutTitle || t('about_us.badge'));
  const activeAboutText = language === 'en'
    ? t('about_us.description')
    : (cfg.aboutText && cfg.aboutText.trim() ? cfg.aboutText : t('about_us.description'));
  const hasText = Boolean(activeAboutText && activeAboutText.trim());
  const hasImage = Boolean(cfg.aboutImageUrl && cfg.aboutImageUrl.trim());

  if (!visible) return null;

  return (
    <section id="about" className="py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div ref={ref} className={`grid ${hasImage ? 'lg:grid-cols-2' : ''} gap-12 items-center reveal ${revealed ? 'revealed' : ''}`}>
          {/* Image */}
          {hasImage && (
            <div className="relative rounded-2xl overflow-hidden glass-card">
              <img
                src={cfg.aboutImageUrl}
                alt={activeAboutTitle ? t('about_us.alt_img', { title: activeAboutTitle }) : t('about_us.alt_img_default')}
                loading="lazy"
                decoding="async"
                width={800}
                height={450}
                className="w-full h-72 lg:h-96 object-cover"
              />
            </div>
          )}

          {/* Text */}
          <div className={hasImage ? '' : 'lg:col-span-2 text-center max-w-3xl mx-auto'}>
            <div className="inline-block text-gold-400 text-sm font-bold mb-3 tracking-wider">
              {activeAboutTitle}
            </div>
            <h2 className="text-3xl lg:text-4xl font-extrabold text-navy-50 mb-4">
              <span className="text-gradient-gold notranslate" translate="no">{t('about_us.title_prefix')}</span> — {t('about_us.title_suffix')}
            </h2>

            <div className="inline-flex flex-wrap items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-gold-500/10 border border-gold-500/30 text-gold-300 text-xs sm:text-sm font-semibold mb-6">
              <span>{t('about_us.founder_name')}</span>
              <span>•</span>
              <span>{t('about_us.founder_title')}</span>
              <span>•</span>
              <span>{t('about_us.experience_badge')}</span>
            </div>

            {hasText && (
              <p className="text-navy-200 text-base sm:text-lg leading-relaxed mb-8">
                {activeAboutText}
              </p>
            )}

            {hasStats && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {stats.map((stat) => (
                  <div key={stat.label} className="text-center glass-card rounded-xl p-4 transition-transform duration-300 hover:-translate-y-1">
                    <div className="text-3xl font-extrabold text-gradient-gold mb-1">
                      <Counter value={stat.value} suffix={stat.suffix} />
                    </div>
                    <div className="text-navy-300 text-sm">{stat.label}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
