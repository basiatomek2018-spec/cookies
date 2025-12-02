# System Aktualizacji - Dokumentacja Techniczna

## Przegląd

System aktualizacji pozwala na automatyczne sprawdzanie dostępności nowych wersji systemu zarządzania cookies oraz aktualizację komponentów.

## Jak działa system aktualizacji

### Architektura

System aktualizacji składa się z następujących komponentów:

1. **`version.json`** - Plik przechowujący aktualną wersję systemu
2. **`update-checker.php`** - Skrypt PHP sprawdzający dostępność aktualizacji
3. **Panel administracyjny** - Interfejs użytkownika do sprawdzania aktualizacji

### Przepływ działania

```
┌─────────────────┐
│  version.json   │  ← Przechowuje aktualną wersję
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│update-checker.php│  ← Sprawdza dostępność aktualizacji
└────────┬────────┘
         │
         ├─→ Lokalne sprawdzanie (domyślnie)
         │   └─→ Porównuje z version.json
         │
         └─→ Zewnętrzne repozytorium (opcjonalnie)
             └─→ GitHub API / Własne API
                 └─→ Pobiera najnowszą wersję
                     └─→ Porównuje z lokalną
```

### 1. Lokalne sprawdzanie (domyślne)

System domyślnie sprawdza aktualizacje lokalnie:

```php
// update-checker.php
private function getLatestVersion() {
    // Na razie zwracamy aktualną wersję
    return $this->getCurrentVersion();
}
```

**Jak to działa:**
- System odczytuje wersję z `version.json`
- Porównuje z aktualną wersją (na razie zwraca tę samą)
- Sprawdza daty modyfikacji plików komponentów

### 2. Sprawdzanie z repozytorium (opcjonalne)

Aby włączyć sprawdzanie z repozytorium, skonfiguruj URL w `update-checker.php`:

```php
private $updateUrl = 'https://api.github.com/repos/your-repo/cookie-system/releases/latest';
```

**Jak to działa:**
1. System wysyła żądanie HTTP do API repozytorium
2. Pobiera informacje o najnowszej wersji
3. Porównuje z lokalną wersją
4. Zwraca informację o dostępności aktualizacji

### 3. Sprawdzanie komponentów

System sprawdza również wersje poszczególnych komponentów:

- **cookie_patterns**: Wzorce wykrywania cookies
- **translations**: Tłumaczenia
- **core**: Główny kod systemu

```php
private function getUpdateInfo() {
    return [
        'cookie_patterns' => [
            'last_update' => filemtime(__DIR__ . '/cookie-patterns.json'),
            'version' => '1.0.0'
        ],
        'translations' => [
            'last_update' => filemtime(__DIR__ . '/cookie-languages.json'),
            'version' => '1.0.0'
        ]
    ];
}
```

## Konfiguracja

### Plik version.json

```json
{
  "version": "1.0.0",
  "last_update": "2024-12-02",
  "components": {
    "cookie_patterns": "1.0.0",
    "translations": "1.0.0",
    "core": "1.0.0"
  }
}
```

### Konfiguracja repozytorium

Aby włączyć sprawdzanie z GitHub:

1. Otwórz `update-checker.php`
2. Zmień `$updateUrl` na URL Twojego repozytorium:

```php
private $updateUrl = 'https://api.github.com/repos/username/repo/releases/latest';
```

3. Opcjonalnie dodaj token autoryzacji:

```php
private function getLatestVersion() {
    $ch = curl_init($this->updateUrl);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Authorization: token YOUR_GITHUB_TOKEN',
        'User-Agent: Cookie-System-Update-Checker'
    ]);
    // ... reszta kodu
}
```

## Użycie w panelu administracyjnym

### Sprawdzanie aktualizacji

1. Otwórz panel administracyjny (`admin.html`)
2. Kliknij "Aktualizacje" w menu bocznym
3. Kliknij "Sprawdź aktualizacje"
4. System wyświetli wynik

### API Response

```json
{
  "success": true,
  "current_version": "1.0.0",
  "latest_version": "1.0.1",
  "update_available": true,
  "update_info": {
    "cookie_patterns": {
      "last_update": 1701532800,
      "version": "1.0.0"
    },
    "translations": {
      "last_update": 1701532800,
      "version": "1.0.0"
    }
  }
}
```

## Bezpieczeństwo

### Zalecenia

1. **Weryfikacja źródła**: Zawsze weryfikuj źródło aktualizacji
2. **Backup**: Zrób backup przed aktualizacją
3. **Testowanie**: Przetestuj aktualizacje w środowisku testowym
4. **Autoryzacja**: Użyj tokenów API dla repozytoriów prywatnych

### Ograniczenia

- System nie wykonuje automatycznych aktualizacji (tylko sprawdza dostępność)
- Aktualizacje muszą być wykonane ręcznie przez administratora
- System nie weryfikuje integralności plików

## Rozszerzanie systemu

### Dodanie nowego źródła aktualizacji

Możesz dodać własne źródło aktualizacji:

```php
private function getLatestVersionFromCustomSource() {
    // Twój kod do pobierania wersji
    $response = file_get_contents('https://your-api.com/latest-version');
    $data = json_decode($response, true);
    return $data['version'];
}
```

### Dodanie nowych komponentów

Aby dodać nowy komponent do sprawdzania:

1. Dodaj do `version.json`:
```json
{
  "components": {
    "new_component": "1.0.0"
  }
}
```

2. Dodaj do `getUpdateInfo()`:
```php
'new_component' => [
    'last_update' => filemtime(__DIR__ . '/new-component.json'),
    'version' => '1.0.0'
]
```

## Troubleshooting

### Problem: System nie znajduje aktualizacji

**Rozwiązanie:**
- Sprawdź, czy `version.json` istnieje i jest poprawny
- Sprawdź uprawnienia do plików
- Sprawdź logi serwera PHP

### Problem: Błąd połączenia z repozytorium

**Rozwiązanie:**
- Sprawdź, czy serwer ma dostęp do internetu
- Sprawdź, czy URL repozytorium jest poprawny
- Sprawdź, czy nie ma blokady firewall

### Problem: Nieprawidłowa wersja

**Rozwiązanie:**
- Sprawdź format wersji (powinien być zgodny z Semantic Versioning)
- Sprawdź, czy `version.json` jest poprawnie sformatowany

---

**Ostatnia aktualizacja**: 2024-12-02

