import fs from 'fs';
import path from 'path';
import esbuild from 'esbuild';

const SITE_URL = 'https://clickzoon.com';

function loadArabicDictionary() {
  const arPath = path.resolve('src/i18n/ar.json');
  return JSON.parse(fs.readFileSync(arPath, 'utf8'));
}

async function loadLandingPages() {
  const tsFile = path.resolve('src/data/landingPages.ts');
  const transformed = esbuild.buildSync({
    entryPoints: [tsFile],
    write: false,
    format: 'esm',
    bundle: false,
  });
  const code = transformed.outputFiles[0].text;
  const base64 = Buffer.from(code).toString('base64');
  const mod = await import(`data:text/javascript;base64,${base64}`);
  return mod.landingPages;
}

function injectRootContent(html, bodyHtml) {
  const rootOpen = '<div id="root">';
  const rootIdx = html.indexOf(rootOpen);
  if (rootIdx === -1) {
    throw new Error('Could not find <div id="root"> in HTML template');
  }
  const noscriptIdx = html.indexOf('<noscript>', rootIdx);
  if (noscriptIdx === -1) {
    return html.replace(/<div id="root">[\s\S]*?<\/div>\s*<\/div>/, `<div id="root">\n${bodyHtml.trim()}\n    </div>`);
  }
  const beforeNoscript = html.slice(rootIdx, noscriptIdx);
  const lastDivIdx = beforeNoscript.lastIndexOf('</div>');
  const fullRootEnd = rootIdx + lastDivIdx + '</div>'.length;

  return html.slice(0, rootIdx) + `<div id="root">\n${bodyHtml.trim()}\n    </div>` + html.slice(fullRootEnd);
}

