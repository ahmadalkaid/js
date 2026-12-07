/**
 * Alshiaka — Salla storefront entry point
 * Small page-aware loader; module settings travel with each module.
 * This URL remains fixed in Salla across all future publishes.
 */
window.__SHEYAKA_MANIFEST__ = {
  "product-colors": {
    "file": "modules/product-colors.32095ef1a846bf51.js"
  },
  "product-options": {
    "file": "modules/product-options.d077262f0812a075.js"
  },
  "build-your-look": {
    "file": "modules/build-your-look.053bf92682ad3892.js",
    "showOnCategoryIds": [
      "1617996248"
    ]
  },
  "category-filters": {
    "file": "modules/category-filters.a4672742bdd46918.js"
  },
  "mobile-header": {
    "file": "modules/mobile-header.5f374dc324d47ca0.js"
  },
  "nearest-branch": {
    "file": "modules/nearest-branch.138183143038e667.js",
    "showOn": "home",
    "branchesPage": "1146232250"
  },
  "product-whatsapp-cta": {
    "file": "modules/product-whatsapp-cta.a555baf5d6e6b045.js"
  },
  "bundle-widget": {
    "file": "modules/bundle-widget.0f83c8c98ba2d10f.js"
  },
  "product-reviews": {
    "file": "modules/product-reviews.d3d30be96f9107b3.js"
  },
  "product-faqs": {
    "file": "modules/product-faqs.5f4863067e19f7be.js"
  }
};
window.__SHEYAKA_LOAD_RULES__ = {"product-colors":{"pages":["product"]},"product-options":{"pages":["product"]},"build-your-look":{"pages":["category"],"onlyCategoryIdsSetting":"showOnCategoryIds"},"category-filters":{"pages":["category"]},"mobile-header":{"pages":["all"],"priority":"critical"},"nearest-branch":{"pages":["home"],"priority":"idle","showOnAllSetting":"showOn","pathSetting":"branchesPage","pathPrefix":"page-"},"product-whatsapp-cta":{"pages":["product"]},"bundle-widget":{"pages":["product"]},"product-reviews":{"pages":["product"],"priority":"idle"},"product-faqs":{"pages":["product"],"priority":"idle"}};
/**
 * Alshiaka storefront core: helpers shared by every storefront module.
 *
 * Published inside all.js, before the loader, so it is downloaded once per page and
 * is always defined before any module runs. Modules use it as window.Alshiaka.core.
 * Keep it small: every byte here is paid on every page.
 */
