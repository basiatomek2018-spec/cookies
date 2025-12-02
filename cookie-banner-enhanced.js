// cookie-banner-enhanced.js - KOŃCOWA WERSJA Z PHP CONFIG
console.log('✅ cookie-banner-enhanced.js załadowany!');

class CookieConfigManager {
    constructor() {
        this.config = null;
        this.language = null;
        this.theme = null;
        this.stylesLoaded = false;
        this.basePath = this.detectBasePath();
    }
    
    detectBasePath() {
        // Spróbuj wykryć bazową ścieżkę z aktualnie załadowanego skryptu
        const scripts = document.getElementsByTagName('script');
        for (let script of scripts) {
            if (script.src && (script.src.includes('cookie-banner-enhanced.js') || script.src.includes('joomla-cookie-loader.js'))) {
                const url = new URL(script.src);
                const path = url.pathname.substring(0, url.pathname.lastIndexOf('/') + 1);
                return url.origin + path;
            }
        }
        // Fallback - użyj relatywnej ścieżki
        return '/cookies/';
    }

    async init() {
        await this.loadConfig();
        await this.loadLanguage();
        await this.loadContentSettings();
        this.loadStyles();
        this.applyTheme();
    }

    async loadConfig() {
        try {
            const configUrl = this.basePath.startsWith('http') 
                ? this.basePath + 'config.php?action=get'
                : window.location.origin + this.basePath + 'config.php?action=get';
            
            const response = await fetch(configUrl);
            const data = await response.json();
            
            if (data.success) {
                this.config = data.config;
                console.log('✅ Konfiguracja załadowana z PHP API');
            } else {
                throw new Error(data.error);
            }
        } catch (error) {
            console.error('❌ Błąd ładowania konfiguracji, używam domyślnej:', error);
            this.config = this.getDefaultConfig();
        }
    }

    async loadLanguage() {
        const lang = this.config.settings.defaultLanguage || 'pl';
        try {
            const langUrl = this.basePath.startsWith('http')
                ? this.basePath + 'cookie-languages.json'
                : window.location.origin + this.basePath + 'cookie-languages.json';

            const response = await fetch(langUrl);
            const languages = await response.json();
            this.language = languages[lang] || languages['pl'];
            console.log('✅ Język załadowany:', lang);
        } catch (error) {
            console.error('❌ Błąd ładowania języka:', error);
            this.language = this.getDefaultLanguage();
        }
    }

    async loadContentSettings() {
        try {
            const contentUrl = this.basePath.startsWith('http')
                ? this.basePath + 'config.php?action=get_content'
                : window.location.origin + this.basePath + 'config.php?action=get_content';

            const response = await fetch(contentUrl);
            const result = await response.json();

            if (result.success && result.content) {
                this.contentSettings = result.content;
                console.log('✅ Ustawienia treści załadowane');
            } else {
                // Fallback do domyślnych ustawień
                this.contentSettings = {
                    privacyPolicy: {
                        type: 'link',
                        url: '',
                        content: ''
                    },
                    bannerContent: {}
                };
                console.log('ℹ️ Użyto domyślnych ustawień treści');
            }
        } catch (error) {
            console.error('❌ Błąd ładowania ustawień treści:', error);
            // Fallback do domyślnych ustawień
            this.contentSettings = {
                privacyPolicy: {
                    type: 'link',
                    url: '',
                    content: ''
                },
                bannerContent: {}
            };
        }
    }

    loadStyles() {
        if (this.stylesLoaded) return;
        
        const styleUrl = this.basePath.startsWith('http') 
            ? this.basePath + 'cookie-styles.css'
            : window.location.origin + this.basePath + 'cookie-styles.css';
        
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = styleUrl;
        link.onload = () => {
            this.stylesLoaded = true;
            console.log('✅ Style załadowane');
        };
        link.onerror = () => {
            console.error('❌ Błąd ładowania stylów');
            this.injectDefaultStyles();
        };
        
        document.head.appendChild(link);
    }

    injectDefaultStyles() {
        const style = document.createElement('style');
        style.textContent = `
            #cookieConsentBanner { 
                position: fixed; 
                bottom: 20px; 
                left: 50%; 
                transform: translateX(-50%); 
                background: white; 
                padding: 24px; 
                border-radius: 12px; 
                box-shadow: 0 8px 32px rgba(0,0,0,0.15); 
                z-index: 10000; 
                font-family: 'Segoe UI', system-ui, sans-serif;
                border: 1px solid #e1e5e9;
                display: none;
                opacity: 0;
                transition: opacity 0.3s ease;
                width: 90%;
                max-width: 800px;
            }
            #cookieFloatingIcon {
                position: fixed;
                bottom: 20px;
                right: 20px;
                width: 50px;
                height: 50px;
                background: #1976d2;
                border-radius: 50%;
                display: none;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                box-shadow: 0 4px 16px rgba(25, 118, 210, 0.3);
                z-index: 9999;
                transition: all 0.3s ease;
                border: 2px solid white;
            }
            .cookie-btn {
                transition: all 0.2s ease;
                padding: 12px 24px;
                border-radius: 8px;
                cursor: pointer;
                font-size: 14px;
                font-weight: 500;
                border: none;
            }
            .btn-primary {
                background: #1976d2;
                color: white;
            }
            .btn-outline {
                background: transparent;
                color: #666;
                border: 1px solid #ddd;
            }
            .toggle-switch {
                position: relative;
                display: inline-block;
                width: 44px;
                height: 24px;
            }
            .toggle-switch input {
                opacity: 0;
                width: 0;
                height: 0;
            }
            .toggle-slider {
                position: absolute;
                cursor: pointer;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background-color: #ccc;
                transition: .3s;
                border-radius: 24px;
            }
            .toggle-slider:before {
                position: absolute;
                content: "";
                height: 18px;
                width: 18px;
                left: 3px;
                bottom: 3px;
                background-color: white;
                transition: .3s;
                border-radius: 50%;
            }
            input:checked + .toggle-slider {
                background-color: #1976d2;
            }
            input:checked + .toggle-slider:before {
                transform: translateX(20px);
            }
        `;
        document.head.appendChild(style);
        this.stylesLoaded = true;
    }

    applyTheme() {
        this.theme = this.config.settings.defaultTheme || 'default';

        // Usuń poprzednie klasy motywów
        document.body.className = document.body.className.replace(/theme-\w+/g, '');

        // Dodaj nowy motyw
        if (!document.body.classList.contains(`theme-${this.theme}`)) {
            document.body.classList.add(`theme-${this.theme}`);
        }

        // Zastosuj kolory motywu jeśli baner już istnieje
        if (this.banner && this.configManager) {
            this.applyThemeColors();
        }

        console.log('✅ Zastosowano motyw:', this.theme);
    }

    getText(path) {
        // Najpierw sprawdź czy to treść banera z content-settings
        const lang = this.config.settings.defaultLanguage || 'pl';
        if (this.contentSettings && this.contentSettings.bannerContent && this.contentSettings.bannerContent[lang]) {
            const bannerContent = this.contentSettings.bannerContent[lang];
            if (path === 'banner.title') {
                return bannerContent.title || path.split('.').reduce((obj, key) => obj?.[key], this.language) || path;
            }
            if (path === 'banner.description') {
                return bannerContent.description || path.split('.').reduce((obj, key) => obj?.[key], this.language) || path;
            }
            if (path === 'banner.btnSettings') {
                return bannerContent.buttons?.settings || path.split('.').reduce((obj, key) => obj?.[key], this.language) || path;
            }
            if (path === 'banner.btnAcceptNecessary') {
                return bannerContent.buttons?.acceptNecessary || path.split('.').reduce((obj, key) => obj?.[key], this.language) || path;
            }
            if (path === 'banner.btnAcceptAll') {
                return bannerContent.buttons?.acceptAll || path.split('.').reduce((obj, key) => obj?.[key], this.language) || path;
            }
            if (path === 'banner.btnSaveSettings') {
                return bannerContent.buttons?.saveSettings || path.split('.').reduce((obj, key) => obj?.[key], this.language) || path;
            }
        }

        // Fallback do języka
        return path.split('.').reduce((obj, key) => obj?.[key], this.language) || path;
    }

    getPrivacyPolicy() {
        if (this.contentSettings && this.contentSettings.privacyPolicy) {
            return this.contentSettings.privacyPolicy;
        }
        return {
            type: 'link',
            url: '',
            content: ''
        };
    }

    getDefaultConfig() {
        return {
            settings: {
                domain: window.location.hostname.includes('.') 
                    ? '.' + window.location.hostname.split('.').slice(-2).join('.')
                    : window.location.hostname,
                defaultLanguage: "pl",
                defaultTheme: "default",
                bannerPosition: "bottom-center",
                animation: "fade",
                floatingIconPosition: "bottom-right",
                floatingIconOffsetX: 20,
                floatingIconOffsetY: 20,
                floatingIconOffsetXMobile: 15,
                floatingIconOffsetYMobile: 15,
                expiryDays: 365,
                autoShowDelay: 2000,
                rescanInterval: 10000,
                waitForUpdate: 500
            },
            features: {
                floatingIcon: true,
                autoScan: true,
                notifications: true,
                cookieList: true,
                languageSwitch: false
            }
        };
    }

