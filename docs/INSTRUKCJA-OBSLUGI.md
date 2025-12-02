# Instrukcja Obsługi - System Zarządzania Cookies

## Spis Treści

1. [Wprowadzenie](#wprowadzenie)
2. [Instalacja](#instalacja)
3. [Konfiguracja podstawowa](#konfiguracja-podstawowa)
4. [Panel Administracyjny](#panel-administracyjny)
5. [Zarządzanie motywami](#zarządzanie-motywami)
6. [Statystyki i raporty](#statystyki-i-raporty)
7. [Aktualizacje systemu](#aktualizacje-systemu)
8. [Rozwiązywanie problemów](#rozwiązywanie-problemów)

---

## Wprowadzenie

System Zarządzania Cookies to kompleksowe rozwiązanie do zarządzania zgodami użytkowników na pliki cookies zgodnie z wymogami GDPR, CCPA i LGPD.

### Główne funkcje:
- Automatyczne wykrywanie i kategoryzacja cookies
- Panel administracyjny z pełną konfiguracją
- Integracja z Google Consent Mode v2
- Dashboard statystyk
- Edytor motywów
- Raporty zgodności
- System automatycznych aktualizacji

---

## Instalacja

### Wymagania:
- PHP 7.4 lub nowszy
- Serwer WWW (Apache/Nginx)
- Przeglądarka z obsługą JavaScript

### Kroki instalacji:

1. **Pobierz pliki systemu**
   - Skopiuj wszystkie pliki do katalogu na serwerze

2. **Skonfiguruj uprawnienia**
   ```bash
   chmod 755 cookie-consent-api.php
   chmod 755 config.php
   chmod 755 update-checker.php
   chmod 666 cookie-config.json
   chmod 666 consent-storage.json
   ```

3. **Skonfiguruj domenę**
   - Otwórz `admin.html` w przeglądarce
   - Ustaw domenę cookies w sekcji "Ustawienia główne"

4. **Dodaj skrypt do strony**
   - Zobacz sekcję "Integracja" w `docs/README.md`

---

## Konfiguracja podstawowa

### 1. Ustawienia główne

W panelu administracyjnym (`admin.html`) możesz skonfigurować:

- **Domena cookies**: Domena, dla której mają być zapisywane zgody (np. `.example.com`)
- **Domyślny język**: Język domyślny banera
- **Pozycja banera**: Gdzie ma się wyświetlać baner (góra, dół, lewo, prawo)
- **Animacja**: Rodzaj animacji przy pokazywaniu banera

### 2. Wygląd i styl

- **Motyw**: Wybór gotowego motywu lub własny
- **Pozycja ikony floating**: Gdzie ma się wyświetlać ikona po zamknięciu banera
- **Odstępy**: Dostosowanie pozycji ikony floating dla desktop i mobile

### 3. Funkcje systemu

Możesz włączyć/wyłączyć:
- Ikona floating po zamknięciu
- Automatyczne skanowanie cookies
- Powiadomienia
- Lista wykrytych cookies
- Przełącznik języków

---

## Panel Administracyjny

### Dostęp do panelu

Otwórz plik `admin.html` w przeglądarce. Panel jest dostępny lokalnie lub przez serwer WWW.

### Sekcje panelu:

1. **Ustawienia główne**
   - Podstawowa konfiguracja systemu

2. **Wygląd i styl**
   - Wybór motywu i dostosowanie wyglądu

3. **Funkcje**
   - Włączanie/wyłączanie funkcji systemu

4. **Zaawansowane**
   - Zaawansowane opcje konfiguracji

5. **Podgląd**
   - Podgląd aktualnej konfiguracji w formacie JSON

### Tłumaczenia

Panel obsługuje 6 języków:
- 🇵🇱 Polski
- 🇬🇧 English
- 🇩🇪 Deutsch
- 🇷🇺 Русский
- 🇮🇹 Italiano
- 🇪🇸 Español

Przełącznik języków znajduje się w prawym górnym rogu panelu.

---

## Zarządzanie motywami

### Edytor Motywów

1. **Wybór motywu**
   - Otwórz `theme-editor.html`
   - Wybierz motyw do edycji z listy lub kafelków
   - Każdy motyw pokazuje swoją kolorystykę

2. **Edycja kolorów**
   - Kolor główny (Primary)
   - Kolor drugorzędny (Secondary)
   - Tło banera (Background)
   - Kolor tekstu (Text)
   - Tło sekcji ustawień
   - Tekst sekcji ustawień
   - Tło ikony floating

3. **Podgląd na żywo**
   - Baner przed rozwinięciem
   - Baner po rozwinięciu z ustawieniami

4. **Zapisywanie**
   - Wybierz motyw do zapisania
   - Kliknij "Zapisz motyw"
   - Zmiany są natychmiast widoczne

### Eksport/Import

- **Eksport**: Pobierz motyw jako plik JSON
- **Import**: Załaduj wcześniej wyeksportowany motyw

### Resetowanie

Przycisk "Przywróć domyślne ustawienia motywu" przywraca fabryczne ustawienia wybranego motywu.

---

## Statystyki i raporty

### Dashboard Statystyk

Dostęp: `dashboard.html`

**Dostępne statystyki:**
- Wszystkie zgody
- Wszystkie zaakceptowane
- Tylko niezbędne
- Niestandardowe

**Wykresy:**
- Oś czasu (ostatnie 30 dni)
- Podział na urządzenia
- Podział na przeglądarki
- Zgody według domen

### Raporty Zgodności

Dostęp: `reports.html`

**Dostępne raporty:**
- GDPR (RODO)
- CCPA
- LGPD

Każdy raport zawiera:
- Podsumowanie
- Status zgodności
- Rekomendacje

---

## Aktualizacje systemu

### Sprawdzanie aktualizacji

System automatycznie sprawdza dostępność aktualizacji. Możesz również sprawdzić ręcznie:

1. W panelu administracyjnym kliknij "Aktualizacje" w menu bocznym
2. Kliknij "Sprawdź aktualizacje"
3. System wyświetli informację o dostępnych aktualizacjach

### Jak działa system aktualizacji

System sprawdza aktualizacje w następujący sposób:

1. **Lokalna wersja**: System odczytuje wersję z pliku `version.json`
2. **Sprawdzanie repozytorium**: System łączy się z repozytorium (domyślnie GitHub API)
3. **Porównanie wersji**: Porównuje lokalną wersję z najnowszą dostępną
4. **Powiadomienie**: Wyświetla informację o dostępnych aktualizacjach

**Uwaga**: W domyślnej konfiguracji system sprawdza aktualizacje lokalnie. Aby włączyć sprawdzanie z repozytorium, skonfiguruj URL w pliku `update-checker.php`.

### Szczegóły techniczne

Zobacz dokumentację w pliku `docs/AKTUALIZACJE.md` dla szczegółowych informacji o działaniu systemu aktualizacji.

---

## Rozwiązywanie problemów

### Baner nie wyświetla się

1. Sprawdź, czy skrypt jest poprawnie załadowany
2. Sprawdź konsolę przeglądarki pod kątem błędów
3. Upewnij się, że plik `cookie-config.json` istnieje i jest dostępny

### Tłumaczenia nie działają

1. Sprawdź, czy plik `cookie-languages.json` istnieje
2. Sprawdź, czy wybrany język jest dostępny
3. Wyczyść cache przeglądarki

### Statystyki nie zbierają danych

1. Sprawdź uprawnienia do pliku `consent-storage.json`
2. Upewnij się, że użytkownicy akceptują cookies
3. Sprawdź konfigurację domeny w panelu administracyjnym

### Problemy z zapisywaniem konfiguracji

1. Sprawdź uprawnienia do pliku `cookie-config.json`
2. Sprawdź logi serwera PHP
3. Upewnij się, że `config.php` ma odpowiednie uprawnienia

---

## Wsparcie

W razie problemów:
1. Sprawdź dokumentację w folderze `docs/`
2. Sprawdź plik `CHANGELOG.md` dla informacji o zmianach
3. Sprawdź logi serwera i konsolę przeglądarki

---

**Ostatnia aktualizacja**: 2024-12-02

