import { useReveal } from '@/hooks/useReveal';
import { useI18n } from '@/i18n';
import SectionHeader from '@/components/SectionHeader';
import { Link } from 'react-router-dom';
import { Utensils, Coffee, Building2, ShoppingBag, ArrowUpRight, Sparkles } from 'lucide-react';

export default function ActivitiesSection() {
  const { t } = useI18n();
  const { ref, revealed } = useReveal();

  const activityCards = [
    {
      to: '/restaurant-website-mansoura',
      icon: Utensils,
      titleKey: 'activities.restaurant_title',
      descKey: 'activities.restaurant_desc',
      accentColor: 'from-amber-500/20 to-orange-500/10',
      iconBg: 'bg-amber-500/15 text-amber-400 group-hover:bg-amber-500/25',
      borderHover: 'hover:border-amber-500/40',
    },
    {
      to: '/cafe-website-mansoura',
      icon: Coffee,
      titleKey: 'activities.cafe_title',
      descKey: 'activities.cafe_desc',
      accentColor: 'from-yellow-500/20 to-amber-500/10',
      iconBg: 'bg-yellow-500/15 text-yellow-400 group-hover:bg-yellow-500/25',
      borderHover: 'hover:border-yellow-500/40',
    },
    {
      to: '/mall-website-mansoura',
      icon: Building2,
      titleKey: 'activities.mall_title',
      descKey: 'activities.mall_desc',
      accentColor: 'from-blue-500/20 to-indigo-500/10',
      iconBg: 'bg-blue-500/15 text-blue-400 group-hover:bg-blue-500/25',
      borderHover: 'hover:border-blue-500/40',
    },
    {
      to: '/ecommerce-website-mansoura',
      icon: ShoppingBag,
      titleKey: 'activities.ecommerce_title',
      descKey: 'activities.ecommerce_desc',
      accentColor: 'from-emerald-500/20 to-teal-500/10',
      iconBg: 'bg-emerald-500/15 text-emerald-400 group-hover:bg-emerald-500/25',
      borderHover: 'hover:border-emerald-500/40',
    },
  ];

  return (
    <section id="activities" className="py-20 lg:py-28 bg-navy-950/40 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          badge={t('activities.badge')}
          title={t('activities.title')}
          highlight={t('activities.highlight')}
          subtitle={t('activities.subtitle')}
        />

        {/* 4 Mansoura Activity Link Cards */}
        <div ref={ref} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {activityCards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <div
                key={card.to}
                className={`reveal ${revealed ? 'revealed' : ''}`}
                style={revealed ? undefined : { transitionDelay: `${idx * 80}ms` }}
              >
                <Link
                  to={card.to}
                  className={`group relative glass-card rounded-2xl p-6 transition-all duration-300 hover:-translate-y-2 glow-gold-hover h-full flex flex-col justify-between border border-navy-700/50 ${card.borderHover} block`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 ${card.iconBg} shadow-inner`}>
                        <Icon size={24} />
                      </div>
                      <div className="w-8 h-8 rounded-full bg-navy-800/80 group-hover:bg-gold-500/20 text-navy-400 group-hover:text-gold-300 flex items-center justify-center transition-colors">
                        <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:group-hover:-translate-x-0.5" />
                      </div>
                    </div>

                    <h3 className="text-lg font-bold text-navy-50 mb-3 group-hover:text-gold-300 transition-colors leading-snug">
                      {t(card.titleKey)}
                    </h3>

                    <p className="text-navy-300 text-xs sm:text-sm leading-relaxed mb-6">
                      {t(card.descKey)}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-navy-700/40 flex items-center gap-1.5 text-xs font-bold text-gold-400 group-hover:text-gold-300 transition-colors">
                    <span>{t('activities.explore_link')}</span>
                    <ArrowUpRight size={14} className="rtl:rotate-180" />
                  </div>
                </Link>
              </div>
            );
          })}
        </div>

        {/* Showcase Prototypes Callout Card */}
        <div className={`reveal ${revealed ? 'revealed' : ''}`}>
          <div className="glass-card p-6 sm:p-8 rounded-3xl border border-gold-500/30 flex flex-col md:flex-row items-center justify-between gap-6 bg-gradient-to-r from-gold-500/10 via-navy-900 to-navy-850 shadow-xl">
            <div className="flex items-center gap-4 text-center md:text-start">
              <div className="w-14 h-14 rounded-2xl bg-gold-500/15 border border-gold-500/30 text-gold-400 flex items-center justify-center shrink-0 hidden sm:flex">
                <Sparkles size={28} />
              </div>
              <div>
                <h4 className="text-lg sm:text-xl font-extrabold text-navy-50 mb-1.5">
                  {t('activities.showcase_cta_title')}
                </h4>
                <p className="text-navy-300 text-xs sm:text-sm leading-relaxed max-w-2xl">
                  {t('activities.showcase_cta_desc')}
                </p>
              </div>
            </div>

            <Link
              to="/showcase"
              className="inline-flex items-center gap-2 bg-gold-500 hover:bg-gold-400 text-navy-950 font-extrabold px-6 py-3.5 rounded-xl transition-all duration-300 hover:scale-105 glow-gold-hover text-sm shrink-0 shadow-lg shadow-gold-500/20"
            >
              <Sparkles size={16} />
              <span>{t('activities.showcase_cta_btn')}</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