    getDefaultLanguage() {
        return {
            banner: {
                title: "Ustawienia plików cookies",
                description: "Używamy plików cookies, aby poprawić Twój komfort przeglądania i analizować ruch na stronie. Wybierz rodzaje cookies, które chcesz zaakceptować.",
                btnSettings: "Dostosuj ustawienia",
                btnAcceptNecessary: "Tylko niezbędne",
                btnAcceptAll: "Zaakceptuj wszystkie",
                btnSaveSettings: "Zapisz ustawienia",
                btnRefreshCookies: "Odśwież listę"
            },
            settings: {
                title: "Dostosuj preferencje cookies",
                analytics: {
                    title: "Analityczne cookies",
                    description: "Pomagają zrozumieć, jak użytkownicy korzystają ze strony."
                },
                marketing: {
                    title: "Marketingowe cookies", 
                    description: "Używane do personalizacji reklam."
                },
                unknown: {
                    title: "Inne cookies",
                    description: "Pozostałe pliki cookies, które nie są sklasyfikowane w innych kategoriach."
                },
                detectedCookies: "Wykryte pliki cookies",
                necessary: "Niezbędne",
                analyticsCat: "Analityczne",
                marketingCat: "Marketingowe",
                other: "Inne",
                noCookies: "Brak wykrytych plików"
            },
            notifications: {
                allAccepted: "Wszystkie cookies zaakceptowane",
                necessaryAccepted: "Tylko niezbędne cookies zaakceptowane", 
                settingsSaved: "Ustawienia zapisane"
            }
        };
    }
}

class CookieScanner {
    constructor(configManager) {
        this.configManager = configManager;
        this.detectedCookies = new Map();
        this.cookieCategories = {
            necessary: [],
            analytics: [],
            marketing: []
        };
        this.patternsLoaded = false;
        
        this.loadCookiePatterns().then(() => {
            this.initPhasedScanning();
        });
    }

    async loadCookiePatterns() {
        try {
            console.log('📁 Ładuję listę wzorców cookies...');
            const patternsUrl = this.configManager.basePath.startsWith('http') 
                ? this.configManager.basePath + 'cookie-patterns.json'
                : window.location.origin + this.configManager.basePath + 'cookie-patterns.json';
            
            const response = await fetch(patternsUrl);
            const patterns = await response.json();
            this.cookieCategories = patterns;
            this.patternsLoaded = true;
            console.log('✅ Wzorce cookies załadowane');
        } catch (error) {
            console.error('❌ Błąd ładowania wzorców:', error);
            this.loadDefaultPatterns();
        }
    }

    loadDefaultPatterns() {
        this.cookieCategories = {
            necessary: ['wordpress_', 'wp-', 'joomla_', 'phpsessid', 'csrf', 'session', 'auth', 'login'],
            analytics: ['_ga', '_gid', '_gat', '_gac_', 'amplitude_', 'mixpanel'],
            marketing: ['_fbp', 'fr', 'gclid', 'doubleclick', 'adsense']
        };
        this.patternsLoaded = true;
    }

    initPhasedScanning() {
        if (!this.patternsLoaded) {
            setTimeout(() => this.initPhasedScanning(), 100);
            return;
        }
        
        console.log('🔍 Inicjalizacja skanera cookies...');
        this.scanExistingCookies();

        if (this.configManager.config.features.autoScan) {
            setInterval(() => {
                this.scanExistingCookies();
            }, this.configManager.config.settings.rescanInterval);
        }
    }

    scanExistingCookies() {
        if (!this.patternsLoaded) return;
        
        try {
            const allCookies = document.cookie.split(';');
            const newCookies = [];
            
            allCookies.forEach(cookie => {
                if (cookie.trim()) {
                    const cookieName = cookie.split('=')[0].trim();
                    const category = this.categorizeCookie(cookieName);
                    
                    const cookieData = {
                        name: cookieName,
                        category: category,
                        fullString: cookie,
                        timestamp: new Date().toISOString(),
                        domain: window.location.hostname,
                        existing: true
                    };

                    if (!this.detectedCookies.has(cookieName)) {
                        newCookies.push(cookieName);
                    }
                    this.detectedCookies.set(cookieName, cookieData);
                }
            });
            
            if (newCookies.length > 0) {
                console.log('🍪 Nowe cookies:', newCookies);
                if (window.cookieConsent) {
                    window.cookieConsent.updateDetectionDisplay();
                }
            }
        } catch (error) {
            console.log('⚠️ Błąd skanowania cookies:', error);
        }
    }

    categorizeCookie(cookieName) {
        if (!this.patternsLoaded) return 'unknown';
        
        const name = cookieName.toLowerCase();
        
        if (this.cookieCategories.necessary.some(pattern => name.includes(pattern))) {
            return 'necessary';
        }
        if (this.cookieCategories.analytics.some(pattern => name.includes(pattern))) {
            return 'analytics';
        }
        if (this.cookieCategories.marketing.some(pattern => name.includes(pattern))) {
            return 'marketing';
        }
        
        return 'unknown';
    }

    getDetectedCookies() {
        return Array.from(this.detectedCookies.values());
    }

    getCookiesByCategory() {
        const cookies = this.getDetectedCookies();
        const byCategory = {
            necessary: [],
            analytics: [],
            marketing: [],
            unknown: []
        };
        
        cookies.forEach(cookie => {
            if (byCategory[cookie.category]) {
                byCategory[cookie.category].push(cookie);
            } else {
                byCategory.unknown.push(cookie);
            }
        });
        
        return byCategory;
    }

    forceRescan() {
        this.scanExistingCookies();
        console.log('🔍 Wymuszone skanowanie cookies');
    }

    getDetectionStats() {
        const allCookies = this.getDetectedCookies();
        const byCategory = this.getCookiesByCategory();
        
        const stats = {
            total: allCookies.length,
            necessary: byCategory.necessary.length,
            analytics: byCategory.analytics.length,
            marketing: byCategory.marketing.length,
            unknown: byCategory.unknown.length,
            effectiveness: allCookies.length > 0 ? 
                ((allCookies.length - byCategory.unknown.length) / allCookies.length * 100).toFixed(1) : '0.0'
        };
        
        console.log('📊 STATYSTYKI WYKRYWANIA COOKIES:');
        console.log(`• Wszystkie cookies: ${stats.total}`);
        console.log(`• Niezbędne: ${stats.necessary}`);
        console.log(`• Analityczne: ${stats.analytics}`);
        console.log(`• Marketingowe: ${stats.marketing}`);
        console.log(`• Inne: ${stats.unknown}`);
        console.log(`• Skuteczność: ${stats.effectiveness}%`);
        
        return stats;
    }

    async updatePatterns() {
        console.log('🔄 Aktualizuję wzorce cookies...');
        await this.loadCookiePatterns();
        this.forceRescan();
    }
}

class CookieConsentEnhanced {
    constructor() {
        console.log('🎯 CookieConsentEnhanced - START');
        this.configManager = new CookieConfigManager();
        this.banner = null;
        this.settings = null;
        this.floatingIcon = null;
        this.consentGiven = false;
        this.scanner = null;
        
        this.initSystem();
    }

    async initSystem() {
        await this.configManager.init();
        this.createBanner();
        this.init();
        console.log('🎯 CookieConsentEnhanced - GOTOWE');
    }

    init() {
        console.log('🔧 Inicjalizacja systemu...');
        this.initializeGoogleConsent();
        this.checkExistingConsent();
        this.bindEvents();
        this.scanner = new CookieScanner(this.configManager);
    }

    initializeGoogleConsent() {
        if (!window.dataLayer) {
            window.dataLayer = [];
        }
        
        window.gtag = window.gtag || function() {
            if (window.dataLayer) {
                window.dataLayer.push(arguments);
            }
        };

        window.gtag('consent', 'default', {
            'ad_storage': 'denied',
            'analytics_storage': 'denied',
            'ad_user_data': 'denied',
            'ad_personalization': 'denied',
            'personalization_storage': 'denied',
            'functionality_storage': 'granted',
            'security_storage': 'granted',
            'wait_for_update': this.configManager.config.settings.waitForUpdate,
            'region': ['PL']
        });
        
        console.log('🔒 Google Consent Mode: Zablokowano wszystkie cookies domyślnie');
    }

    getCookieIconSVG() {
        return `
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: 100%;">
                <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12 20C7.59 20 4 16.41 4 12C4 7.59 7.59 4 12 4C16.41 4 20 7.59 20 12C20 16.41 16.41 20 12 20Z" fill="currentColor" opacity="0.3"/>
                <circle cx="8" cy="9" r="1.5" fill="currentColor"/>
                <circle cx="16" cy="9" r="1.5" fill="currentColor"/>
                <circle cx="12" cy="13" r="1.5" fill="currentColor"/>
                <circle cx="8" cy="16" r="1.5" fill="currentColor"/>
                <circle cx="15" cy="16" r="1.5" fill="currentColor"/>
            </svg>
        `;
    }
    
