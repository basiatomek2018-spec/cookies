# 🍪 System Zarządzania Cookies - Dokumentacja

## 📋 Spis treści
1. [Wprowadzenie](#wprowadzenie)
2. [Funkcje systemu](#funkcje-systemu)
3. [Instalacja](#instalacja)
4. [Integracja z Joomla](#integracja-z-joomla)
5. [Integracja z WordPress](#integracja-z-wordpress)
6. [Integracja z czystym HTML](#integracja-z-czystym-html)
7. [Integracja z Google Consent Mode v2](#integracja-z-google-consent-mode-v2)
8. [Konfiguracja](#konfiguracja)
9. [Optymalizacja wydajności](#optymalizacja-wydajności)
10. [Panel konfiguracyjny](#panel-konfiguracyjny)
11. [API](#api)
12. [Rozwiązywanie problemów](#rozwiązywanie-problemów)

---

## Wprowadzenie

Zaawansowany system zarządzania zgodami na pliki cookies zgodny z RODO/GDPR. System automatycznie wykrywa, kategoryzuje i zarządza plikami cookies na Twojej stronie.

### Kluczowe cechy:
- ✅ **Zgodność z RODO/GDPR** - pełna zgodność z przepisami
- 🔍 **Automatyczne wykrywanie cookies** - inteligentna kategoryzacja
- 🌍 **Wielojęzyczność** - PL, EN, DE, FR, ES, IT
- 🎨 **6 gotowych motywów** - łatwa personalizacja
- 📱 **Responsywność** - działa na wszystkich urządzeniach
- 🚀 **Optymalizacja wydajności** - minimalne obciążenie systemu
- 🔄 **Pamięć dla poddomen** - jeden wybór dla całej domeny
- ⚡ **Integracja z Google Consent Mode v2**

---

## Funkcje systemu

### 1. Automatyczne wykrywanie cookies
System skanuje i kategoryzuje pliki cookies w inteligentny sposób:
- **Niezbędne** - cookies wymagane do działania strony
- **Analityczne** - Google Analytics, tracking
- **Marketingowe** - Facebook Pixel, reklamy
- **Inne** - niesklasyfikowane cookies

### 2. Optymalizacja wydajności
```javascript
// Domyślne ustawienia optymalizacji
{
  "rescanInterval": 10000,     // Skanowanie co 10 sekund (nie na bieżąco)
  "autoShowDelay": 2000,       // Opóźnienie pokazania banera
  "waitForUpdate": 500         // Oczekiwanie na aktualizację Google Consent
}
```

System **NIE monitoruje** cookies bez przerwy, tylko:
- Przy pierwszym załadowaniu strony
- Co `rescanInterval` milisekund (domyślnie 10s)
- Po wyraźnym żądaniu użytkownika (przycisk "Odśwież listę")

### 3. Pamięć zgody dla poddomen i podstron
Zgoda użytkownika jest zapisywana:
- W cookies z parametrem `domain` (np. `.cogiteon.pl`)
- W localStorage jako backup
- Ważna przez 365 dni (konfigurowalne)
- **Działa na wszystkich poddomenach** automatycznie
- **Działa na wszystkich podstronach** automatycznie

---

## Instalacja

### Struktura plików
```
cookies/
├── cookie-banner-enhanced.js     # Główny skrypt
├── cookie-styles.css             # Style CSS
├── cookie-languages.json         # Tłumaczenia
├── cookie-patterns.json          # Wzorce kategoryzacji
├── cookie-config.json            # Konfiguracja
├── config.php                    # API konfiguracji
├── cookie-consent-api.php        # API zgód
├── consent-storage.json          # Przechowywanie zgód
├── config-panel.html             # Panel administracyjny
└── joomla-cookie-loader.js       # Loader dla Joomla
```

### Wymagania
- PHP 7.0 lub wyższy
- Uprawnienia do zapisu w katalogu (dla plików JSON)
- HTTPS (zalecane dla cookies)

### Automatyczne wykrywanie ścieżki
System **automatycznie wykrywa** ścieżkę do plików cookies na podstawie URL załadowanego skryptu. Nie musisz ręcznie konfigurować ścieżek - działa od razu po instalacji na dowolnej domenie i w dowolnym katalogu!

---

## Integracja z Joomla

### Metoda 1: Przez Custom HTML Module (ZALECANA)

1. **Zaloguj się do panelu administracyjnego Joomla**

2. **Utwórz nowy moduł Custom HTML:**
   - Przejdź do: `Extensions` → `Modules` → `New`
   - Wybierz: `Custom HTML`
   - Ustaw pozycję: `debug` lub `footer`

3. **Wklej następujący kod:**

```html
<!-- Google Consent Mode v2 - Inicjalizacja -->
<script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    
    // Domyślnie blokujemy wszystkie cookies
    gtag('consent', 'default', {
        'ad_storage': 'denied',
        'analytics_storage': 'denied', 
        'ad_user_data': 'denied',
        'ad_personalization': 'denied',
        'personalization_storage': 'denied',
        'functionality_storage': 'granted',
        'security_storage': 'granted',
        'wait_for_update': 500,
        'region': ['PL']  // Zmień na swój region
    });
</script>

<!-- Loader systemu cookies -->
<script src="https://twoja-domena.pl/cookies/joomla-cookie-loader.js"></script>
```

4. **Zapisz i opublikuj moduł** na wszystkich stronach

### Metoda 2: Przez template index.php

Dodaj przed tagiem `</head>` w pliku `templates/twoj-szablon/index.php`:

```php
<!-- Google Consent Mode v2 -->
<script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('consent', 'default', {
        'ad_storage': 'denied',
        'analytics_storage': 'denied', 
        'ad_user_data': 'denied',
        'ad_personalization': 'denied',
        'personalization_storage': 'denied',
        'functionality_storage': 'granted',
        'security_storage': 'granted',
        'wait_for_update': 500,
        'region': ['PL']
    });
</script>
<script src="<?php echo JUri::root(); ?>cookies/joomla-cookie-loader.js"></script>
```

---

## Integracja z WordPress

### Metoda 1: Przez functions.php (ZALECANA)

Dodaj do pliku `wp-content/themes/twoj-motyw/functions.php`:

```php
// System zarządzania cookies
function add_cookie_consent_system() {
    ?>
    <!-- Google Consent Mode v2 -->
    <script>
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('consent', 'default', {
            'ad_storage': 'denied',
            'analytics_storage': 'denied', 
            'ad_user_data': 'denied',
            'ad_personalization': 'denied',
            'personalization_storage': 'denied',
            'functionality_storage': 'granted',
            'security_storage': 'granted',
            'wait_for_update': 500,
            'region': ['PL']
        });
    </script>
    <script src="<?php echo get_site_url(); ?>/cookies/cookie-banner-enhanced.js"></script>
    <link rel="stylesheet" href="<?php echo get_site_url(); ?>/cookies/cookie-styles.css">
    <?php
}
add_action('wp_head', 'add_cookie_consent_system', 1);
```

### Metoda 2: Przez plugin Header and Footer Scripts

1. Zainstaluj plugin "Header and Footer Scripts"
2. W ustawieniach pluginu dodaj w sekcji Header:

```html
<script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('consent', 'default', {
        'ad_storage': 'denied',
        'analytics_storage': 'denied', 
        'ad_user_data': 'denied',
        'ad_personalization': 'denied',
        'personalization_storage': 'denied',
        'functionality_storage': 'granted',
        'security_storage': 'granted',
        'wait_for_update': 500,
        'region': ['PL']
    });
</script>
<script src="https://twoja-domena.pl/cookies/cookie-banner-enhanced.js"></script>
<link rel="stylesheet" href="https://twoja-domena.pl/cookies/cookie-styles.css">
```

---

## Integracja z czystym HTML

Dodaj przed zamykającym tagiem `</head>`:

```html
<!DOCTYPE html>
<html lang="pl">
<head>
    <meta charset="UTF-8">
    <title>Twoja strona</title>
    
    <!-- Google Consent Mode v2 -->
    <script>
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('consent', 'default', {
            'ad_storage': 'denied',
            'analytics_storage': 'denied', 
            'ad_user_data': 'denied',
            'ad_personalization': 'denied',
            'personalization_storage': 'denied',
            'functionality_storage': 'granted',
            'security_storage': 'granted',
            'wait_for_update': 500,
            'region': ['PL']
        });
    </script>
    
    <!-- System cookies -->
    <link rel="stylesheet" href="/cookies/cookie-styles.css">
    <script src="/cookies/cookie-banner-enhanced.js"></script>
</head>
<body>
    <!-- Twoja treść -->
</body>
</html>
```

---

## Integracja z Google Consent Mode v2

### Podstawowa konfiguracja

System automatycznie integruje się z Google Consent Mode v2. Schemat działania:

```javascript
// 1. Domyślnie wszystko zablokowane (już w kodzie integracyjnym)
gtag('consent', 'default', {
    'ad_storage': 'denied',
    'analytics_storage': 'denied'
});

// 2. Po zgodzie użytkownika system automatycznie aktualizuje
gtag('consent', 'update', {
    'analytics_storage': 'granted',  // Jeśli użytkownik zaakceptował
    'ad_storage': 'granted'           // Jeśli użytkownik zaakceptował
});
```

### Integracja z Google Tag Manager

1. **W GTM utwórz trigger** `Consent Initialization`
2. **Dodaj tag Google Analytics** z warunkiem:
   - Typ: Google Analytics: GA4 Configuration
   - Trigger: Consent Initialization - All Pages
   - Ustawienia consent: Automatic

### Testowanie Google Consent Mode

W konsoli przeglądarki:

```javascript
// Sprawdź aktualny stan consent
dataLayer.filter(item => item[0] === 'consent')

// Sprawdź stan cookies
window.cookieConsent.scanner.getDetectionStats()
```

---

## Konfiguracja

### Panel konfiguracyjny

Dostęp: `https://twoja-domena.pl/cookies/config-panel.html`

Panel pozwala na konfigurację:

#### 1. Ustawienia główne
- **Domena cookies** - np. `.twoja-domena.pl` (z kropką na początku dla poddomen)
- **Domyślny język** - PL, EN, DE, FR, ES, IT
- **Pozycja banera** - 7 opcji:
  - Góra: lewa, środkowa, prawa
  - Dół: lewa, środkowa, prawa
  - Środek ekranu
- **Animacja** - fade, slide, zoom, bounce

#### 2. Wygląd i styl
- **Motyw** - 6 gotowych motywów:
  - Domyślny (jasny)
  - Ciemny
  - Minimalistyczny
  - Kolorowy
  - Profesjonalny
  - Nowoczesny
- **Pozycja ikony floating** - 4 rogi ekranu

#### 3. Funkcje systemu
- ☑️ **Ikona floating** - pokazuj ikonę po zamknięciu banera
- ☑️ **Automatyczne skanowanie** - wykrywaj nowe cookies
- ☑️ **Powiadomienia** - informuj o zapisanych ustawieniach
- ☑️ **Lista wykrytych cookies** - pokazuj szczegółową listę
- ☑️ **Przełącznik języków** - możliwość zmiany języka

#### 4. Ustawienia zaawansowane
```json
{
  "expiryDays": 365,         // Ważność zgody (dni)
  "autoShowDelay": 2000,     // Opóźnienie pokazania (ms)
  "rescanInterval": 10000,   // Interwał skanowania (ms)
  "waitForUpdate": 500       // Google Consent wait_for_update (ms)
}
```

### Konfiguracja przez plik JSON

Plik: `cookie-config.json`

```json
{
  "settings": {
    "domain": ".twoja-domena.pl",
    "defaultLanguage": "pl",
    "defaultTheme": "default",
    "bannerPosition": "bottom-center",
    "animation": "fade",
    "floatingIconPosition": "bottom-right",
    "expiryDays": 365,
    "autoShowDelay": 2000,
    "rescanInterval": 10000,
    "waitForUpdate": 500
  },
  "features": {
    "floatingIcon": true,
    "autoScan": true,
    "notifications": true,
    "cookieList": true,
    "languageSwitch": false
  }
}
```

---

## Optymalizacja wydajności

### Jak system minimalizuje obciążenie?

1. **Nie monitoruje bez przerwy**
   - Skanowanie odbywa się tylko co `rescanInterval` (10s)
   - Nie ma ciągłego monitoringu cookies

2. **Leniwe ładowanie**
   - Style CSS ładowane asynchronicznie
   - Wzorce cookies cache'owane w pamięci

3. **Optymalne interwały**
   ```javascript
   {
     "rescanInterval": 10000,  // 10s - wystarczająco dla większości stron
     "autoShowDelay": 2000     // 2s - nie blokuje first paint
   }
   ```

4. **Pamięć zgody**
   - Zgoda zapisywana w cookies + localStorage
   - Brak requestów do serwera przy każdym odwiedzeniu
   - Ważność 365 dni

### Zalecane ustawienia dla różnych typów stron

#### E-commerce (dużo cookies)
```json
{
  "rescanInterval": 15000,  // 15s - mniej obciążenia
  "autoShowDelay": 3000
}
```

#### Blog/Portfolio (mało cookies)
```json
{
  "rescanInterval": 5000,   // 5s - częstsze skanowanie OK
  "autoShowDelay": 1000
}
```

#### Strona korporacyjna
```json
{
  "rescanInterval": 10000,  // 10s - standard
  "autoShowDelay": 2000
}
```

---

## API

### JavaScript API

Po załadowaniu systemu dostępne są globalne funkcje:

#### 1. Sprawdzenie stanu zgody
```javascript
// Pobierz aktualną zgodę użytkownika
const consent = window.cookieConsent.getLocalConsent();
console.log(consent);
// {
//   necessary: true,
//   analytics: true,
//   marketing: false,
//   unknown: false,
//   timestamp: "2024-12-02T10:30:00.000Z",
//   type: "custom"
// }
```

#### 2. Statystyki wykrywania
```javascript
// Pokaż statystyki wykrytych cookies
window.getCookieStats();
// Wyświetli:
// 📊 STATYSTYKI WYKRYWANIA COOKIES:
// • Wszystkie cookies: 15
// • Niezbędne: 5
// • Analityczne: 7
// • Marketingowe: 2
// • Inne: 1
// • Skuteczność: 93.3%
```

#### 3. Wymuś ponowne skanowanie
```javascript
// Wymuś natychmiastowe skanowanie cookies
window.cookieConsent.scanner.forceRescan();
```

#### 4. Aktualizacja wzorców
```javascript
// Zaktualizuj wzorce kategoryzacji z serwera
await window.updateCookiePatterns();
```

#### 5. Zmiana języka
```javascript
// Zmień język banera
window.changeCookieLanguage('en');  // pl, en, de, fr, es, it
```

#### 6. Zmiana motywu
```javascript
// Zmień motyw na ciemny
window.changeCookieTheme('dark');  // default, dark, minimal, colorful, professional, modern
```

#### 7. Debugowanie przełączników
```javascript
// Sprawdź stan przełączników (diagnostyka)
window.debugCookieToggles();
```

### PHP API

#### 1. Pobierz konfigurację
```php
GET /cookies/config.php?action=get

Response:
{
  "success": true,
  "config": { ... },
  "available_options": { ... }
}
```

#### 2. Zapisz konfigurację
```php
POST /cookies/config.php?action=save
Content-Type: application/json

{
  "config": {
    "settings": { ... },
    "features": { ... }
  }
}

Response:
{
  "success": true,
  "message": "Configuration saved successfully",
  "config": { ... }
}
```

#### 3. Zapisz zgodę użytkownika
```php
POST /cookies/cookie-consent-api.php?action=save_consent
Content-Type: application/json

{
  "token": "unique-user-id",
  "consent": {
    "necessary": true,
    "analytics": true,
    "marketing": false
  },
  "domains": ["example.com", "subdomain.example.com"]
}

Response:
{
  "success": true,
  "token": "unique-user-id",
  "message": "Consent saved for domains: ..."
}
```

#### 4. Pobierz statystyki
```php
GET /cookies/cookie-consent-api.php?action=get_stats

Response:
{
  "success": true,
  "stats": {
    "total_consents": 1523,
    "consent_types": {
      "all": 823,
      "necessary": 412,
      "custom": 288
    },
    "domains": {
      "example.com": 1200,
      "subdomain.example.com": 323
    }
  }
}
```

---

## Rozwiązywanie problemów

### Problem: Banner się nie pokazuje

**Przyczyny:**
1. Konflikt z innym skryptem cookies
2. Błąd ładowania plików
3. Zgoda już zapisana

**Rozwiązanie:**
```javascript
// 1. Sprawdź czy system jest załadowany
console.log(window.cookieConsent);

// 2. Sprawdź czy jest zapisana zgoda
console.log(window.cookieConsent.getLocalConsent());

// 3. Wyczyść zgodę (dla testów)
document.cookie = "cookie_consent=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
localStorage.removeItem('cookie_consent');
location.reload();

// 4. Wymuś pokazanie banera
window.cookieConsent.showBanner();
```

### Problem: Pozycja banera się nie zmienia

**Przyczyny:**
1. Cache przeglądarki
2. Konflikt z innymi stylami CSS
3. Stara wersja plików

**Rozwiązanie:**
```javascript
// 1. Wyczyść cache i odśwież (Ctrl+Shift+R)

// 2. Sprawdź załadowaną konfigurację
console.log(window.cookieConsent.configManager.config.settings);

// 3. Wymuś przeładowanie konfiguracji
await window.cookieConsent.configManager.loadConfig();
window.cookieConsent.createBanner();
window.cookieConsent.bindEvents();
```

### Problem: Motyw się nie stosuje

**Rozwiązanie:**
```javascript
// 1. Sprawdź czy style są załadowane
console.log(document.querySelector('link[href*="cookie-styles.css"]'));

// 2. Sprawdź klasy body
console.log(document.body.className);

// 3. Wymuś zastosowanie motywu
window.cookieConsent.configManager.applyTheme();
window.cookieConsent.applyThemeColors();
```

### Problem: Cookies nie są wykrywane

**Rozwiązanie:**
```javascript
// 1. Sprawdź czy scanner działa
console.log(window.cookieConsent.scanner);

// 2. Sprawdź czy wzorce są załadowane
console.log(window.cookieConsent.scanner.patternsLoaded);
console.log(window.cookieConsent.scanner.cookieCategories);

// 3. Wymuś skanowanie
window.cookieConsent.scanner.forceRescan();

// 4. Zobacz co zostało wykryte
console.log(window.cookieConsent.scanner.getDetectedCookies());
```

### Problem: Zgoda nie działa na poddomenach

**Przyczyny:**
1. Źle ustawiona domena w konfiguracji
2. Brak kropki przed domeną

**Rozwiązanie:**
```json
// W cookie-config.json ustaw domenę z kropką:
{
  "settings": {
    "domain": ".twoja-domena.pl"  // UWAGA: kropka na początku!
  }
}
```

**WAŻNE:** System automatycznie wykrywa domenę główną, ale dla poddomen MUSISZ użyć formatu z kropką na początku (np. `.example.com` zamiast `example.com`)

```javascript
// Sprawdź jak jest zapisana zgoda
console.log(document.cookie);
// Powinna zawierać: domain=.twoja-domena.pl
```

### Szybka konfiguracja domeny

Po instalacji, **KONIECZNIE** ustaw domenę w panelu konfiguracyjnym:

1. Wejdź na: `https://twoja-domena.pl/cookies/config-panel.html`
2. W sekcji "Ustawienia główne" → "Domena cookies"
3. Wpisz: `.twoja-domena.pl` (z kropką na początku!)
4. Kliknij "Zapisz konfigurację"

To zapewni, że zgoda będzie działać na wszystkich poddomenach:
- ✅ `www.twoja-domena.pl`
- ✅ `shop.twoja-domena.pl`
- ✅ `blog.twoja-domena.pl`
- ✅ wszystkie inne poddomeny

### Problem: Google Consent Mode nie działa

**Rozwiązanie:**
```javascript
// 1. Sprawdź czy dataLayer istnieje
console.log(window.dataLayer);

// 2. Sprawdź eventy consent
console.log(window.dataLayer.filter(item => item[0] === 'consent'));

// 3. Sprawdź czy gtag jest zdefiniowany
console.log(typeof gtag);

// 4. Testuj ręcznie
gtag('consent', 'update', {
  'analytics_storage': 'granted'
});
```

### Problem: System obciąża stronę

**Rozwiązanie:**
```json
// Zwiększ interwał skanowania w cookie-config.json
{
  "settings": {
    "rescanInterval": 30000,  // 30s zamiast 10s
    "autoShowDelay": 5000     // 5s zamiast 2s
  },
  "features": {
    "autoScan": false  // Wyłącz auto-skanowanie
  }
}
```

---

## Wsparcie techniczne

### Logi systemu

System loguje wszystkie operacje w konsoli. Aby zobaczyć logi:

1. Otwórz DevTools (F12)
2. Przejdź do zakładki Console
3. Szukaj komunikatów z emoji:
   - 🍪 - wykrywanie cookies
   - ✅ - sukces operacji
   - ❌ - błąd
   - 🔧 - konfiguracja
   - 📊 - statystyki
   - 🔄 - aktualizacje

### Tryb debugowania

```javascript
// Włącz szczegółowe logi
localStorage.setItem('cookie_debug', 'true');
location.reload();

// Sprawdź stan systemu
window.cookieConsent.debugToggles();
window.getCookieStats();
```

### Kontakt

W przypadku problemów:
1. Sprawdź logi w konsoli
2. Sprawdź czy wszystkie pliki są dostępne
3. Sprawdź uprawnienia do zapisu (PHP)
4. Wyczyść cache przeglądarki

---

## Licencja i copyright

© 2024 System Zarządzania Cookies dla Cogiteon.pl
Wszelkie prawa zastrzeżone.

---

## Changelog

### v1.0.0 (2024-12-02)
- ✅ Pełna integracja z Google Consent Mode v2
- ✅ Automatyczne wykrywanie i kategoryzacja cookies
- ✅ 6 gotowych motywów
- ✅ Wielojęzyczność (6 języków)
- ✅ Panel administracyjny
- ✅ Optymalizacja wydajności
- ✅ Wsparcie dla poddomen i podstron
- ✅ Konfigurowalne pozycje banera (7 opcji)
- ✅ 4 rodzaje animacji
- ✅ Floating icon z 4 pozycjami
- ✅ API JavaScript i PHP