function generateHomeHtml(ar) {
  const whatsappUrl = 'https://wa.me/201020095059?text=' + encodeURIComponent(ar.common?.request_free_demo || 'السلام عليكم، عايز أطلب ديمو مجاني');

  return `
    <div class="min-h-screen bg-navy-900 text-navy-50 font-cairo" dir="rtl">
      <!-- Top Promo Bar -->
      <div class="bg-gold-500 text-navy-900 text-center py-2 text-xs sm:text-sm font-semibold px-4">
        <span>${ar.hero.badge} </span>
        <a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" class="underline ms-1 text-navy-950 font-bold">
          ${ar.common.order_now}
        </a>
      </div>

      <!-- Header / Nav -->
      <header class="sticky top-0 z-50 bg-navy-900/90 backdrop-blur-md border-b border-navy-700/40">
        <nav class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-20 flex items-center justify-between" aria-label="${ar.nav.main_nav || 'التنقل الرئيسي'}">
          <a href="/" class="flex items-center gap-2.5">
            <span class="text-2xl font-extrabold text-gradient-gold">CZ</span>
            <span class="text-lg font-bold text-navy-50">Click Zoon</span>
          </a>
          <ul class="hidden xl:flex items-center gap-5 text-sm font-semibold text-navy-100">
            <li><a href="/#home" class="hover:text-gold-300 transition-colors">${ar.nav.home}</a></li>
            <li><a href="/#activities" class="hover:text-gold-300 transition-colors">${ar.nav.activities}</a></li>
            <li><a href="/#services" class="hover:text-gold-300 transition-colors">${ar.nav.services}</a></li>
            <li><a href="/#pricing" class="hover:text-gold-300 transition-colors">${ar.nav.pricing}</a></li>
            <li><a href="/showcase" class="hover:text-gold-300 transition-colors">${ar.nav.showcase}</a></li>
            <li><a href="/#faq" class="hover:text-gold-300 transition-colors">${ar.nav.faq}</a></li>
            <li><a href="/#contact" class="hover:text-gold-300 transition-colors">${ar.nav.contact}</a></li>
          </ul>
          <div class="flex items-center gap-3">
            <a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold px-5 py-2.5 rounded-xl text-sm transition-all shadow-md shadow-gold-500/20">
              ${ar.common.request_free_demo}
            </a>
          </div>
        </nav>
      </header>

      <main id="main">
        <!-- Hero Section -->
        <section id="home" class="relative py-16 sm:py-20 lg:py-28 text-center overflow-hidden">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="inline-flex items-center gap-2 bg-gold-500/10 border border-gold-500/30 rounded-full px-4 py-2 mb-8 text-gold-300 text-sm font-semibold">
              <span>${ar.hero.badge}</span>
            </div>
            <h1 class="text-3xl sm:text-5xl lg:text-6xl font-extrabold leading-tight text-navy-50 mb-7">
              <span>${ar.hero.title_prefix}</span>
              <span class="text-gradient-gold"> ${ar.hero.word_fallback || 'مشروعك'} </span>
              <span class="block text-gradient-gold mt-2">${ar.hero.title_highlight}</span>
            </h1>
            <p class="text-lg sm:text-xl text-navy-200 max-w-3xl mx-auto leading-relaxed mb-10">
              ${ar.hero.description}
            </p>
            <div class="flex flex-wrap items-center justify-center gap-4">
              <a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" class="bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold px-8 py-4 rounded-xl text-base shadow-lg shadow-gold-500/25 transition-all">
                ${ar.hero.cta_primary}
              </a>
              <a href="#pricing" class="border border-navy-600 hover:border-gold-500/50 text-navy-100 hover:text-gold-300 font-bold px-8 py-4 rounded-xl text-base transition-all bg-navy-800/40">
                ${ar.hero.cta_secondary}
              </a>
            </div>
          </div>
        </section>

        <!-- Activities Section (خدماتنا حسب نشاطك) -->
        <section id="activities" class="py-20 lg:py-28 bg-navy-950/40 relative">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-16">
              <span class="inline-block px-4 py-1.5 rounded-full bg-gold-500/15 border border-gold-500/30 text-gold-300 text-xs sm:text-sm font-bold mb-4">
                ${ar.activities.badge}
              </span>
              <h2 class="text-3xl lg:text-4xl font-extrabold text-navy-50 mb-4">
                ${ar.activities.title} <span class="text-gradient-gold">${ar.activities.highlight}</span>
              </h2>
              <p class="text-navy-300 text-base sm:text-lg max-w-3xl mx-auto leading-relaxed">
                ${ar.activities.subtitle}
              </p>
            </div>

            <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
              <!-- Restaurant -->
              <div class="glass-card rounded-2xl p-6 border border-navy-700/50 hover:border-gold-500/40 transition-all flex flex-col justify-between">
                <div>
                  <h3 class="text-lg font-bold text-navy-50 mb-3 leading-snug">
                    <a href="/restaurant-website-mansoura" class="hover:text-gold-300 transition-colors">
                      ${ar.activities.restaurant_title}
                    </a>
                  </h3>
                  <p class="text-navy-300 text-xs sm:text-sm leading-relaxed mb-6">
                    ${ar.activities.restaurant_desc}
                  </p>
                </div>
                <div class="pt-4 border-t border-navy-700/40">
                  <a href="/restaurant-website-mansoura" class="text-xs font-bold text-gold-400 hover:text-gold-300 transition-colors inline-flex items-center gap-1">
                    <span>${ar.activities.explore_link}</span> &larr;
                  </a>
                </div>
              </div>

              <!-- Cafe -->
              <div class="glass-card rounded-2xl p-6 border border-navy-700/50 hover:border-gold-500/40 transition-all flex flex-col justify-between">
                <div>
                  <h3 class="text-lg font-bold text-navy-50 mb-3 leading-snug">
                    <a href="/cafe-website-mansoura" class="hover:text-gold-300 transition-colors">
                      ${ar.activities.cafe_title}
                    </a>
                  </h3>
                  <p class="text-navy-300 text-xs sm:text-sm leading-relaxed mb-6">
                    ${ar.activities.cafe_desc}
                  </p>
                </div>
                <div class="pt-4 border-t border-navy-700/40">
                  <a href="/cafe-website-mansoura" class="text-xs font-bold text-gold-400 hover:text-gold-300 transition-colors inline-flex items-center gap-1">
                    <span>${ar.activities.explore_link}</span> &larr;
                  </a>
                </div>
              </div>

              <!-- Mall -->
              <div class="glass-card rounded-2xl p-6 border border-navy-700/50 hover:border-gold-500/40 transition-all flex flex-col justify-between">
                <div>
                  <h3 class="text-lg font-bold text-navy-50 mb-3 leading-snug">
                    <a href="/mall-website-mansoura" class="hover:text-gold-300 transition-colors">
                      ${ar.activities.mall_title}
                    </a>
                  </h3>
                  <p class="text-navy-300 text-xs sm:text-sm leading-relaxed mb-6">
                    ${ar.activities.mall_desc}
                  </p>
                </div>
                <div class="pt-4 border-t border-navy-700/40">
                  <a href="/mall-website-mansoura" class="text-xs font-bold text-gold-400 hover:text-gold-300 transition-colors inline-flex items-center gap-1">
                    <span>${ar.activities.explore_link}</span> &larr;
                  </a>
                </div>
              </div>

              <!-- Ecommerce -->
              <div class="glass-card rounded-2xl p-6 border border-navy-700/50 hover:border-gold-500/40 transition-all flex flex-col justify-between">
                <div>
                  <h3 class="text-lg font-bold text-navy-50 mb-3 leading-snug">
                    <a href="/ecommerce-website-mansoura" class="hover:text-gold-300 transition-colors">
                      ${ar.activities.ecommerce_title}
                    </a>
                  </h3>
                  <p class="text-navy-300 text-xs sm:text-sm leading-relaxed mb-6">
                    ${ar.activities.ecommerce_desc}
                  </p>
                </div>
                <div class="pt-4 border-t border-navy-700/40">
                  <a href="/ecommerce-website-mansoura" class="text-xs font-bold text-gold-400 hover:text-gold-300 transition-colors inline-flex items-center gap-1">
                    <span>${ar.activities.explore_link}</span> &larr;
                  </a>
                </div>
              </div>
            </div>

            <!-- Showcase Callout -->
            <div class="glass-card p-6 sm:p-8 rounded-3xl border border-gold-500/30 flex flex-col md:flex-row items-center justify-between gap-6 bg-gradient-to-r from-gold-500/10 via-navy-900 to-navy-850 shadow-xl">
              <div>
                <h4 class="text-lg sm:text-xl font-extrabold text-navy-50 mb-1.5">
                  ${ar.activities.showcase_cta_title}
                </h4>
                <p class="text-navy-300 text-xs sm:text-sm leading-relaxed max-w-2xl">
                  ${ar.activities.showcase_cta_desc}
                </p>
              </div>
              <a href="/showcase" class="inline-flex items-center gap-2 bg-gold-500 hover:bg-gold-400 text-navy-950 font-extrabold px-6 py-3.5 rounded-xl transition-all text-sm shrink-0 shadow-lg shadow-gold-500/20">
                ${ar.activities.showcase_cta_btn}
              </a>
            </div>
          </div>
        </section>

        <!-- Services Section -->
        <section id="services" class="py-20 lg:py-28">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-16">
              <span class="inline-block px-4 py-1.5 rounded-full bg-gold-500/15 border border-gold-500/30 text-gold-300 text-xs sm:text-sm font-bold mb-4">
                ${ar.services.badge}
              </span>
              <h2 class="text-3xl lg:text-4xl font-extrabold text-navy-50 mb-4">
                ${ar.services.title} <span class="text-gradient-gold">${ar.services.highlight}</span>
              </h2>
              <p class="text-navy-300 text-base sm:text-lg max-w-3xl mx-auto leading-relaxed">
                ${ar.services.subtitle}
              </p>
            </div>

            <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <div class="glass-card rounded-2xl p-7 border border-navy-700/50">
                <h3 class="text-xl font-bold text-navy-50 mb-3">${ar.services.website_development}</h3>
                <p class="text-navy-300 text-sm leading-relaxed">${ar.services.website_desc}</p>
              </div>
              <div class="glass-card rounded-2xl p-7 border border-navy-700/50">
                <h3 class="text-xl font-bold text-navy-50 mb-3">${ar.services.ecommerce}</h3>
                <p class="text-navy-300 text-sm leading-relaxed">${ar.services.ecommerce_desc}</p>
              </div>
              <div class="glass-card rounded-2xl p-7 border border-navy-700/50">
                <h3 class="text-xl font-bold text-navy-50 mb-3">${ar.services.qr_menu}</h3>
                <p class="text-navy-300 text-sm leading-relaxed">${ar.services.qr_menu_desc}</p>
              </div>
              <div class="glass-card rounded-2xl p-7 border border-navy-700/50">
                <h3 class="text-xl font-bold text-navy-50 mb-3">${ar.services.seo_ready}</h3>
                <p class="text-navy-300 text-sm leading-relaxed">${ar.services.seo_ready_desc}</p>
              </div>
              <div class="glass-card rounded-2xl p-7 border border-navy-700/50">
                <h3 class="text-xl font-bold text-navy-50 mb-3">${ar.services.speed_optimization}</h3>
                <p class="text-navy-300 text-sm leading-relaxed">${ar.services.speed_optimization_desc}</p>
              </div>
              <div class="glass-card rounded-2xl p-7 border border-navy-700/50">
                <h3 class="text-xl font-bold text-navy-50 mb-3">${ar.services.continuous_support}</h3>
                <p class="text-navy-300 text-sm leading-relaxed">${ar.services.continuous_support_desc}</p>
              </div>
            </div>
          </div>
        </section>

        <!-- Pricing Section -->
        <section id="pricing" class="py-20 lg:py-28 bg-navy-950/50 relative">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-16">
              <span class="inline-block px-4 py-1.5 rounded-full bg-gold-500/15 border border-gold-500/30 text-gold-300 text-xs sm:text-sm font-bold mb-4">
                ${ar.pricing.badge}
              </span>
              <h2 class="text-3xl lg:text-4xl font-extrabold text-navy-50 mb-4">
                ${ar.pricing.title} <span class="text-gradient-gold">${ar.pricing.highlight}</span>
              </h2>
              <p class="text-navy-300 text-base sm:text-lg max-w-3xl mx-auto leading-relaxed">
                ${ar.pricing.subtitle}
              </p>
            </div>

            <div class="grid md:grid-cols-3 gap-6 lg:gap-8 max-w-6xl mx-auto items-stretch mb-12">
              <!-- Basic -->
              <div class="glass-card rounded-2xl p-8 border border-navy-700/40 flex flex-col justify-between">
                <div>
                  <h3 class="text-2xl font-extrabold text-navy-50 mb-1 text-center">${ar.pricing.plan_basic}</h3>
                  <p class="text-navy-300 text-sm text-center mb-6">${ar.pricing.plan_basic_tagline}</p>
                  <ul class="space-y-3 mb-8 text-sm text-navy-200">
                    <li class="flex items-start gap-2"><span>✓</span><span>${ar.pricing.feat_pages_basic}</span></li>
                    <li class="flex items-start gap-2"><span>✓</span><span>${ar.pricing.feat_responsive}</span></li>
                    <li class="flex items-start gap-2"><span>✓</span><span>${ar.pricing.feat_domain}</span></li>
                    <li class="flex items-start gap-2"><span>✓</span><span>${ar.pricing.feat_ssl}</span></li>
                    <li class="flex items-start gap-2"><span>✓</span><span>${ar.pricing.feat_demo}</span></li>
                  </ul>
                </div>
                <a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" class="w-full text-center font-bold px-6 py-3.5 rounded-xl bg-navy-700/60 hover:bg-navy-700 text-navy-50 border border-navy-600 block transition-all">
                  ${ar.pricing.cta}
                </a>
              </div>

              <!-- Pro (Highlighted) -->
              <div class="rounded-2xl p-8 bg-gradient-to-b from-gold-500/15 via-navy-800/80 to-navy-900/90 border-2 border-gold-500/60 shadow-2xl flex flex-col justify-between md:scale-105">
                <div>
                  <div class="text-center mb-4">
                    <span class="bg-gold-500 text-navy-900 text-xs font-bold px-3 py-1 rounded-full">${ar.pricing.most_popular}</span>
                  </div>
                  <h3 class="text-2xl font-extrabold text-navy-50 mb-1 text-center">${ar.pricing.plan_pro}</h3>
                  <p class="text-navy-300 text-sm text-center mb-6">${ar.pricing.plan_pro_tagline}</p>
                  <ul class="space-y-3 mb-8 text-sm text-navy-200">
                    <li class="flex items-start gap-2"><span>✓</span><span>${ar.pricing.feat_pages_pro}</span></li>
                    <li class="flex items-start gap-2"><span>✓</span><span>${ar.pricing.feat_responsive}</span></li>
                    <li class="flex items-start gap-2"><span>✓</span><span>${ar.pricing.feat_domain}</span></li>
                    <li class="flex items-start gap-2"><span>✓</span><span>${ar.pricing.feat_ssl}</span></li>
                    <li class="flex items-start gap-2"><span>✓</span><span>${ar.pricing.feat_menu}</span></li>
                    <li class="flex items-start gap-2"><span>✓</span><span>${ar.pricing.feat_seo_pro}</span></li>
                    <li class="flex items-start gap-2"><span>✓</span><span>${ar.pricing.feat_support_pro}</span></li>
                    <li class="flex items-start gap-2"><span>✓</span><span>${ar.pricing.feat_demo}</span></li>
                  </ul>
                </div>
                <a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" class="w-full text-center font-bold px-6 py-3.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-navy-900 shadow-md shadow-gold-500/30 block transition-all">
                  ${ar.pricing.cta}
                </a>
              </div>

              <!-- E-commerce -->
              <div class="glass-card rounded-2xl p-8 border border-navy-700/40 flex flex-col justify-between">
                <div>
                  <h3 class="text-2xl font-extrabold text-navy-50 mb-1 text-center">${ar.pricing.plan_ecommerce}</h3>
                  <p class="text-navy-300 text-sm text-center mb-6">${ar.pricing.plan_ecommerce_tagline}</p>
                  <ul class="space-y-3 mb-8 text-sm text-navy-200">
                    <li class="flex items-start gap-2"><span>✓</span><span>${ar.pricing.feat_pages_ecom}</span></li>
                    <li class="flex items-start gap-2"><span>✓</span><span>${ar.pricing.feat_payment}</span></li>
                    <li class="flex items-start gap-2"><span>✓</span><span>${ar.pricing.feat_shipping}</span></li>
                    <li class="flex items-start gap-2"><span>✓</span><span>${ar.pricing.feat_dashboard}</span></li>
                    <li class="flex items-start gap-2"><span>✓</span><span>${ar.pricing.feat_seo_ecom}</span></li>
                    <li class="flex items-start gap-2"><span>✓</span><span>${ar.pricing.feat_support_ecom}</span></li>
                    <li class="flex items-start gap-2"><span>✓</span><span>${ar.pricing.feat_demo}</span></li>
                  </ul>
                </div>
                <a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" class="w-full text-center font-bold px-6 py-3.5 rounded-xl bg-navy-700/60 hover:bg-navy-700 text-navy-50 border border-navy-600 block transition-all">
                  ${ar.pricing.cta}
                </a>
              </div>
            </div>
          </div>
        </section>

        <!-- About Us Section -->
        <section id="about" class="py-20 lg:py-28">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
            <div class="inline-block text-gold-400 text-sm font-bold mb-3 tracking-wider">
              ${ar.about_us.badge}
            </div>
            <h2 class="text-3xl lg:text-4xl font-extrabold text-navy-50 mb-4">
              <span class="text-gradient-gold">${ar.about_us.title_prefix}</span> — ${ar.about_us.title_suffix}
            </h2>
            <div class="inline-flex flex-wrap items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-gold-500/10 border border-gold-500/30 text-gold-300 text-xs sm:text-sm font-semibold mb-6">
              <span>${ar.about_us.founder_name}</span>
              <span>•</span>
              <span>${ar.about_us.founder_title}</span>
              <span>•</span>
              <span>${ar.about_us.experience_badge}</span>
            </div>
            <p class="text-navy-200 text-base sm:text-lg leading-relaxed mb-8">
              ${ar.about_us.description}
            </p>
          </div>
        </section>

        <!-- FAQ Section -->
        <section id="faq" class="py-20 lg:py-28">
          <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-16">
              <span class="inline-block px-4 py-1.5 rounded-full bg-gold-500/15 border border-gold-500/30 text-gold-300 text-xs sm:text-sm font-bold mb-4">
                ${ar.faq.badge}
              </span>
              <h2 class="text-3xl lg:text-4xl font-extrabold text-navy-50 mb-4">
                ${ar.faq.title} <span class="text-gradient-gold">${ar.faq.highlight}</span>
              </h2>
              <p class="text-navy-300 text-base sm:text-lg max-w-3xl mx-auto leading-relaxed">
                ${ar.faq.subtitle}
              </p>
            </div>

            <div class="space-y-4">
              <div class="glass-card rounded-xl p-5 border border-navy-700/40">
                <h3 class="text-navy-50 font-bold text-base sm:text-lg mb-2">${ar.faq.q1}</h3>
                <p class="text-navy-300 text-sm sm:text-base leading-relaxed border-t border-navy-700/30 pt-2">${ar.faq.a1}</p>
              </div>
              <div class="glass-card rounded-xl p-5 border border-navy-700/40">
                <h3 class="text-navy-50 font-bold text-base sm:text-lg mb-2">${ar.faq.q2}</h3>
                <p class="text-navy-300 text-sm sm:text-base leading-relaxed border-t border-navy-700/30 pt-2">${ar.faq.a2}</p>
              </div>
              <div class="glass-card rounded-xl p-5 border border-navy-700/40">
                <h3 class="text-navy-50 font-bold text-base sm:text-lg mb-2">${ar.faq.q3}</h3>
                <p class="text-navy-300 text-sm sm:text-base leading-relaxed border-t border-navy-700/30 pt-2">${ar.faq.a3}</p>
              </div>
              <div class="glass-card rounded-xl p-5 border border-navy-700/40">
                <h3 class="text-navy-50 font-bold text-base sm:text-lg mb-2">${ar.faq.q4}</h3>
                <p class="text-navy-300 text-sm sm:text-base leading-relaxed border-t border-navy-700/30 pt-2">${ar.faq.a4}</p>
              </div>
              <div class="glass-card rounded-xl p-5 border border-navy-700/40">
                <h3 class="text-navy-50 font-bold text-base sm:text-lg mb-2">${ar.faq.q5}</h3>
                <p class="text-navy-300 text-sm sm:text-base leading-relaxed border-t border-navy-700/30 pt-2">${ar.faq.a5}</p>
              </div>
              <div class="glass-card rounded-xl p-5 border border-navy-700/40">
                <h3 class="text-navy-50 font-bold text-base sm:text-lg mb-2">${ar.faq.q6}</h3>
                <p class="text-navy-300 text-sm sm:text-base leading-relaxed border-t border-navy-700/30 pt-2">${ar.faq.a6}</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <!-- Footer -->
      <footer class="bg-navy-950 border-t border-navy-700/30 py-14">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <span class="text-2xl font-extrabold text-gradient-gold">CZ</span>
            <span class="text-lg font-bold text-navy-50"> Click Zoon</span>
            <p class="text-navy-300 text-sm leading-relaxed mt-4 mb-6">${ar.footer.bio}</p>
          </div>
          <div>
            <h3 class="text-navy-50 font-bold mb-4">${ar.footer.quick_links}</h3>
            <ul class="space-y-2 text-sm text-navy-300">
              <li><a href="/#home" class="hover:text-gold-400">${ar.nav.home}</a></li>
              <li><a href="/#activities" class="hover:text-gold-400">${ar.nav.activities}</a></li>
              <li><a href="/#services" class="hover:text-gold-400">${ar.nav.services}</a></li>
              <li><a href="/#pricing" class="hover:text-gold-400">${ar.nav.pricing}</a></li>
              <li><a href="/showcase" class="hover:text-gold-400">${ar.nav.showcase}</a></li>
              <li><a href="/#faq" class="hover:text-gold-400">${ar.nav.faq}</a></li>
              <li><a href="/#contact" class="hover:text-gold-400">${ar.nav.contact}</a></li>
            </ul>
          </div>
          <div>
            <h3 class="text-navy-50 font-bold mb-4">${ar.footer.mansoura_services}</h3>
            <ul class="space-y-2 text-sm text-navy-300">
              <li><a href="/restaurant-website-mansoura" class="hover:text-gold-400">${ar.footer.mansoura_restaurant}</a></li>
              <li><a href="/cafe-website-mansoura" class="hover:text-gold-400">${ar.footer.mansoura_cafe}</a></li>
              <li><a href="/mall-website-mansoura" class="hover:text-gold-400">${ar.footer.mansoura_mall}</a></li>
              <li><a href="/ecommerce-website-mansoura" class="hover:text-gold-400">${ar.footer.mansoura_ecommerce}</a></li>
            </ul>
          </div>
          <div>
            <h3 class="text-navy-50 font-bold mb-4">${ar.footer.contact_us}</h3>
            <ul class="space-y-2 text-sm text-navy-300">
              <li><a href="tel:01020095059" class="hover:text-gold-400">01020095059</a></li>
              <li><a href="mailto:clickzoon30@gmail.com" class="hover:text-gold-400">clickzoon30@gmail.com</a></li>
              <li><a href="/privacy" class="hover:text-gold-400">${ar.footer.privacy_policy}</a></li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  `;
}