    getFolderIconSVG() {
        return `
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="width: 14px; height: 14px;">
                <path d="M10 4H4C2.9 4 2.01 4.9 2.01 6L2 18C2 19.1 2.9 20 4 20H20C21.1 20 22 19.1 22 18V8C22 6.9 21.1 6 20 6H12L10 4Z" fill="currentColor"/>
            </svg>
        `;
    }
    
    getLanguageSwitcherHTML() {
        // Pobierz wybrane języki z konfiguracji lub użyj wszystkich dostępnych
        const bannerLanguages = this.configManager.config.settings.bannerLanguages || ['pl', 'en', 'de', 'ru', 'it', 'es'];
        const langNames = {
            'pl': '🇵🇱',
            'en': '🇬🇧',
            'de': '🇩🇪',
            'ru': '🇷🇺',
            'it': '🇮🇹',
            'es': '🇪🇸'
        };
        const currentLang = this.configManager.config.settings.defaultLanguage || 'pl';
        
        // Filtruj tylko dostępne języki
        const availableLanguages = bannerLanguages.filter(lang => langNames[lang]);
        
        if (availableLanguages.length <= 1) {
            return '';
        }
        
        return `
            <div class="language-switcher" style="display: flex; gap: 4px; align-items: center; flex-wrap: wrap;">
                ${availableLanguages.map(lang => `
                    <button 
                        class="lang-btn ${lang === currentLang ? 'active' : ''}" 
                        data-lang="${lang}"
                        style="
                            background: ${lang === currentLang ? '#1976d2' : 'transparent'};
                            color: ${lang === currentLang ? 'white' : '#666'};
                            border: 1px solid ${lang === currentLang ? '#1976d2' : '#ddd'};
                            padding: 4px 8px;
                            border-radius: 4px;
                            font-size: 11px;
                            cursor: pointer;
                            text-transform: uppercase;
                            font-weight: 500;
                            transition: all 0.2s ease;
                        "
                        onmouseover="this.style.borderColor='#1976d2'; this.style.color='#1976d2';"
                        onmouseout="if(!this.classList.contains('active')) { this.style.borderColor='#ddd'; this.style.color='#666'; }"
                    >${langNames[lang] || lang}</button>
                `).join('')}
            </div>
        `;
    }

    createBanner() {
        const existingBanner = document.getElementById('cookieConsentBanner');
        if (existingBanner) {
            existingBanner.remove();
        }

        this.banner = document.createElement('div');
        this.banner.id = 'cookieConsentBanner';
        this.banner.innerHTML = this.getBannerHTML();
        
        // Zastosuj pozycję banera
        this.applyBannerPosition();
        
        // Zastosuj animację
        this.applyBannerAnimation();
        
        // Zastosuj kolory motywu
        this.applyThemeColors();
        
        // Zastosuj cień banera
        this.applyBannerShadow();
        
        if (this.configManager.config.features.floatingIcon) {
            this.createFloatingIcon();
        }

        document.body.appendChild(this.banner);
        
        // Zastosuj backdrop po dodaniu banera do DOM
        this.applyBackdrop();
        this.settings = document.getElementById('cookieSettings');
        
        console.log('✅ Banner stworzony pomyślnie');
    }
    
    applyBannerPosition() {
        const position = this.configManager.config.settings.bannerPosition || 'bottom-center';
        
        // Wyczyść wszystkie style pozycjonowania
        this.banner.style.top = '';
        this.banner.style.bottom = '';
        this.banner.style.left = '';
        this.banner.style.right = '';
        this.banner.style.width = '';
        this.banner.style.maxWidth = '';
        
        // Zapisz bazowy transform dla pozycji
        let baseTransform = '';
        
        console.log('🎯 Ustawiam pozycję banera:', position);
        
        // Sprawdź czy to urządzenie mobilne
        const isMobile = window.innerWidth <= 768;
        const offset = isMobile ? '10px' : '20px';
        
        switch(position) {
            case 'top-center':
                this.banner.style.top = offset;
                this.banner.style.left = '50%';
                this.banner.style.right = 'auto';
                baseTransform = 'translateX(-50%)';
                break;
            case 'top-left':
                this.banner.style.top = offset;
                this.banner.style.left = offset;
                this.banner.style.right = 'auto';
                baseTransform = '';
                break;
            case 'top-right':
                this.banner.style.top = offset;
                this.banner.style.left = 'auto';
                this.banner.style.right = offset;
                baseTransform = '';
                break;
            case 'bottom-center':
                this.banner.style.bottom = offset;
                this.banner.style.top = 'auto';
                this.banner.style.left = '50%';
                this.banner.style.right = 'auto';
                baseTransform = 'translateX(-50%)';
                break;
            case 'bottom-left':
                this.banner.style.bottom = offset;
                this.banner.style.top = 'auto';
                this.banner.style.left = offset;
                this.banner.style.right = 'auto';
                baseTransform = '';
                break;
            case 'bottom-right':
                this.banner.style.bottom = offset;
                this.banner.style.top = 'auto';
                this.banner.style.left = 'auto';
                this.banner.style.right = offset;
                baseTransform = '';
                break;
            case 'center':
                this.banner.style.top = '50%';
                this.banner.style.bottom = '';
                this.banner.style.left = '50%';
                this.banner.style.right = '';
                this.banner.style.height = 'auto';
                baseTransform = 'translate(-50%, -50%)';
                break;
            default:
                this.banner.style.bottom = offset;
                this.banner.style.top = 'auto';
                this.banner.style.left = '50%';
                this.banner.style.right = 'auto';
                baseTransform = 'translateX(-50%)';
        }
        
        // Zapisz bazowy transform jako data attribute
        this.banner.dataset.baseTransform = baseTransform;
        this.banner.style.transform = baseTransform;
        
        // Ustaw szerokość banera - użyj fit-content aby nie zajmował więcej niż potrzeba
        this.banner.style.width = 'fit-content';
        this.banner.style.minWidth = '320px';
        this.banner.style.maxWidth = '';
        
        // Dla wszystkich pozycji ustaw spójny max-width
        if (position === 'bottom-center' || position === 'top-center') {
            // Pozycje środkowe - szerokość jak w bottom-center
            this.banner.style.maxWidth = isMobile ? 'calc(100vw - 20px)' : 'min(600px, 90vw)';
        } else if (position === 'center') {
            // Pozycja środkowa - mniejsza szerokość
            this.banner.style.maxWidth = isMobile ? 'calc(100vw - 40px)' : 'min(500px, 80vw)';
        } else {
            // Pozycje narożne - mniejsza szerokość aby nie wychodziły poza ekran
            this.banner.style.maxWidth = isMobile ? 'calc(100vw - 20px)' : 'min(400px, calc(100vw - 40px))';
        }
    }
    
    applyBannerAnimation() {
        const animation = this.configManager.config.settings.animation || 'fade';
        this.banner.setAttribute('data-animation', animation);
        
        console.log('✨ Ustawiam animację:', animation);
        
        // Dodaj klasę animacji
        this.banner.classList.add(`animation-${animation}`);
    }
    
    applyBackdrop() {
        const settings = this.configManager.config.settings;
        if (!settings.backdropEnabled) {
            // Usuń backdrop jeśli jest wyłączony
            const existingBackdrop = document.getElementById('cookieBackdrop');
            if (existingBackdrop) {
                existingBackdrop.remove();
            }
            this.backdrop = null;
            return;
        }
        
        // Usuń istniejący backdrop jeśli jest
        const existingBackdrop = document.getElementById('cookieBackdrop');
        if (existingBackdrop) {
            existingBackdrop.remove();
        }
        
        const backdrop = document.createElement('div');
        backdrop.id = 'cookieBackdrop';
        
        const blurValue = settings.backdropBlur || 5;
        const color = settings.backdropColor || '#000000';
        const opacity = settings.backdropOpacity || 0.5;
        
        // Konwertuj hex na rgba dla przezroczystości
        const hexToRgb = (hex) => {
            const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
            return result ? {
                r: parseInt(result[1], 16),
                g: parseInt(result[2], 16),
                b: parseInt(result[3], 16)
            } : null;
        };
        
        const rgb = hexToRgb(color) || { r: 0, g: 0, b: 0 };
        const rgbaColor = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${opacity})`;
        
        backdrop.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: ${rgbaColor};
            backdrop-filter: blur(${blurValue}px);
            -webkit-backdrop-filter: blur(${blurValue}px);
            z-index: 9999;
            pointer-events: none;
            opacity: 1;
            transition: opacity 0.3s ease;
        `;
        
