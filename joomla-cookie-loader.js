// joomla-cookie-loader.js
console.log('🔄 Joomla - inicjalizacja cookie banner...');

// Wykryj bazową ścieżkę z aktualnego skryptu
function detectCookiesPath() {
    const scripts = document.getElementsByTagName('script');
    for (let script of scripts) {
        if (script.src && script.src.includes('joomla-cookie-loader.js')) {
            const url = new URL(script.src);
            return url.origin + url.pathname.substring(0, url.pathname.lastIndexOf('/') + 1);
        }
    }
    // Fallback - relatywna ścieżka
    return '/cookies/';
}

const cookiesBasePath = detectCookiesPath();
console.log('📁 Wykryta ścieżka cookies:', cookiesBasePath);

// Sprawdź czy banner już istnieje
if (!document.getElementById('cookieConsentBanner')) {
    console.log('🚨 Banner nie znaleziony, ładuję skrypt...');
    
    // Załaduj główny skrypt cookies
    const script = document.createElement('script');
    script.src = cookiesBasePath + 'cookie-banner-enhanced.js';
    script.onload = function() {
        console.log('✅ Skrypt cookie-banner załadowany w Joomla');
    };
    script.onerror = function() {
        console.log('❌ Błąd ładowania skryptu cookie-banner');
    };
    
    document.head.appendChild(script);
} else {
    console.log('✅ Banner już istnieje');
}

// Sprawdź czy system jest dostępny po załadowaniu
setTimeout(() => {
    if (window.cookieConsent) {
        console.log('✅ CookieConsent dostępny po załadowaniu');
    } else {
        console.log('❌ CookieConsent NIE jest dostępny po załadowaniu');
    }
}, 3000);