(function defineAlshiakaCore() {
	'use strict';

	const namespace = (window.Alshiaka = window.Alshiaka || {});
	if (namespace.core) return;

	const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

	/**
	 * Overwrite a module's defaults with the settings published for it
	 * (window.__SHEYAKA_CONFIGS__[slug]). With mergeI18n, published translations
	 * are merged over the default ones, so labels added later keep their defaults.
	 */
	function applyConfig(config, slug, mergeI18n) {
		const bag = window.__SHEYAKA_CONFIGS__;
		const remote = bag && bag[slug];
		if (!isObject(remote)) return config;
		Object.keys(remote).forEach(function (key) {
			if (mergeI18n && key === 'i18n') {
				if (isObject(remote.i18n)) config.i18n = Object.assign(config.i18n || {}, remote.i18n);
				return;
			}
			config[key] = remote[key];
		});
		return config;
	}

	function escapeHtml(value) {
		return String(value == null ? '' : value)
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;')
			.replace(/'/g, '&#39;');
	}

	/** 'ar' or 'en', from the lang attributes, then the text direction. */
	function detectLang() {
		const html = document.documentElement;
		const body = document.body;
		const lang =
			html.getAttribute('lang') || (body && body.getAttribute('lang')) || html.getAttribute('xml:lang') || '';
		if (/^ar/i.test(lang)) return 'ar';
		if (/^en/i.test(lang)) return 'en';
		const dir = html.getAttribute('dir') || (body && body.getAttribute('dir')) || '';
		return dir.toLowerCase() === 'ltr' ? 'en' : 'ar';
	}

	/** Text from a {ar, en} pair (or a plain string), with {{name}} placeholders filled from vars. */
	function translate(value, lang, vars) {
		let text = '';
		if (value && typeof value === 'object') text = value[lang] || value.ar || value.en || '';
		else text = value || '';
		if (vars) {
			Object.keys(vars).forEach(function (key) {
				text = text.replace(new RegExp('\\{\\{' + key + '\\}\\}', 'g'), vars[key]);
			});
		}
		return text;
	}

	/** Salla's page info (slug, id, ...) or null. */
	function pageInfo() {
		try {
			if (window.salla && salla.config && typeof salla.config.get === 'function') {
				return salla.config.get('page') || null;
			}
		} catch (e) {
			/* ignore */
		}
		return null;
	}

	/** True on a product detail page: Salla's page slug when known, else the /p<id> URL. */
	function isProductPage() {
		const page = pageInfo();
		if (page && page.slug) return page.slug === 'product.single';
		return /\/p\d+(?:\/|$|\?)/.test(window.location.pathname);
	}

	/** Add a <style> once; css may be a function so it is only built when needed. */
	function ensureStyle(id, css) {
		if (document.getElementById(id)) return;
		const style = document.createElement('style');
		style.id = id;
		style.textContent = typeof css === 'function' ? css() : css;
		document.head.appendChild(style);
	}

	/** Replace a <style> (moved to the end of <head>), for styles that depend on settings. */
	function replaceStyle(id, css) {
		const existing = document.getElementById(id);
		if (existing) existing.remove();
		const style = document.createElement('style');
		style.id = id;
		style.textContent = css;
		document.head.appendChild(style);
	}

	namespace.core = {
		applyConfig,
		escapeHtml,
		detectLang,
		translate,
		pageInfo,
		isProductPage,
		ensureStyle,
		replaceStyle,
	};
})();
/**
 * Alshiaka storefront loader (classic JavaScript, no framework).
 *
 * This file is included in scripts/all.js at publish time. The admin dashboard
 * provides window.__SHEYAKA_MANIFEST__ and window.__SHEYAKA_LOAD_RULES__ beforehand.
 * No category IDs or product option values are hardcoded in the dispatcher.
 *
 * Modules are plain scripts, loaded only on relevant pages. The module filenames
 * include a content hash, so unchanged modules remain cached across publishes.
 */
(function startAlshiaka() {
	'use strict';

	if (window.__SHEYAKA_LOADER__) return;

	const entry = document.currentScript;
	const baseUrl = new URL('.', entry && entry.src ? entry.src : document.baseURI);
	const manifest = window.__SHEYAKA_MANIFEST__ || {};
	const rules = window.__SHEYAKA_LOAD_RULES__ || {};
	const loaded = new Set();
	const scheduled = new Set();
	const metrics = { page: '', modules: [], startedAt: performance.now() };
	window.__SHEYAKA_PERF__ = metrics;
	window.__SHEYAKA_LOADER__ = true;

	function sallaPage() {
		try {
			return window.salla?.config?.get('page') || window.sallainfo?.page || {};
		} catch (_) {
			return window.sallainfo?.page || {};
		}
	}

	function pageType() {
		const path = location.pathname.replace(/\/+$/, '') || '/';
		const info = sallaPage();
		const name = String(info.slug || info.type || info.route || '').toLowerCase();

		// Route URLs have the highest priority: "product.index" can represent a
		// Salla *listing* page, so it must not be treated as a product detail page.
		if (/\/c\d+(?:\/|$)/.test(path)) return 'category';
		if (/\/p\d+(?:\/|$)/.test(path)) return 'product';

		if (/categor(?:y|ies)/.test(name) || (name === 'product.index' && document.querySelector('salla-products-list'))) {
			return 'category';
		}
		if (
			/product[.\/_-]single/.test(name) ||
			document.querySelector('salla-product-options') ||
			(/product/.test(name) && name !== 'product.index')
		) {
			return 'product';
		}
		if (info.id && document.querySelector('salla-products-list')) return 'category';
		if (path === '/' || /^\/(?:ar|en)$/.test(path) || name === 'index' || name === 'home' || name === 'home.index')
			return 'home';
		return 'other';
	}

	function categoryId() {
		const match = location.pathname.match(/\/c(\d+)/);
		if (match) return match[1];
		const info = sallaPage();
		return info.id == null ? '' : String(info.id);
	}

	// Page rules come from the dashboard's module catalog (assets/js/catalog.js).
	function shouldLoad(slug, type) {
		const rule = rules[slug];
		if (!rule) return false;
		const config = manifest[slug] || {};
		const onPage = rule.pages.includes('all') || rule.pages.includes(type);
		if (rule.onlyCategoryIdsSetting) {
			const ids = config[rule.onlyCategoryIdsSetting] || [];
			return onPage && ids.length > 0 && ids.map(String).includes(categoryId());
		}
		if (onPage || (rule.showOnAllSetting && config[rule.showOnAllSetting] === 'all')) return true;
		const value = rule.pathSetting && config[rule.pathSetting];
		return Boolean(value && location.pathname.includes(rule.pathPrefix + value));
	}

	function load(slug) {
		if (loaded.has(slug) || !manifest[slug]?.file) return;
		loaded.add(slug);
		const script = document.createElement('script');
		// Classic scripts work across origins without module-CORS configuration.
		script.async = false;
		script.src = new URL(manifest[slug].file, baseUrl).href;
		script.dataset.sheyakaModule = slug;
		script.addEventListener(
			'error',
			() => {
				loaded.delete(slug);
				console.error('[Alshiaka] Unable to load module:', slug);
			},
			{ once: true }
		);
		document.head.appendChild(script);
		metrics.modules.push(slug);
	}

	function lazyLoad(slug) {
		if (loaded.has(slug) || scheduled.has(slug)) return;
		scheduled.add(slug);
		const callback = () => {
			scheduled.delete(slug);
			if (shouldLoad(slug, pageType())) load(slug);
		};
		if ('requestIdleCallback' in window) {
			requestIdleCallback(callback, { timeout: 1800 });
		} else {
			setTimeout(callback, 450);
		}
	}

	function run() {
		const type = pageType();
		metrics.page = type;

		// Critical modules (site chrome) load before category/product enhancements so
		// the full desktop header does not wait behind larger feature scripts.
		const slugs = Object.keys(manifest).filter((slug) => shouldLoad(slug, type));
		for (const slug of slugs) if (rules[slug].priority === 'critical') load(slug);
		for (const slug of slugs) {
			if (rules[slug].priority === 'idle') lazyLoad(slug);
			else if (rules[slug].priority !== 'critical') load(slug);
		}
	}

	// No polling. Boot once on DOM readiness and when the Salla SDK is ready.
	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', run, { once: true });
	} else {
		run();
	}
	if (typeof window.salla?.onReady === 'function') {
		window.salla
			.onReady()
			.then(run)
			.catch(() => undefined);
	}

	// The shared header module handles screen-size changes internally.
	// Salla themes sometimes update routes without reloading the document.
	window.addEventListener('popstate', run);
	window.addEventListener('hashchange', run);
	if (typeof window.salla?.event?.on === 'function') {
		window.salla.event.on('page::loaded', run);
	}
})();

