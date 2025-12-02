# 🚀 Instrukcja szybkiego startu - System Cookies

## ⏱️ Instalacja w 5 minut

### Krok 1: Wgraj pliki (1 min)
```
📁 Struktura katalogów na serwerze:
/cookies/
  ├── cookie-banner-enhanced.js
  ├── cookie-styles.css
  ├── cookie-languages.json
  ├── cookie-patterns.json
  ├── cookie-config.json
  ├── config.php
  ├── cookie-consent-api.php
  ├── consent-storage.json
  ├── config-panel.html
  └── joomla-cookie-loader.js
```

**Ważne:** Upewnij się, że serwer ma uprawnienia do zapisu w plikach `.json`

```bash
# Na serwerze Linux ustaw uprawnienia:
chmod 666 cookies/*.json
chmod 755 cookies/*.php
```

---

### Krok 2: Skonfiguruj domenę (1 min)

1. **Otwórz panel:** `https://twoja-domena.pl/cookies/config-panel.html`

2. **W sekcji "Ustawienia główne":**
   - Domena cookies: `.twoja-domena.pl` ⚠️ **KROPKA NA POCZĄTKU!**
   - Język: Polski (lub inny)
   - Pozycja banera: Dół środkowy (lub inna)
   - Animacja: Pojawienie (lub inna)

3. **Kliknij: "💾 Zapisz konfigurację"**

---

### Krok 3: Integracja z Joomla (2 min)

#### Metoda 1: Custom HTML Module (ZALECANA)

1. **Zaloguj się do panelu admin Joomla**

2. **Utwórz moduł:**
   - `Extensions` → `Modules` → `New`
   - Wybierz: `Custom HTML`
   - Pozycja: `debug` lub `footer`
   - Status: `Published`
   - Przypisanie: `On all pages`

3. **Wklej kod:**

```html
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

<!-- Loader systemu cookies -->
<script src="https://TWOJA-DOMENA.PL/cookies/joomla-cookie-loader.js"></script>
```

⚠️ **ZAMIEŃ:** `TWOJA-DOMENA.PL` na faktyczną domenę!

4. **Zapisz moduł**

---

### Krok 4: Testowanie (1 min)

1. **Otwórz stronę w trybie incognito**
2. **Banner powinien się pojawić po 2 sekundach**
3. **Otwórz konsolę (F12)** - sprawdź logi:

```
✅ cookie-banner-enhanced.js załadowany!
✅ Konfiguracja załadowana z PHP API
✅ Język załadowany: pl
✅ Style załadowane
🔍 Inicjalizacja skanera cookies...
🎯 CookieConsentEnhanced - GOTOWE
```

4. **Testuj funkcje:**
   - Kliknij "Zaakceptuj wszystkie" - banner znika
   - Odśwież stronę - banner NIE pojawia się (zgoda zapisana)
   - Kliknij ikonę 🍪 w rogu - banner wraca
   - Kliknij "Dostosuj ustawienia" - zobacz listę cookies

---

## ✅ Gotowe! System działa!

### Co dalej?

#### Dostosuj wygląd
```
Panel: https://twoja-domena.pl/cookies/config-panel.html
→ Sekcja "Wygląd i styl"
→ Wybierz motyw: Domyślny, Ciemny, Minimalistyczny...
→ Zapisz
```

#### Przetestuj na poddomenach
```
✅ www.twoja-domena.pl - działa
✅ shop.twoja-domena.pl - działa (ta sama zgoda!)
✅ blog.twoja-domena.pl - działa (ta sama zgoda!)
```

#### Sprawdź Google Consent Mode
```javascript
// W konsoli:
dataLayer.filter(item => item[0] === 'consent')
```

---

## 🔥 Najczęstsze błędy i rozwiązania

### ❌ Banner się nie pokazuje

**Sprawdź:**
```javascript
// W konsoli (F12):
console.log(window.cookieConsent);  // Powinno być: Object
```

**Jeśli `undefined`:**
- Sprawdź ścieżkę do pliku `joomla-cookie-loader.js`
- Sprawdź czy pliki cookies są dostępne (404?)
- Otwórz Network tab i zobacz które pliki nie ładują się

**Jeśli Object ale banner nie widać:**
```javascript
// Wymuś pokazanie:
window.cookieConsent.showBanner();

// Sprawdź zgodę:
console.log(window.cookieConsent.getLocalConsent());

// Jeśli jest zgoda - wyczyść (dla testów):
document.cookie = "cookie_consent=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
localStorage.removeItem('cookie_consent');
location.reload();
```

---

### ❌ Pozycja banera się nie zmienia

**Rozwiązanie:**
1. Wyczyść cache przeglądarki (Ctrl+Shift+R)
2. Sprawdź konfigurację:
```javascript
console.log(window.cookieConsent.configManager.config.settings.bannerPosition);
```
3. Jeśli nieprawidłowa - wejdź na panel i zapisz ponownie

---

### ❌ Zgoda nie działa na poddomenach

**Przyczyna:** Brak kropki przed domeną

**Sprawdź:**
```javascript
console.log(window.cookieConsent.configManager.config.settings.domain);
// Powinno być: ".twoja-domena.pl" (z kropką!)
```

**Napraw:**
1. Panel → Ustawienia główne → Domena cookies
2. Wpisz: `.twoja-domena.pl` (KONIECZNIE z kropką na początku!)
3. Zapisz

---

## 📊 Statystyki i monitoring

### W konsoli przeglądarki:

```javascript
// Pokaż statystyki wykrywania:
window.getCookieStats()

// Sprawdź wykryte cookies:
window.cookieConsent.scanner.getDetectedCookies()

// Wymuś skanowanie:
window.cookieConsent.scanner.forceRescan()

// Debug przełączników:
window.debugCookieToggles()
```

---

## 🎓 Zaawansowane

### Zmiana języka programowo
```javascript
window.changeCookieLanguage('en');  // pl, en, de, fr, es, it
```

### Zmiana motywu programowo
```javascript
window.changeCookieTheme('dark');  // default, dark, minimal, colorful
```

### Integracja z Google Analytics 4
```html
<!-- Po skrypcie cookies dodaj: -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
```

System automatycznie zarządza zgodami dla GA4.

---

## 📞 Wsparcie

### Dokumentacja
- **README.md** - kompletna dokumentacja
- **CHANGELOG-FIXES.md** - lista poprawek

### Debugging
1. Otwórz konsolę (F12)
2. Szukaj komunikatów z emoji (🍪, ✅, ❌)
3. Wszystkie operacje są logowane

### Typowe komunikaty
```
✅ - sukces operacji
❌ - błąd
🔧 - konfiguracja
🍪 - wykrywanie cookies
📊 - statystyki
🔄 - aktualizacje
```

---

## 🎉 Gotowe!

System jest skonfigurowany i działa. Zgodność z RODO/GDPR zapewniona!

**Następne kroki:**
1. Dostosuj motywy i kolory
2. Przetestuj na wszystkich urządzeniach
3. Sprawdź integrację z Google Analytics
4. Monitoruj statystyki zgód

**Powodzenia!** 🚀