export async function prerenderRoutes() {
  console.log('=== Starting Deterministic Vercel-Compatible Prerender ===');
  const templatePath = path.resolve('dist/index.html');
  if (!fs.existsSync(templatePath)) {
    console.error('❌ Prerender Error: dist/index.html does not exist. Run vite build first.');
    process.exit(1);
  }

  const baseHtml = fs.readFileSync(templatePath, 'utf8');
  const landingPages = await loadLandingPages();
  const ar = loadArabicDictionary();

  // List of routes to prerender
  const routes = [
    {
      slug: '',
      title: 'Click Zoon | تصميم وتطوير المواقع والمتاجر الإلكترونية',
      description: ar.hero.description,
      h1: `${ar.hero.title_prefix} ${ar.hero.title_highlight}`,
      bodyHtml: generateHomeHtml(ar),
    },
    {
      slug: 'privacy',
      title: 'سياسة الخصوصية | Click Zoon',
      description: 'سياسة خصوصية Click Zoon: نلتزم بحماية بياناتك الشخصية وبيانات نشاطك التجاري بأعلى معايير الأمان والشفافية.',
      h1: 'سياسة الخصوصية وحماية البيانات',
      bodyHtml: `
        <main class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-navy-50">
          <h1 class="text-3xl lg:text-4xl font-extrabold mb-6">سياسة الخصوصية <span class="text-gradient-gold">Click Zoon</span></h1>
          <div class="space-y-6 text-navy-200 leading-relaxed">
            <section><h2 class="text-xl font-bold text-navy-50 mb-2">1. جمع البيانات</h2><p>نجمع البيانات الأساسية التي تقدمها طواعية عند طلب ديمو تجريبي أو التواصل معنا (الاسم، رقم الهاتف، نوع النشاط التجاري).</p></section>
            <section><h2 class="text-xl font-bold text-navy-50 mb-2">2. استخدام البيانات</h2><p>تُستخدم بياناتك فقط للتواصل المباشر معك بخصوص مشروعك وبناء نموذج الديمو، ولا يتم بيع أو مشاركة بياناتك مع أي طرف ثالث.</p></section>
            <section><h2 class="text-xl font-bold text-navy-50 mb-2">3. ملفات تعريف الارتباط والتحليلات</h2><p>نستخدم ملفات تعريف ارتباط مجهولة الهوية عبر Google Analytics بعد موافقتك الصريحة لتحسين أداء وسرعة الموقع.</p></section>
          </div>
        </main>`,
    },
    ...Object.values(landingPages).map((p) => ({
      slug: p.slug,
      title: `${p.metaTitle} | Click Zoon`,
      description: p.metaDescription,
      h1: p.h1,
      pageData: p,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: p.h1,
          description: p.metaDescription,
          provider: {
            '@type': 'ProfessionalService',
            name: 'Click Zoon',
            url: `${SITE_URL}/`,
            telephone: '+201020095059',
          },
          areaServed: {
            '@type': 'AdministrativeArea',
            name: 'المنصورة والدقهلية',
          },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: p.faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: f.a,
            },
          })),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'الرئيسية',
              item: `${SITE_URL}/`,
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: p.badge,
              item: `${SITE_URL}/${p.slug}`,
            },
          ],
        },
      ],
      bodyHtml: `
        <main class="min-h-screen bg-navy-900 text-navy-50 pt-28 pb-20">
          <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <header class="text-center mb-16">
              <span class="inline-block px-4 py-1.5 rounded-full bg-gold-500/15 border border-gold-500/30 text-gold-300 text-xs sm:text-sm font-bold mb-6">${p.badge}</span>
              <h1 class="text-3xl sm:text-4xl lg:text-5xl font-black mb-6 leading-tight">${p.h1}</h1>
              <p class="text-lg sm:text-xl text-navy-200 max-w-3xl mx-auto leading-relaxed">${p.heroSubtitle}</p>
            </header>
            <section class="mb-20">
              <h2 class="text-2xl sm:text-3xl font-extrabold text-center mb-10">${p.painPointsTitle}</h2>
              <div class="grid md:grid-cols-3 gap-6">
                ${p.painPoints.map((item) => `<div class="glass-card p-6 rounded-2xl border border-red-500/20"><h3 class="text-lg font-bold text-red-300 mb-2">${item.title}</h3><p class="text-sm text-navy-200 leading-relaxed">${item.desc}</p></div>`).join('')}
              </div>
            </section>
            <section class="mb-20">
              <h2 class="text-2xl sm:text-3xl font-extrabold text-center mb-10">${p.solutionsTitle}</h2>
              <div class="grid md:grid-cols-2 gap-6">
                ${p.solutions.map((item) => `<div class="glass-card p-6 rounded-2xl border border-gold-500/20"><h3 class="text-lg font-bold text-gold-300 mb-2">${item.title}</h3><p class="text-sm text-navy-200 leading-relaxed">${item.desc}</p></div>`).join('')}
              </div>
            </section>
            <section class="mb-20">
              <h2 class="text-2xl sm:text-3xl font-extrabold text-center mb-10">الأسئلة الشائعة</h2>
              <div class="space-y-4 max-w-3xl mx-auto">
                ${p.faqs.map((f) => `<div class="glass-card p-6 rounded-2xl border border-navy-700"><h3 class="font-bold text-navy-50 mb-2">${f.q}</h3><p class="text-sm text-navy-300 leading-relaxed">${f.a}</p></div>`).join('')}
              </div>
            </section>
            <section class="text-center glass-card p-10 rounded-3xl border border-gold-500/30">
              <h2 class="text-2xl sm:text-3xl font-extrabold text-navy-50 mb-4">${p.ctaHeading}</h2>
              <p class="text-navy-300 max-w-2xl mx-auto mb-8">${p.ctaText}</p>
            </section>
          </div>
        </main>`,
    })),
  ];

  try {
    for (const r of routes) {
      console.log(`Prerendering route: /${r.slug}`);
      let html = baseHtml;

      // 1. Replace Title
      if (r.title) {
        html = html.replace(/<title>.*?<\/title>/s, `<title>${r.title}</title>`);
      }

      // 2. Replace Meta Description
      if (r.description) {
        html = html.replace(
          /<meta name="description" content=".*?" \/>/s,
          `<meta name="description" content="${r.description}" />`
        );
      }

      // 3. Replace Canonical
      const canonicalUrl = r.slug ? `${SITE_URL}/${r.slug}` : `${SITE_URL}/`;
      html = html.replace(
        /<link rel="canonical" href=".*?" \/>/s,
        `<link rel="canonical" href="${canonicalUrl}" />`
      );

      // 4. Replace OpenGraph
      if (r.title) {
        html = html.replace(/<meta property="og:title" content=".*?" \/>/s, `<meta property="og:title" content="${r.title}" />`);
        html = html.replace(/<meta name="twitter:title" content=".*?" \/>/s, `<meta name="twitter:title" content="${r.title}" />`);
      }
      if (r.description) {
        html = html.replace(/<meta property="og:description" content=".*?" \/>/s, `<meta property="og:description" content="${r.description}" />`);
        html = html.replace(/<meta name="twitter:description" content=".*?" \/>/s, `<meta name="twitter:description" content="${r.description}" />`);
      }
      html = html.replace(/<meta property="og:url" content=".*?" \/>/s, `<meta property="og:url" content="${canonicalUrl}" />`);

      // 6. Inject specific JSON-LD schema if provided
      if (r.jsonLd) {
        const jsonLdSnippet = `<script type="application/ld+json">\n${JSON.stringify(r.jsonLd, null, 2)}\n</script>`;
        html = html.replace('</head>', `${jsonLdSnippet}\n</head>`);
      }

      // 7. Inject Semantic Static HTML inside <div id="root">
      if (r.bodyHtml) {
        html = injectRootContent(html, r.bodyHtml);
      }

      const outDir = r.slug ? path.resolve('dist', r.slug) : path.resolve('dist');
      if (!fs.existsSync(outDir)) {
        fs.mkdirSync(outDir, { recursive: true });
      }

      const outFile = r.slug ? path.join(outDir, 'index.html') : path.join(outDir, 'index.html');
      fs.writeFileSync(outFile, html, 'utf8');
      console.log(`Saved static HTML to ${outFile} (${(html.length / 1024).toFixed(1)} KB)`);
    }

    console.log('✅ Deterministic Prerender completed successfully for all routes.');
  } catch (err) {
    console.error('❌ Prerender execution failed:', err);
    process.exit(1);
  }
}

prerenderRoutes().catch((err) => {
  console.error('Prerender fatal:', err);
  process.exit(1);
});
