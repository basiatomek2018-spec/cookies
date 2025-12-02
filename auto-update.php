<?php
/**
 * System automatycznych aktualizacji
 * Aktualizuje wzorce cookies i tłumaczenia
 */

class AutoUpdate {
    private $patternsFile;
    private $languagesFile;
    private $updateLogFile;
    
    public function __construct() {
        $this->patternsFile = __DIR__ . '/cookie-patterns.json';
        $this->languagesFile = __DIR__ . '/cookie-languages.json';
        $this->updateLogFile = __DIR__ . '/update-log.json';
    }
    
    public function checkForUpdates() {
        $lastCheck = $this->getLastCheck();
        $now = time();
        
        // Sprawdź co 24 godziny
        if ($now - $lastCheck < 86400) {
            return ['status' => 'no_update_needed', 'message' => 'Ostatnia aktualizacja była mniej niż 24h temu'];
        }
        
        return $this->performUpdate();
    }
    
    public function performUpdate() {
        $results = [
            'patterns' => $this->updatePatterns(),
            'languages' => $this->updateLanguages(),
            'timestamp' => time()
        ];
        
        $this->saveLastCheck(time());
        $this->logUpdate($results);
        
        return [
            'status' => 'success',
            'message' => 'Aktualizacja zakończona',
            'results' => $results
        ];
    }
    
    private function updatePatterns() {
        // W rzeczywistości tutaj byłoby pobieranie z zewnętrznego API
        // Na razie tylko symulacja
        $currentPatterns = json_decode(file_get_contents($this->patternsFile), true);
        
        // Sprawdź czy są nowe wzorce do dodania
        // W przyszłości można dodać API endpoint z aktualnymi wzorcami
        
        return [
            'updated' => false,
            'new_patterns' => 0,
            'message' => 'Brak aktualizacji wzorców (funkcja wymaga zewnętrznego API)'
        ];
    }
    
    private function updateLanguages() {
        // W rzeczywistości tutaj byłoby pobieranie z zewnętrznego API
        // Na razie tylko symulacja
        $currentLanguages = json_decode(file_get_contents($this->languagesFile), true);
        
        return [
            'updated' => false,
            'new_languages' => 0,
            'message' => 'Brak aktualizacji tłumaczeń (funkcja wymaga zewnętrznego API)'
        ];
    }
    
    public function forceUpdate() {
        return $this->performUpdate();
    }
    
    private function getLastCheck() {
        if (!file_exists($this->updateLogFile)) {
            return 0;
        }
        
        $log = json_decode(file_get_contents($this->updateLogFile), true);
        return $log['last_check'] ?? 0;
    }
    
    private function saveLastCheck($timestamp) {
        $log = [
            'last_check' => $timestamp,
            'last_update' => time()
        ];
        
        file_put_contents($this->updateLogFile, json_encode($log, JSON_PRETTY_PRINT));
    }
    
    private function logUpdate($results) {
        $log = [
            'last_check' => time(),
            'last_update' => time(),
            'updates' => $results
        ];
        
        file_put_contents($this->updateLogFile, json_encode($log, JSON_PRETTY_PRINT));
    }
    
    public function getUpdateStatus() {
        $lastCheck = $this->getLastCheck();
        $nextCheck = $lastCheck + 86400;
        
        return [
            'last_check' => $lastCheck,
            'last_check_formatted' => $lastCheck > 0 ? date('Y-m-d H:i:s', $lastCheck) : 'Nigdy',
            'next_check' => $nextCheck,
            'next_check_formatted' => date('Y-m-d H:i:s', $nextCheck),
            'can_update' => (time() - $lastCheck) >= 86400
        ];
    }
}

// API endpoint
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

$action = $_GET['action'] ?? 'check';
$updater = new AutoUpdate();

switch ($action) {
    case 'check':
        echo json_encode($updater->checkForUpdates());
        break;
    case 'force':
        echo json_encode($updater->forceUpdate());
        break;
    case 'status':
        echo json_encode($updater->getUpdateStatus());
        break;
    default:
        echo json_encode(['error' => 'Invalid action']);
}
?>

