<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

class UpdateChecker {
    private $versionFile = __DIR__ . '/version.json';
    private $updateUrl = 'https://api.github.com/repos/your-repo/cookie-system/releases/latest';
    
    public function checkUpdates() {
        $currentVersion = $this->getCurrentVersion();
        $latestVersion = $this->getLatestVersion();
        
        return [
            'success' => true,
            'current_version' => $currentVersion,
            'latest_version' => $latestVersion,
            'update_available' => version_compare($latestVersion, $currentVersion, '>'),
            'update_info' => $this->getUpdateInfo()
        ];
    }
    
    private function getCurrentVersion() {
        if (file_exists($this->versionFile)) {
            $data = json_decode(file_get_contents($this->versionFile), true);
            return $data['version'] ?? '1.0.0';
        }
        return '1.0.0';
    }
    
    private function getLatestVersion() {
        // W produkcji można pobrać z GitHub API lub własnego serwera
        // Na razie zwracamy aktualną wersję
        return $this->getCurrentVersion();
    }
    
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
}

$checker = new UpdateChecker();
echo json_encode($checker->checkUpdates(), JSON_PRETTY_PRINT);
?>