        document.body.appendChild(backdrop);
        this.backdrop = backdrop;
    }
    
    applyBannerShadow() {
        const settings = this.configManager.config.settings;
        if (settings.bannerShadow === false) {
            this.banner.style.boxShadow = 'none';
        } else {
            // Domyślny cień
            this.banner.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.15)';
        }
    }
    
    applyThemeColors() {
        const themeName = this.configManager.config.settings.defaultTheme || 'default';
        const theme = this.configManager.config.themes?.[themeName];

        if (!theme || !theme.colors) {
            console.log('⚠️ Brak kolorów motywu, używam domyślnych');
            return;
        }

        console.log('🎨 Stosowanie kolorów motywu:', themeName, theme.colors);

        // Pobierz kolory z pełną obsługą wszystkich pól z theme-editor.html
        const primary = theme.colors.primary || '#1976d2';
        const secondary = theme.colors.secondary || '#666666';
        const background = theme.colors.background || '#ffffff';
        const text = theme.colors.text || '#1a1a1a';
        const settingsBg = theme.colors.settingsBackground || background;
        const settingsText = theme.colors.settingsText || '#2d3748';
        const floatingIconBg = theme.colors.floatingIconBg || primary;

        // Zastosuj kolory do banera
        this.banner.style.background = background;
        this.banner.style.color = text;
        this.banner.style.borderColor = primary + '33'; // Dodaj przezroczystość do border

        // Zastosuj kolory do przycisków
        const styleId = 'cookie-theme-colors';
        let themeStyle = document.getElementById(styleId);

        if (!themeStyle) {
            themeStyle = document.createElement('style');
            themeStyle.id = styleId;
            document.head.appendChild(themeStyle);
        }

        themeStyle.textContent = `
            /* Dynamiczne style dla motywu ${themeName} */

            /* Główny baner */
            #cookieConsentBanner {
                background: ${background} !important;
                color: ${text} !important;
                border-color: ${primary}33 !important;
            }

            #cookieConsentBanner h3 {
                color: ${text} !important;
            }

            #cookieConsentBanner p {
                color: ${text} !important;
                opacity: 0.9;
            }

            /* Przyciski podstawowe */
            #cookieConsentBanner .btn-primary {
                background: ${primary} !important;
                color: white !important;
                border-color: ${primary} !important;
            }

            #cookieConsentBanner .btn-primary:hover {
                background: ${this.adjustColor(primary, -20)} !important;
                border-color: ${this.adjustColor(primary, -20)} !important;
            }

            /* Przyciski outline */
            #cookieConsentBanner .btn-outline {
                background: transparent !important;
                color: ${secondary} !important;
                border-color: ${secondary} !important;
            }

            #cookieConsentBanner .btn-outline:hover {
                background: ${secondary} !important;
                color: white !important;
                border-color: ${secondary} !important;
            }

            /* Przełączniki */
            #cookieConsentBanner .toggle-slider {
                background-color: #ccc;
            }

            #cookieConsentBanner input:checked + .toggle-slider {
                background-color: ${primary} !important;
            }

            /* Sekcja ustawień */
            #cookieConsentBanner .cookie-settings {
                background: ${settingsBg} !important;
                color: ${settingsText} !important;
                border-color: ${primary}4D !important;
            }

            #cookieConsentBanner .cookie-settings h4,
            #cookieConsentBanner .cookie-settings h5 {
                color: ${settingsText} !important;
            }

            #cookieConsentBanner .cookie-settings p {
                color: ${settingsText} !important;
                opacity: 0.9;
            }

            /* Kategorie cookies */
            #cookieConsentBanner .cookie-category {
                background: ${settingsBg === background ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.1)'} !important;
                border-color: ${primary}33 !important;
            }

            #cookieConsentBanner .cookie-category h5 {
                color: ${settingsText} !important;
            }

            #cookieConsentBanner .cookie-category p {
                color: ${settingsText} !important;
                opacity: 0.8;
            }

            /* Ikona floating */
            #cookieFloatingIcon {
                background: ${floatingIconBg} !important;
            }

            #cookieFloatingIcon:hover {
                background: ${this.adjustColor(floatingIconBg, -20)} !important;
            }

            #cookieFloatingIcon svg {
                color: white !important;
            }
        `;

        // Zastosuj kolor ikony floating bezpośrednio
        if (this.floatingIcon) {
            this.floatingIcon.style.background = floatingIconBg;
        }
    }

    adjustColor(color, amount) {
        // Prosta funkcja do rozjaśniania/ściemniaania koloru
        if (!color || !color.startsWith('#')) return color;

        const col = color.slice(1);
        const num = parseInt(col, 16);
        let r = (num >> 16) + amount;
        let g = (num >> 8 & 0x00FF) + amount;
        let b = (num & 0x0000FF) + amount;

        r = r > 255 ? 255 : r < 0 ? 0 : r;
        g = g > 255 ? 255 : g < 0 ? 0 : g;
        b = b > 255 ? 255 : b < 0 ? 0 : b;

        return '#' + (r << 16 | g << 8 | b).toString(16).padStart(6, '0');
    }

    getBannerHTML() {
        const t = this.configManager.getText.bind(this.configManager);
        const privacyPolicy = this.configManager.getPrivacyPolicy();
        let privacyPolicyHTML = '';

        if (privacyPolicy.type === 'link' && privacyPolicy.url) {
            privacyPolicyHTML = `<div style="margin-top: 8px;"><a href="${privacyPolicy.url}" target="_blank" style="color: #1976d2; text-decoration: underline; font-size: 13px;">${t('banner.privacyPolicy')}</a></div>`;
        } else if (privacyPolicy.type === 'content' && privacyPolicy.content) {
            console.log('🎯 Tworzę przycisk polityki prywatności z treścią');
            privacyPolicyHTML = `<div style="margin-top: 8px;"><button class="privacy-policy-btn" style="background: none; border: none; color: #1976d2; text-decoration: underline; font-size: 13px; cursor: pointer; padding: 0;">${t('banner.privacyPolicy')}</button></div>`;
        }

        return `
            <div class="cookie-content">
                <div class="cookie-header" style="display: flex; align-items: flex-start; gap: 12px; margin-bottom: 16px;">
                    <div class="cookie-icon" style="width: 28px; height: 28px; margin-top: 2px; flex-shrink: 0;">
                        ${this.getCookieIconSVG()}
                    </div>
                    <div class="cookie-text" style="flex: 1;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                            <h3 style="margin: 0; color: #1a1a1a; font-size: 18px; font-weight: 600;">${t('banner.title')}</h3>
                            ${this.configManager.config.features.languageSwitch ? this.getLanguageSwitcherHTML() : ''}
                        </div>
                        <p style="margin: 0; color: #666; font-size: 14px; line-height: 1.5;">${t('banner.description')}</p>
                        ${privacyPolicyHTML}
                    </div>
                </div>

                <div class="cookie-buttons" style="display: flex; gap: 12px; flex-wrap: wrap;">
                    <button id="btnSettings" class="cookie-btn btn-outline">${t('banner.btnSettings')}</button>
                    <button id="btnAcceptNecessary" class="cookie-btn btn-outline">${t('banner.btnAcceptNecessary')}</button>
                    <button id="btnAcceptAll" class="cookie-btn btn-primary">${t('banner.btnAcceptAll')}</button>
                </div>

                <div id="cookieSettings" class="cookie-settings" style="display: none; margin-top: 16px; padding: 20px; background: #f8f9fa; border-radius: 8px; border: 1px solid #e9ecef;">
                    <div class="settings-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                        <h4 style="margin: 0; color: #1a1a1a; font-size: 16px;">${t('settings.title')}</h4>
                        <button class="close-settings" style="background: none; border: none; font-size: 18px; cursor: pointer; color: #666; padding: 4px;">&times;</button>
                    </div>
                    
                    <div class="cookie-categories" style="display: flex; flex-direction: column; gap: 12px;">
                        ${this.getCategoryHTML('analytics')}
                        ${this.getCategoryHTML('marketing')}
                        ${this.getCategoryHTML('unknown')}
                    </div>

                    ${this.configManager.config.features.cookieList ? this.getCookieListHTML() : ''}
                    
                    <div class="cookie-buttons" style="display: flex; gap: 12px; flex-wrap: wrap; margin-top: 16px;">
                        <button id="btnSaveSettings" class="cookie-btn btn-primary" style="margin-left: auto;">${t('banner.btnSaveSettings')}</button>
                    </div>
                </div>
            </div>
        `;
    }

    getCategoryHTML(category) {
        const t = this.configManager.getText.bind(this.configManager);
        return `
            <div class="cookie-category" style="display: flex; align-items: flex-start; gap: 12px; padding: 12px; background: white; border-radius: 6px; border: 1px solid #e9ecef;">
                <div class="category-info" style="flex: 1;">
                    <h5 style="margin: 0 0 4px 0; color: #1a1a1a; font-size: 14px; font-weight: 600;">${t(`settings.${category}.title`)}</h5>
                    <p style="margin: 0; color: #666; font-size: 13px; line-height: 1.4;">${t(`settings.${category}.description`)}</p>
                </div>
                <div class="category-toggle">
                    <label class="toggle-switch">
                        <input type="checkbox" id="${category}">
                        <span class="toggle-slider"></span>
                    </label>
                </div>
            </div>
        `;
    }

    getCookieListHTML() {
        const t = this.configManager.getText.bind(this.configManager);
        return `
            <div class="detected-cookies-section" style="margin-top: 20px; border-top: 1px solid #e9ecef; padding-top: 20px;">
                <div class="section-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                    <h5 style="margin: 0; color: #1a1a1a; font-size: 15px; font-weight: 600;">${t('settings.detectedCookies')}</h5>
                    <button id="btnRefreshCookies" class="cookie-btn btn-outline" style="padding: 6px 12px; font-size: 12px;">${t('banner.btnRefreshCookies')}</button>
                </div>
                
                <div class="cookies-categories" style="display: flex; flex-direction: column; gap: 12px;">
                    ${this.getCookieCategoryHTML('necessary')}
                    ${this.getCookieCategoryHTML('analyticsCat')}
                    ${this.getCookieCategoryHTML('marketingCat')}
                    ${this.getCookieCategoryHTML('other')}
                </div>
            </div>
        `;
    }

    getCookieCategoryHTML(category) {
        const t = this.configManager.getText.bind(this.configManager);
        const categoryClass = category.toLowerCase().replace('cat', '');
        const colors = {
            necessary: '#2e7d32',
            analytics: '#1565c0', 
            marketing: '#c2185b',
            other: '#666'
        };
        
        return `
            <div class="cookie-category-detailed">
                <div class="category-header" style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px; cursor: pointer; padding: 8px; background: ${this.getCategoryBackground(categoryClass)}; border-radius: 6px;">
                    <span style="font-weight: 600; color: ${colors[categoryClass]};">${t(`settings.${category}`)}</span>
                    <span class="cookie-count" id="${categoryClass}Count" style="background: ${colors[categoryClass]}; color: white; padding: 2px 8px; border-radius: 12px; font-size: 11px;">0</span>
                    <span class="folder-icon" style="margin-left: auto; color: ${colors[categoryClass]}; display: flex; align-items: center;">
                        ${this.getFolderIconSVG()}
                    </span>
                </div>
                <div class="category-list" style="display: none; padding: 8px; background: #f8f9fa; border-radius: 4px; font-size: 12px;">
                    <div id="${categoryClass}CookiesList"></div>
                </div>
            </div>
        `;
    }

    getCategoryBackground(category) {
        const backgrounds = {
            necessary: '#e8f5e8',
            analytics: '#e3f2fd',
            marketing: '#fce4ec', 
            other: '#f5f5f5'
        };
        return backgrounds[category] || '#f5f5f5';
    }

    createFloatingIcon() {
        const existingIcon = document.getElementById('cookieFloatingIcon');
        if (existingIcon) {
            existingIcon.remove();
        }

        const iconType = this.configManager.config.settings.floatingIconType || 'cookie';
        const settings = this.configManager.config.settings;

        this.floatingIcon = document.createElement('div');
        this.floatingIcon.id = 'cookieFloatingIcon';

        // Dodaj klasę jeśli to obrazek
        if (iconType === 'custom' && (settings.floatingIconImage || settings.floatingIconSVG)) {
            this.floatingIcon.classList.add('custom-icon');
        }

        this.floatingIcon.innerHTML = this.getFloatingIconSVG(iconType);

        // Zastosuj pozycję ikony floating
        this.applyFloatingIconPosition();

        document.body.appendChild(this.floatingIcon);
    }
    
    getFloatingIconSVG(type) {
        // Sprawdź czy to niestandardowy obrazek z admina
        const settings = this.configManager.config.settings;

        // Jeśli mamy ustawiony typ custom
        if (type === 'custom') {
            // Jeśli mamy ustawioną własną ikonę (ścieżka do obrazka)
            if (settings.floatingIconImage) {
                return `<img src="${settings.floatingIconImage}" style="width: 24px; height: 24px; object-fit: contain;" alt="Cookie settings">`;
            }

            // Jeśli mamy ustawioną własną ikonę SVG jako content
            if (settings.floatingIconSVG) {
                return settings.floatingIconSVG;
            }

            // Fallback - ikona domyślna
            return this.getFloatingIconSVG('cookie');
        }

        // W przeciwnym razie użyj standardowych ikon SVG
        const icons = {
            'cookie': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"></path><circle cx="8.5" cy="8.5" r="1.5" fill="currentColor"></circle><circle cx="15.5" cy="8.5" r="1.5" fill="currentColor"></circle><path d="M12 17.5c2.33 0 4.3-1.46 5.11-3.5H6.89c.81 2.04 2.78 3.5 5.11 3.5z"></path></svg>`,
            'settings': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M12 1v6m0 6v6M5.64 5.64l4.24 4.24m4.24 4.24l4.24 4.24M1 12h6m6 0h6M5.64 18.36l4.24-4.24m4.24-4.24l4.24-4.24"></path></svg>`,
            'shield': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`,
            'lock': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>`,
            'eye': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`,
            'bell': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>`,
            'star': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`,
            'heart': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`,
            'check-circle': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`,
            'info': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`,
            'alert-circle': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`,
            'x-circle': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`,
            'help-circle': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,
            'user': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`,
            'users': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`,
            'home': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>`,
            'cup': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"></path><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path><line x1="6" y1="1" x2="6" y2="4"></line><line x1="10" y1="1" x2="10" y2="4"></line><line x1="14" y1="1" x2="14" y2="4"></line></svg>`,
            'mail': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>`,
            'phone': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>`,
            'search': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><path d="M21 21l-4.35-4.35"></path></svg>`,
            'menu': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>`,
            'filter': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>`
        };

        return icons[type] || icons['cookie'];
    }
    
    applyFloatingIconPosition() {
        if (!this.floatingIcon) return;
        
        const position = this.configManager.config.settings.floatingIconPosition || 'bottom-right';
        
        // Sprawdź czy to urządzenie mobilne
        const isMobile = window.innerWidth <= 768 || /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        
        const offsetX = isMobile 
            ? (this.configManager.config.settings.floatingIconOffsetXMobile || 15)
            : (this.configManager.config.settings.floatingIconOffsetX || 20);
        const offsetY = isMobile
            ? (this.configManager.config.settings.floatingIconOffsetYMobile || 15)
            : (this.configManager.config.settings.floatingIconOffsetY || 20);
        
        // Wyczyść wszystkie style pozycjonowania
        this.floatingIcon.style.top = '';
        this.floatingIcon.style.bottom = '';
        this.floatingIcon.style.left = '';
        this.floatingIcon.style.right = '';
        
        console.log('📍 Ustawiam pozycję ikony floating:', position, `offset: ${offsetX}px, ${offsetY}px (${isMobile ? 'mobile' : 'desktop'})`);
        
        switch(position) {
            case 'top-left':
                this.floatingIcon.style.top = `${offsetY}px`;
                this.floatingIcon.style.left = `${offsetX}px`;
                break;
            case 'top-right':
                this.floatingIcon.style.top = `${offsetY}px`;
                this.floatingIcon.style.right = `${offsetX}px`;
                break;
            case 'bottom-left':
                this.floatingIcon.style.bottom = `${offsetY}px`;
                this.floatingIcon.style.left = `${offsetX}px`;
                break;
            case 'bottom-right':
            default:
                this.floatingIcon.style.bottom = `${offsetY}px`;
                this.floatingIcon.style.right = `${offsetX}px`;
        }
        
        // Dodaj listener na resize aby zmieniać offsety dynamicznie
        if (!this.resizeListener) {
            this.resizeListener = () => {
                this.applyFloatingIconPosition();
            };
            window.addEventListener('resize', this.resizeListener);
        }
    }

    bindEvents() {
        console.log('🔗 Podpinanie eventów...');
        
        document.getElementById('btnAcceptAll').addEventListener('click', () => this.acceptAll());
        document.getElementById('btnAcceptNecessary').addEventListener('click', () => this.acceptNecessary());
        document.getElementById('btnSettings').addEventListener('click', () => this.showSettings());
        document.getElementById('btnSaveSettings').addEventListener('click', () => this.acceptCustom());
        
        if (this.configManager.config.features.cookieList) {
            document.getElementById('btnRefreshCookies').addEventListener('click', () => this.updateCookiesList());
        }
        
        document.querySelector('.close-settings').addEventListener('click', () => this.hideSettings());
        
        if (this.floatingIcon) {
            this.floatingIcon.addEventListener('click', () => {
                this.showBanner();
                this.hideFloatingIcon();
            });
        }
        
        // Language switcher events
        if (this.configManager.config.features.languageSwitch) {
            const langButtons = document.querySelectorAll('.lang-btn');
            langButtons.forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const button = e.currentTarget || e.target.closest('.lang-btn');
                    const newLang = button?.dataset?.lang || e.target.dataset?.lang;
                    if (newLang && newLang !== this.configManager.config.settings.defaultLanguage) {
                        try {
                            await this.changeLanguage(newLang);
                        } catch (error) {
                            console.error('❌ Błąd zmiany języka:', error);
                        }
                    }
                });
            });
        }

        this.setupCookieListEvents();

        // Privacy policy button/links
        const privacyButtons = document.querySelectorAll('#cookieConsentBanner .privacy-policy-btn, #cookieConsentBanner a[href*="privacy"]');
        privacyButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                this.showPrivacyPolicy();
            });
        });
    }

    showPrivacyPolicy() {
        console.log('📄 showPrivacyPolicy called');
        const privacyPolicy = this.configManager.getPrivacyPolicy();
        console.log('📋 Privacy policy config:', privacyPolicy);

        if (privacyPolicy.type === 'link' && privacyPolicy.url) {
            console.log('🔗 Opening link:', privacyPolicy.url);
            window.open(privacyPolicy.url, '_blank');
        } else if (privacyPolicy.type === 'content' && privacyPolicy.content) {
            console.log('📝 Showing content panel');
            // Create expandable panel for privacy policy content
            this.togglePrivacyPolicyPanel(privacyPolicy.content);
        } else {
            console.log('❌ No valid privacy policy configuration');
        }
    }

    togglePrivacyPolicyPanel(content) {
        console.log('🪟 togglePrivacyPolicyPanel called');
        const banner = document.getElementById('cookieConsentBanner');
        if (!banner) {
            console.log('❌ Banner not found');
            return;
        }

        const t = this.configManager.getText.bind(this.configManager);

        // Check if panel already exists
        let existingPanel = document.getElementById('privacyPolicyPanel');
        if (existingPanel) {
            console.log('📋 Panel exists, toggling visibility');
            // Toggle visibility with animation
            if (existingPanel.style.display === 'none' || existingPanel.style.display === '') {
                console.log('📖 Opening panel');
                existingPanel.style.display = 'block';

                // Dodaj animację
                setTimeout(() => {
                    existingPanel.style.opacity = '1';
                    existingPanel.style.transform = 'translateY(0)';
                }, 10);
            } else {
                console.log('📕 Closing panel');
                // Animacja zamykania
                existingPanel.style.opacity = '0';
                existingPanel.style.transform = 'translateY(-10px)';
                setTimeout(() => {
                    existingPanel.style.display = 'none';
                }, 300);
            }
            return;
        }

        // Create new panel
        const panel = document.createElement('div');
        panel.id = 'privacyPolicyPanel';
        panel.style.cssText = `
            background: rgba(255, 255, 255, 0.95);
            border: 1px solid #e9ecef;
            border-radius: 8px;
            padding: 16px;
            margin-top: 12px;
            max-height: 300px;
            overflow-y: auto;
            font-size: 13px;
            line-height: 1.5;
            color: #4a5568;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
            display: block;
            opacity: 0;
            transform: translateY(-10px);
            transition: opacity 0.3s ease, transform 0.3s ease;
        `;

        panel.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                <div style="font-weight: 600; color: #1a202c;">${t('banner.privacyPolicy')}</div>
                <button onclick="window.cookieConsent.togglePrivacyPolicyPanel()" style="background: none; border: none; cursor: pointer; font-size: 18px; color: #666;">&times;</button>
            </div>
            <div style="max-height: 250px; overflow-y: auto; padding-right: 8px;">
                ${content.replace(/\n/g, '<br>')}
            </div>
        `;

        // Insert panel after the cookie content
        const cookieContent = banner.querySelector('.cookie-content');
        if (cookieContent) {
            cookieContent.appendChild(panel);

            // Animacja otwierania
            setTimeout(() => {
                panel.style.opacity = '1';
                panel.style.transform = 'translateY(0)';
            }, 10);
        }
    }

    async changeLanguage(lang) {
        console.log('🌍 Zmiana języka na:', lang);
        try {
            this.configManager.config.settings.defaultLanguage = lang;
            await this.configManager.loadLanguage();
            
            // Zachowaj stan banera (czy jest otwarty)
            const wasSettingsOpen = this.settings && this.settings.style.display !== 'none';
            const wasBannerVisible = this.banner && this.banner.style.display !== 'none';
            
            // Przeładuj banner
            this.createBanner();
            
            // Przywróć stan
            if (wasBannerVisible) {
                this.showBanner();
            }
            if (wasSettingsOpen) {
                this.showSettings();
            }
            
            // Podepnij eventy
            this.bindEvents();
            
            // Zaktualizuj listę cookies jeśli jest otwarta
            if (this.scanner && wasSettingsOpen) {
                this.updateCookiesList();
            }
        } catch (error) {
            console.error('❌ Błąd zmiany języka:', error);
            throw error;
        }
    }

    setupCookieListEvents() {
        const categoryHeaders = document.querySelectorAll('.category-header');
        categoryHeaders.forEach(header => {
            header.addEventListener('click', (e) => {
                const list = header.nextElementSibling;
                const folderIcon = header.querySelector('.folder-icon');
                if (list.style.display === 'none' || !list.style.display) {
                    list.style.display = 'block';
                    if (folderIcon) folderIcon.style.transform = 'rotate(15deg)';
                } else {
                    list.style.display = 'none';
                    if (folderIcon) folderIcon.style.transform = 'rotate(0deg)';
                }
            });
        });
    }

    updateCookiesList() {
        if (!this.scanner) {
            console.log('❌ Scanner nie jest dostępny');
            return;
        }
        
        console.log('🔄 Aktualizacja listy cookies...');
        this.scanner.forceRescan();
        const cookiesByCategory = this.scanner.getCookiesByCategory();
        
        document.getElementById('necessaryCount').textContent = cookiesByCategory.necessary.length;
        document.getElementById('analyticsCount').textContent = cookiesByCategory.analytics.length;
        document.getElementById('marketingCount').textContent = cookiesByCategory.marketing.length;
        document.getElementById('otherCount').textContent = cookiesByCategory.unknown.length;
        
        this.displayCookiesList('necessaryCookiesList', cookiesByCategory.necessary);
        this.displayCookiesList('analyticsCookiesList', cookiesByCategory.analytics);
        this.displayCookiesList('marketingCookiesList', cookiesByCategory.marketing);
        this.displayCookiesList('otherCookiesList', cookiesByCategory.unknown);
    }

    displayCookiesList(containerId, cookies) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const t = this.configManager.getText.bind(this.configManager);
        
        if (cookies.length === 0) {
            container.innerHTML = `<div style="padding: 8px; text-align: center; color: #666; font-style: italic;">${t('settings.noCookies')}</div>`;
            return;
        }
        
        const cookiesHTML = cookies.map(cookie => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 6px 8px; border-bottom: 1px solid #e9ecef;">
                <div>
                    <div style="font-weight: 500; color: #333;">${cookie.name}</div>
                    <div style="font-size: 10px; color: #666;">${cookie.domain} • ${new Date(cookie.timestamp).toLocaleTimeString()}</div>
                </div>
                <div style="font-size: 10px; color: #999; background: #f0f0f0; padding: 2px 6px; border-radius: 4px;">
                    ${cookie.category}
                </div>
            </div>
        `).join('');
        
        container.innerHTML = cookiesHTML;
    }

    updateDetectionDisplay() {
        this.updateCookiesList();
    }

    async saveLocalConsent(consent) {
        try {
            const consentString = JSON.stringify(consent);
            const expiryDate = new Date();
            expiryDate.setDate(expiryDate.getDate() + this.configManager.config.settings.expiryDays);

            const expires = "expires=" + expiryDate.toUTCString();
            const domain = this.configManager.config.settings.domain ? `domain=${this.configManager.config.settings.domain};` : '';
            
            document.cookie = `cookie_consent=${encodeURIComponent(consentString)}; ${expires}; ${domain} path=/; SameSite=Lax`;
            
            localStorage.setItem('cookie_consent', consentString);
            
            console.log('💾 Zapisano zgodę lokalnie:', consent);
            
            // Zapisz również do API dla statystyk
            try {
                const token = this.getOrCreateUserToken();
                const domains = this.getCurrentDomains();
                
                const apiUrl = this.configManager.basePath.startsWith('http') 
                    ? this.configManager.basePath + 'cookie-consent-api.php?action=save_consent'
                    : window.location.origin + this.configManager.basePath + 'cookie-consent-api.php?action=save_consent';
                
                const response = await fetch(apiUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        token: token,
                        consent: consent,
                        domains: domains
                    })
                });
                
                const result = await response.json();
                if (result.success) {
                    console.log('📊 Zapisano zgodę do API dla statystyk:', result);
                } else {
                    console.warn('⚠️ API zwróciło błąd:', result);
                }
            } catch (apiError) {
                console.warn('⚠️ Nie udało się zapisać do API:', apiError);
            }
        } catch (error) {
            console.error('❌ Błąd zapisu zgody:', error);
        }
    }
    
    getOrCreateUserToken() {
        let token = localStorage.getItem('cookie_consent_token');
        if (!token) {
            token = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            localStorage.setItem('cookie_consent_token', token);
        }
        return token;
    }
    
    getCurrentDomains() {
        // Użyj domeny z konfiguracji zamiast window.location.hostname
        const configDomain = this.configManager.config.settings.domain;
        const hostname = window.location.hostname;
        const domains = [];
        
        // Jeśli jest domena w konfiguracji, użyj jej
        if (configDomain && configDomain.trim() !== '') {
            // Usuń kropkę z początku jeśli jest
            const cleanDomain = configDomain.startsWith('.') ? configDomain.substring(1) : configDomain;
            domains.push(cleanDomain);
            domains.push(configDomain); // Dodaj też z kropką
        } else {
            // Fallback do hostname
            domains.push(hostname);
            if (hostname.includes('.')) {
                const parts = hostname.split('.');
                if (parts.length >= 2) {
                    const rootDomain = '.' + parts.slice(-2).join('.');
                    domains.push(rootDomain);
                }
            }
        }
        
        // Dodaj aktualny hostname jako backup
        if (!domains.includes(hostname)) {
            domains.push(hostname);
        }
        
        return domains;
    }

    getLocalConsent() {
        try {
            const name = "cookie_consent=";
            const decodedCookie = decodeURIComponent(document.cookie);
            const cookieArray = decodedCookie.split(';');
            
            for(let i = 0; i < cookieArray.length; i++) {
                let cookie = cookieArray[i];
                while (cookie.charAt(0) === ' ') {
                    cookie = cookie.substring(1);
                }
                if (cookie.indexOf(name) === 0) {
                    const cookieValue = decodeURIComponent(cookie.substring(name.length, cookie.length));
                    return JSON.parse(cookieValue);
                }
            }
            
            const backup = localStorage.getItem('cookie_consent');
            if (backup) {
                return JSON.parse(backup);
            }
            
            return null;
        } catch (error) {
            return null;
        }
    }

    checkExistingConsent() {
        const localConsent = this.getLocalConsent();
        if (localConsent && localConsent.timestamp) {
            const consentDate = new Date(localConsent.timestamp);
            const expiryDate = new Date();
            expiryDate.setDate(expiryDate.getDate() - this.configManager.config.settings.expiryDays);
            
            if (consentDate > expiryDate) {
                console.log('✅ Znaleziono zgodę, ukrywam banner');
                this.applyConsent(localConsent);
                this.consentGiven = true;
                this.showFloatingIcon();
                // Upewnij się, że backdrop jest usunięty
                this.removeBackdrop();
                return;
            }
        }
        
        console.log('🔄 Brak zgody - pokazuję banner');
        setTimeout(() => {
            this.showBanner();
        }, this.configManager.config.settings.autoShowDelay);
    }

    showBanner() {
        if (this.banner) {
            console.log('🔄 Pokazuję banner cookies');
            
            // Pokaż backdrop jeśli włączony
            if (this.backdrop) {
                this.backdrop.style.display = 'block';
                setTimeout(() => {
                    this.backdrop.style.opacity = '1';
                }, 10);
            }
            
            // Ponownie zastosuj pozycję przy pokazywaniu (na wypadek zmian)
            this.applyBannerPosition();
            
            this.banner.style.display = 'block';
            this.banner.style.opacity = '0';
            
            // Zastosuj animację wejścia
            const animation = this.configManager.config.settings.animation || 'fade';
            const baseTransform = this.banner.dataset.baseTransform || '';
            
            // Ustaw początkową pozycję dla animacji
            if (animation === 'slide') {
                const position = this.configManager.config.settings.bannerPosition || 'bottom-center';
                if (position.includes('bottom')) {
                    this.banner.style.transform = baseTransform + ' translateY(100px)';
                } else if (position.includes('top')) {
                    this.banner.style.transform = baseTransform + ' translateY(-100px)';
                } else if (position === 'center') {
                    this.banner.style.transform = 'translate(-50%, -50%) scale(0.8)';
                } else {
                    this.banner.style.transform = baseTransform;
                }
            } else if (animation === 'zoom') {
                if (baseTransform.includes('translate(-50%, -50%)')) {
                    this.banner.style.transform = 'translate(-50%, -50%) scale(0.8)';
                } else {
                    this.banner.style.transform = baseTransform + ' scale(0.8)';
                }
            } else if (animation === 'bounce') {
                // Dla bounce używamy tylko scale, bez zmiany pozycji - zachowaj bazowy transform
                this.banner.style.transform = baseTransform + (baseTransform ? ' ' : '') + 'scale(0.3)';
            } else {
                this.banner.style.transform = baseTransform;
            }
            
            // Trigger reflow
            this.banner.offsetHeight;
            
            setTimeout(() => {
                this.banner.style.opacity = '1';
                // Dla bounce animacja CSS obsłuży transform
                if (animation !== 'bounce') {
                    this.banner.style.transform = baseTransform;
                }
            }, 10);
        }
    }

    hideBanner() {
        if (this.banner) {
            const animation = this.configManager.config.settings.animation || 'fade';
            const baseTransform = this.banner.dataset.baseTransform || '';
            const position = this.configManager.config.settings.bannerPosition || 'bottom-center';
            
            // Animacja wyjścia
            if (animation === 'slide') {
                if (position.includes('bottom')) {
                    this.banner.style.transform = baseTransform + ' translateY(100px)';
                } else if (position.includes('top')) {
                    this.banner.style.transform = baseTransform + ' translateY(-100px)';
                } else if (position === 'center') {
                    this.banner.style.transform = 'translate(-50%, -50%) scale(0.8)';
                } else {
                    this.banner.style.transform = baseTransform;
                }
            } else if (animation === 'zoom') {
                if (baseTransform.includes('translate(-50%, -50%)')) {
                    this.banner.style.transform = 'translate(-50%, -50%) scale(0.8)';
                } else {
                    this.banner.style.transform = baseTransform + ' scale(0.8)';
                }
            }
            
            this.banner.style.opacity = '0';
            
            // Ukryj backdrop natychmiast
            this.removeBackdrop();
            
            setTimeout(() => {
                this.banner.style.display = 'none';
            }, 300);
        }
    }
    
    removeBackdrop() {
        // Usuń backdrop jeśli istnieje
        if (this.backdrop) {
            this.backdrop.style.opacity = '0';
            setTimeout(() => {
                if (this.backdrop && this.backdrop.parentNode) {
                    this.backdrop.remove();
                }
                this.backdrop = null;
            }, 300);
        }
        
        // Usuń klasy z body jeśli istnieją
        document.body.classList.remove('cookie-blur', 'cookie-overlay');
        
        // Usuń wszystkie elementy backdrop jeśli istnieją
        const existingBackdrops = document.querySelectorAll('#cookieBackdrop, .cookie-backdrop, .cookie-overlay');
        existingBackdrops.forEach(el => {
            if (el.parentNode) {
                el.remove();
            }
        });
    }

    showSettings() {
        if (this.settings) {
            console.log('🔄 Pokazuję ustawienia');
            this.settings.style.display = 'block';
            this.banner.classList.add('settings-open');
            this.updateCookiesList();
            this.populateSettingsFromConsent();
        }
    }

    hideSettings() {
        if (this.settings) {
            this.settings.style.display = 'none';
            this.banner.classList.remove('settings-open');
        }
    }

    showFloatingIcon() {
        if (this.floatingIcon && this.configManager.config.features.floatingIcon) {
            console.log('🔄 Pokazuję ikonę floating');
            this.floatingIcon.style.display = 'flex';
        }
    }

    hideFloatingIcon() {
        if (this.floatingIcon) {
            console.log('🔄 Ukrywam ikonę floating');
            this.floatingIcon.style.display = 'none';
        }
    }
    
    updateFloatingIcon() {
        if (this.floatingIcon && this.configManager.config.features.floatingIcon) {
            const iconType = this.configManager.config.settings.floatingIconType || 'cookie';
            const settings = this.configManager.config.settings;

            // Dodaj/usuń klasę custom-icon
            if (iconType === 'custom') {
                this.floatingIcon.classList.add('custom-icon');
            } else {
                this.floatingIcon.classList.remove('custom-icon');
            }

            this.floatingIcon.innerHTML = `
                <div style="width: 28px; height: 28px; color: white; display: flex; align-items: center; justify-content: center;">
                    ${this.getFloatingIconSVG(iconType)}
                </div>
            `;
        }
    }

    populateSettingsFromConsent() {
        const currentConsent = this.getLocalConsent();
        console.log('🔧 Ładuję ustawienia z zapisanej zgody:', currentConsent);
        
        const analyticsCheckbox = document.getElementById('analytics');
        const marketingCheckbox = document.getElementById('marketing');
        const unknownCheckbox = document.getElementById('unknown');
        
        if (analyticsCheckbox && currentConsent) {
            analyticsCheckbox.checked = currentConsent.analytics || false;
        }
        
        if (marketingCheckbox && currentConsent) {
            marketingCheckbox.checked = currentConsent.marketing || false;
        }
        
        if (unknownCheckbox && currentConsent) {
            unknownCheckbox.checked = currentConsent.unknown || false;
        }
    }

    updateToggleSwitches(consent) {
        console.log('🔧 Aktualizuję przełączniki zgodnie z:', consent);
        
        const analyticsCheckbox = document.getElementById('analytics');
        const marketingCheckbox = document.getElementById('marketing');
        const unknownCheckbox = document.getElementById('unknown');
        
        if (analyticsCheckbox) {
            analyticsCheckbox.checked = consent.analytics || false;
        }
        
        if (marketingCheckbox) {
            marketingCheckbox.checked = consent.marketing || false;
        }
        
        if (unknownCheckbox) {
            unknownCheckbox.checked = consent.unknown || false;
        }
    }

    acceptAll() {
        console.log('✅ Zaakceptowano wszystkie cookies');
        const consent = {
            necessary: true,
            analytics: true,
            marketing: true,
            unknown: true,
            timestamp: new Date().toISOString(),
            type: 'all'
        };
        this.saveLocalConsent(consent);
        this.applyConsent(consent);
        this.removeBackdrop();
        this.hideBanner();
        this.showFloatingIcon();
        this.updateToggleSwitches(consent);
        
        if (this.configManager.config.features.notifications) {
            this.showNotification(this.configManager.getText('notifications.allAccepted'));
        }
    }

    acceptNecessary() {
        console.log('✅ Zaakceptowano tylko niezbędne');
        const consent = {
            necessary: true,
            analytics: false,
            marketing: false,
            unknown: false,
            timestamp: new Date().toISOString(),
            type: 'necessary'
        };
        this.saveLocalConsent(consent);
        this.applyConsent(consent);
        this.removeBackdrop();
        this.hideBanner();
        this.showFloatingIcon();
        this.updateToggleSwitches(consent);
        this.deleteTrackingCookies();
        
        if (this.configManager.config.features.notifications) {
            this.showNotification(this.configManager.getText('notifications.necessaryAccepted'));
        }
    }

    acceptCustom() {
        const analytics = document.getElementById('analytics').checked;
        const marketing = document.getElementById('marketing').checked;
        const unknown = document.getElementById('unknown').checked;
        
        console.log('✅ Zapisywanie ustawień:', { analytics, marketing, unknown });
        const consent = {
            necessary: true,
            analytics: analytics,
            marketing: marketing,
            unknown: unknown,
            timestamp: new Date().toISOString(),
            type: 'custom'
        };
        this.saveLocalConsent(consent);
        this.applyConsent(consent);
        this.removeBackdrop();
        this.hideSettings();
        this.hideBanner();
        this.showFloatingIcon();
        
        if (!analytics && !marketing && !unknown) {
            this.deleteTrackingCookies();
        }
        
        if (this.configManager.config.features.notifications) {
            this.showNotification(this.configManager.getText('notifications.settingsSaved'));
        }
    }

    deleteTrackingCookies() {
        console.log('🗑️ Usuwam cookies trackingowe...');
        
        // Pobierz wszystkie wykryte cookies z kategorii analytics i marketing
        const allCookies = this.scanner ? this.scanner.getDetectedCookies() : [];
        const trackingCookies = [];
        
        allCookies.forEach(cookie => {
            if (cookie.category === 'analytics' || cookie.category === 'marketing' || cookie.category === 'unknown') {
                trackingCookies.push(cookie.name);
            }
        });
        
        // Dodaj standardowe tracking cookies
        const standardTracking = ['_ga', '_gid', '_gat', '_gac_', '_fbp', 'fr', '_gat_gtag_', '_gcl_au', 'IDE', 'test_cookie'];
        trackingCookies.push(...standardTracking);
        
        const domain = this.configManager.config.settings.domain ? `domain=${this.configManager.config.settings.domain};` : '';
        
        trackingCookies.forEach(cookie => {
            document.cookie = `${cookie}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; ${domain} path=/;`;
        });
    }

    showNotification(message) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #27ae60;
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 10001;
            font-family: inherit;
            font-size: 14px;
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentNode) {
                document.body.removeChild(notification);
            }
        }, 3000);
    }

    applyConsent(consent) {
        console.log('🔧 Stosuję zgodę:', consent);
        
        // Aktualizuj Google Consent Mode
        if (window.gtag) {
            const analyticsStorage = consent.analytics ? 'granted' : 'denied';
            const adStorage = consent.marketing ? 'granted' : 'denied';

            console.log('🔧 Aktualizuję Google Consent Mode:', {
                analytics_storage: analyticsStorage,
                ad_storage: adStorage
            });

            window.gtag('consent', 'update', {
                'analytics_storage': analyticsStorage,
                'ad_storage': adStorage,
                'ad_user_data': adStorage,
                'ad_personalization': adStorage
            });
        }
        
        // Blokuj/zezwól na cookies na podstawie zgody
        this.manageCookiesByConsent(consent);
    }
    
    manageCookiesByConsent(consent) {
        if (!this.scanner) return;
        
        const allCookies = this.scanner.getDetectedCookies();
        const domain = this.configManager.config.settings.domain ? `domain=${this.configManager.config.settings.domain};` : '';
        
        allCookies.forEach(cookie => {
            let shouldAllow = false;
            
            // Niezbędne cookies zawsze dozwolone
            if (cookie.category === 'necessary') {
                shouldAllow = true;
            }
            // Analytics cookies - sprawdź zgodę
            else if (cookie.category === 'analytics') {
                shouldAllow = consent.analytics === true;
            }
            // Marketing cookies - sprawdź zgodę
            else if (cookie.category === 'marketing') {
                shouldAllow = consent.marketing === true;
            }
            // Unknown cookies - sprawdź zgodę na unknown
            else if (cookie.category === 'unknown') {
                shouldAllow = consent.unknown === true;
            }
            
            // Jeśli nie powinno być dozwolone, usuń cookie
            if (!shouldAllow) {
                try {
                    // Usuń z różnych ścieżek i domen
                    document.cookie = `${cookie.name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; ${domain} path=/;`;
                    document.cookie = `${cookie.name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
                    document.cookie = `${cookie.name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${window.location.hostname};`;
                } catch (e) {
                    console.warn('⚠️ Nie można usunąć cookie:', cookie.name, e);
                }
            }
        });
        
        console.log('✅ Zarządzanie cookies zakończone');
    }

    debugToggles() {
        console.log('🐛 DIAGNOSTYKA PRZEŁĄCZNIKÓW:');
        const analytics = document.getElementById('analytics');
        const marketing = document.getElementById('marketing');
        const unknown = document.getElementById('unknown');
        
        console.log('• Analytics checkbox:', analytics ? {
            exists: true,
            checked: analytics.checked,
            value: analytics.value
        } : 'NIE ISTNIEJE');
        
        console.log('• Marketing checkbox:', marketing ? {
            exists: true,
            checked: marketing.checked,
            value: marketing.value
        } : 'NIE ISTNIEJE');
        
        console.log('• Inne cookies checkbox:', unknown ? {
            exists: true,
            checked: unknown.checked,
            value: unknown.value
        } : 'NIE ISTNIEJE');
        
        const currentConsent = this.getLocalConsent();
        console.log('• Aktualna zgoda:', currentConsent);
    }
}

