<?php
// Pozwól na CORS z dowolnej domeny (API publiczne)
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

class ConsentAPI {
    private $storageFile;
    private $configFile;
    
    public function __construct() {
        $this->storageFile = __DIR__ . '/consent-storage.json';
        $this->configFile = __DIR__ . '/cookie-config.json';
        $this->ensureStorage();
    }
    
    private function getConfigDomain() {
        if (!file_exists($this->configFile)) {
            return null;
        }
        $config = json_decode(file_get_contents($this->configFile), true);
        return $config['settings']['domain'] ?? null;
    }
    
    public function handleRequest() {
        $action = $_GET['action'] ?? '';
        
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $input = json_decode(file_get_contents('php://input'), true);
            $action = $input['action'] ?? $action;
        }
        
        switch ($action) {
            case 'save_consent':
                $this->saveConsent();
                break;
            case 'get_consent':
                $this->getConsent();
                break;
            case 'get_stats':
                $this->getStats();
                break;
            default:
                echo json_encode(['error' => 'Invalid action']);
        }
    }
    
    private function saveConsent() {
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!isset($input['token']) || !isset($input['consent'])) {
            echo json_encode(['error' => 'Missing data']);
            return;
        }
        
        $storage = $this->readStorage();
        $storage['consents'][$input['token']] = [
            'consent' => $input['consent'],
            'domains' => $input['domains'] ?? [],
            'timestamp' => time(),
            'ip' => $_SERVER['REMOTE_ADDR'] ?? 'unknown',
            'user_agent' => $_SERVER['HTTP_USER_AGENT'] ?? 'unknown'
        ];
        
        $this->cleanupOldConsents($storage);
        $this->writeStorage($storage);
        
        echo json_encode([
            'success' => true, 
            'token' => $input['token'],
            'message' => 'Consent saved for domains: ' . implode(', ', $input['domains'] ?? [])
        ]);
    }
    
    private function getConsent() {
        $token = $_GET['token'] ?? '';
        
        if (!$token) {
            echo json_encode(['error' => 'No token provided']);
            return;
        }
        
        $storage = $this->readStorage();
        $consentData = $storage['consents'][$token] ?? null;
        
        if ($consentData && time() - $consentData['timestamp'] < 30 * 24 * 60 * 60) {
            echo json_encode([
                'success' => true,
                'consent' => $consentData['consent'],
                'timestamp' => $consentData['timestamp']
            ]);
        } else {
            echo json_encode(['error' => 'Consent not found or expired']);
        }
    }
    
    private function getStats() {
        $storage = $this->readStorage();
        $consents = $storage['consents'] ?? [];
        
        // Pobierz domenę z parametru URL lub z konfiguracji
        $requestDomain = $_GET['domain'] ?? null;
        $configDomain = $this->getConfigDomain();
        $targetDomain = $requestDomain ?: $configDomain;
        
        // Filtruj zgody tylko dla domeny z konfiguracji/parametru
        if ($targetDomain) {
            $filteredConsents = [];
            $cleanTargetDomain = ltrim($targetDomain, '.');
            
            foreach ($consents as $token => $consent) {
                $consentDomains = $consent['domains'] ?? [];
                // Sprawdź czy zgoda dotyczy domeny docelowej
                $matches = false;
                foreach ($consentDomains as $domain) {
                    $cleanDomain = ltrim($domain, '.');
                    // Porównaj domeny (z kropką i bez)
                    if ($domain === $targetDomain || 
                        $domain === $cleanTargetDomain ||
                        $cleanDomain === $cleanTargetDomain ||
                        strpos($cleanDomain, $cleanTargetDomain) !== false ||
                        strpos($cleanTargetDomain, $cleanDomain) !== false ||
                        // Sprawdź też czy domena kończy się na targetDomain
                        substr($cleanDomain, -strlen($cleanTargetDomain)) === $cleanTargetDomain ||
                        substr($cleanTargetDomain, -strlen($cleanDomain)) === $cleanDomain) {
                        $matches = true;
                        break;
                    }
                }
                if ($matches) {
                    $filteredConsents[$token] = $consent;
                }
            }
            $consents = $filteredConsents;
        }
        
        $stats = [
            'total_consents' => count($consents),
            'domains' => [],
            'consent_types' => [
                'all' => 0,
                'necessary' => 0,
                'custom' => 0
            ],
            'timeline' => [],
            'daily_stats' => [],
            'device_types' => [],
            'browsers' => []
        ];
        
        $now = time();
        $last30Days = [];
        for ($i = 29; $i >= 0; $i--) {
            $date = date('Y-m-d', $now - ($i * 86400));
            $last30Days[$date] = [
                'all' => 0,
                'necessary' => 0,
                'custom' => 0,
                'total' => 0
            ];
        }
        
        foreach ($consents as $consent) {
            $consentData = $consent['consent'] ?? [];
            
            // Określ typ zgody
            $type = 'custom';
            if (isset($consentData['type'])) {
                $type = $consentData['type'];
            } elseif (isset($consentData['all']) && $consentData['all'] === true) {
                $type = 'all';
            } elseif (isset($consentData['necessary']) && $consentData['necessary'] === true && 
                      (!isset($consentData['analytics']) || !$consentData['analytics']) &&
                      (!isset($consentData['marketing']) || !$consentData['marketing'])) {
                $type = 'necessary';
            }
            
            if (isset($stats['consent_types'][$type])) {
                $stats['consent_types'][$type]++;
            }
            
            // Timeline - poprawka dla struktury danych
            $timestamp = is_numeric($consent['timestamp']) ? $consent['timestamp'] : strtotime($consent['timestamp']);
            if (!$timestamp) {
                $timestamp = time(); // Fallback jeśli timestamp jest nieprawidłowy
            }
            $date = date('Y-m-d', $timestamp);
            if (isset($last30Days[$date])) {
                $last30Days[$date]['total']++;
                if (isset($last30Days[$date][$type])) {
                    $last30Days[$date][$type]++;
                }
            }
            
            // Domains
            foreach ($consent['domains'] ?? [] as $domain) {
                if (!isset($stats['domains'][$domain])) {
                    $stats['domains'][$domain] = 0;
                }
                $stats['domains'][$domain]++;
            }
            
            // Device types
            $userAgent = $consent['user_agent'] ?? '';
            if (preg_match('/mobile|android|iphone|ipad/i', $userAgent)) {
                $stats['device_types']['mobile'] = ($stats['device_types']['mobile'] ?? 0) + 1;
            } else {
                $stats['device_types']['desktop'] = ($stats['device_types']['desktop'] ?? 0) + 1;
            }
            
            // Browsers
            if (preg_match('/chrome/i', $userAgent)) {
                $stats['browsers']['Chrome'] = ($stats['browsers']['Chrome'] ?? 0) + 1;
            } elseif (preg_match('/firefox/i', $userAgent)) {
                $stats['browsers']['Firefox'] = ($stats['browsers']['Firefox'] ?? 0) + 1;
            } elseif (preg_match('/safari/i', $userAgent) && !preg_match('/chrome/i', $userAgent)) {
                $stats['browsers']['Safari'] = ($stats['browsers']['Safari'] ?? 0) + 1;
            } elseif (preg_match('/edge/i', $userAgent)) {
                $stats['browsers']['Edge'] = ($stats['browsers']['Edge'] ?? 0) + 1;
            } else {
                $stats['browsers']['Other'] = ($stats['browsers']['Other'] ?? 0) + 1;
            }
        }
        
        // Przygotuj timeline z datami
        $timeline = [];
        foreach ($last30Days as $date => $data) {
            $timeline[] = array_merge(['date' => $date], $data);
        }
        
        $stats['timeline'] = $timeline;
        $stats['daily_stats'] = $last30Days;
        
        echo json_encode(['success' => true, 'stats' => $stats]);
    }
    
    private function cleanupOldConsents(&$storage) {
        $currentTime = time();
        $storage['consents'] = array_filter($storage['consents'], function($item) use ($currentTime) {
            return $currentTime - $item['timestamp'] < 30 * 24 * 60 * 60;
        });
    }
    
    private function readStorage() {
        if (!file_exists($this->storageFile)) {
            return ['consents' => []];
        }
        
        $data = json_decode(file_get_contents($this->storageFile), true);
        return $data ?: ['consents' => []];
    }
    
    private function writeStorage($data) {
        $result = file_put_contents($this->storageFile, json_encode($data, JSON_PRETTY_PRINT));
        if ($result === false) {
            error_log("Cannot write to storage file: " . $this->storageFile);
        }
    }
    
    private function ensureStorage() {
        if (!file_exists($this->storageFile)) {
            $this->writeStorage(['consents' => []]);
        }
        
        if (!is_writable($this->storageFile)) {
            error_log("Storage file is not writable: " . $this->storageFile);
        }
    }
}

try {
    $api = new ConsentAPI();
    $api->handleRequest();
} catch (Exception $e) {
    echo json_encode(['error' => 'Server error: ' . $e->getMessage()]);
}
?>