function initializeCookieSystem() {
    console.log('🚀 Inicjalizacja systemu cookies...');
    try {
        window.cookieConsent = new CookieConsentEnhanced();
        console.log('✅ System cookies zainicjowany pomyślnie');
    } catch (error) {
        console.error('❌ Błąd inicjalizacji:', error);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeCookieSystem);
} else {
    setTimeout(initializeCookieSystem, 100);
}

window.debugCookieToggles = function() {
    if (window.cookieConsent) {
        window.cookieConsent.debugToggles();
    } else {
        console.log('❌ cookieConsent nie jest dostępny');
    }
};

window.getCookieStats = function() {
    if (window.cookieConsent && window.cookieConsent.scanner) {
        return window.cookieConsent.scanner.getDetectionStats();
    } else {
        console.log('❌ Scanner nie jest dostępny');
        return null;
    }
};

window.updateCookiePatterns = function() {
    if (window.cookieConsent && window.cookieConsent.scanner) {
        return window.cookieConsent.scanner.updatePatterns();
    } else {
        console.log('❌ Scanner nie jest dostępny');
        return null;
    }
};

window.changeCookieLanguage = function(lang) {
    if (window.cookieConsent) {
        window.cookieConsent.configManager.changeLanguage(lang);
        window.cookieConsent.createBanner();
        window.cookieConsent.bindEvents();
    }
};

window.changeCookieTheme = function(theme) {
    if (window.cookieConsent) {
        window.cookieConsent.configManager.changeTheme(theme);
    }
};

console.log('🎯 cookie-banner-enhanced.js - SYSTEM Z PHP CONFIG załadowany!');