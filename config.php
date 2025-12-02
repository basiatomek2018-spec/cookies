<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

class CookieConfigManager {
    private $configFile;
    private $defaultConfig;
    
    public function __construct() {
        $this->configFile = __DIR__ . '/cookie-config.json';
        $this->defaultConfig = $this->getDefaultConfig();
        $this->ensureConfig();
    }
    
    public function handleRequest() {
        $action = $_GET['action'] ?? 'get';
        
        switch ($action) {
            case 'get':
                return $this->getConfig();
            case 'save':
                return $this->saveConfig();
            case 'options':
                return $this->getAvailableOptions();
            case 'get_content':
                return $this->getContentSettings();
            case 'save_content':
                return $this->saveContentSettings();
            default:
                return ['error' => 'Invalid action'];
        }
    }
    
    private function getConfig() {
        try {
            $config = json_decode(file_get_contents($this->configFile), true);
            return [
                'success' => true,
                'config' => $config,
                'available_options' => $this->getAvailableOptions()
            ];
        } catch (Exception $e) {
            return ['error' => 'Cannot read config: ' . $e->getMessage()];
        }
    }
    
    private function saveConfig() {
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            return ['error' => 'Only POST method allowed'];
        }
        
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!isset($input['config'])) {
            return ['error' => 'No config data provided'];
        }
        
        try {
            // Walidacja konfiguracji
            $validatedConfig = $this->validateConfig($input['config']);


            // Zapisz do pliku
            file_put_contents($this->configFile, json_encode($validatedConfig, JSON_PRETTY_PRINT));
            
            return [
                'success' => true,
                'message' => 'Configuration saved successfully',
                'config' => $validatedConfig
            ];
        } catch (Exception $e) {
            return ['error' => 'Cannot save config: ' . $e->getMessage()];
        }
    }
    
    private function getAvailableOptions() {
        return [
            'languages' => [
                'pl' => 'Polski',
                'en' => 'English', 
                'de' => 'Deutsch',
                'fr' => 'Français',
                'es' => 'Español',
                'it' => 'Italiano'
            ],
            'themes' => [
                'default' => 'Domyślny (jasny)',
                'dark' => 'Ciemny',
                'minimal' => 'Minimalistyczny',
                'colorful' => 'Kolorowy',
                'professional' => 'Profesjonalny',
                'modern' => 'Nowoczesny'
            ],
            'positions' => [
                'bottom-center' => 'Dół środkowy',
                'bottom-left' => 'Dół lewy',
                'bottom-right' => 'Dół prawy', 
                'top-center' => 'Góra środkowa',
                'top-left' => 'Góra lewa',
                'top-right' => 'Góra prawa',
                'center' => 'Środek ekranu'
            ],
            'animations' => [
                'fade' => 'Pojawienie',
                'slide' => 'Wysuwanie',
                'zoom' => 'Powiększenie',
                'bounce' => 'Odbijanie'
            ],
            'floating_icon_positions' => [
                'bottom-right' => 'Prawy dolny róg',
                'bottom-left' => 'Lewy dolny róg',
                'top-right' => 'Prawy górny róg', 
                'top-left' => 'Lewy górny róg'
            ]
        ];
    }
    
    private function validateConfig($config) {
        $options = $this->getAvailableOptions();
        
        // Walidacja języka
        if (!in_array($config['settings']['defaultLanguage'], array_keys($options['languages']))) {
            $config['settings']['defaultLanguage'] = 'pl';
        }
        
        // Walidacja motywu
        if (!in_array($config['settings']['defaultTheme'], array_keys($options['themes']))) {
            $config['settings']['defaultTheme'] = 'default';
        }
        
        // Walidacja pozycji
        if (!in_array($config['settings']['bannerPosition'], array_keys($options['positions']))) {
            $config['settings']['bannerPosition'] = 'bottom-center';
        }
        
        // Walidacja animacji
        if (!in_array($config['settings']['animation'], array_keys($options['animations']))) {
            $config['settings']['animation'] = 'fade';
        }
        
        // Walidacja pozycji ikony
        if (!in_array($config['settings']['floatingIconPosition'], array_keys($options['floating_icon_positions']))) {
            $config['settings']['floatingIconPosition'] = 'bottom-right';
        }
        
        // Walidacja offsetów ikony floating - Desktop
        if (!isset($config['settings']['floatingIconOffsetX']) || !is_numeric($config['settings']['floatingIconOffsetX'])) {
            $config['settings']['floatingIconOffsetX'] = 20;
        } else {
            $config['settings']['floatingIconOffsetX'] = max(0, min(100, (int)$config['settings']['floatingIconOffsetX']));
        }
        
        if (!isset($config['settings']['floatingIconOffsetY']) || !is_numeric($config['settings']['floatingIconOffsetY'])) {
            $config['settings']['floatingIconOffsetY'] = 20;
        } else {
            $config['settings']['floatingIconOffsetY'] = max(0, min(100, (int)$config['settings']['floatingIconOffsetY']));
        }
        
        // Walidacja offsetów ikony floating - Mobile
        if (!isset($config['settings']['floatingIconOffsetXMobile']) || !is_numeric($config['settings']['floatingIconOffsetXMobile'])) {
            $config['settings']['floatingIconOffsetXMobile'] = 15;
        } else {
            $config['settings']['floatingIconOffsetXMobile'] = max(0, min(100, (int)$config['settings']['floatingIconOffsetXMobile']));
        }
        
        if (!isset($config['settings']['floatingIconOffsetYMobile']) || !is_numeric($config['settings']['floatingIconOffsetYMobile'])) {
            $config['settings']['floatingIconOffsetYMobile'] = 15;
        } else {
            $config['settings']['floatingIconOffsetYMobile'] = max(0, min(100, (int)$config['settings']['floatingIconOffsetYMobile']));
        }
        
        // Walidacja backdrop
        if (!isset($config['settings']['backdropEnabled'])) {
            $config['settings']['backdropEnabled'] = true;
        }
        if (!isset($config['settings']['backdropBlur']) || !is_numeric($config['settings']['backdropBlur'])) {
            $config['settings']['backdropBlur'] = 5;
        } else {
            $config['settings']['backdropBlur'] = max(0, min(20, (int)$config['settings']['backdropBlur']));
        }
        if (!isset($config['settings']['backdropColor']) || !preg_match('/^#[0-9A-F]{6}$/i', $config['settings']['backdropColor'])) {
            $config['settings']['backdropColor'] = '#000000';
        }
        if (!isset($config['settings']['backdropOpacity']) || !is_numeric($config['settings']['backdropOpacity'])) {
            $config['settings']['backdropOpacity'] = 0.5;
        } else {
            $config['settings']['backdropOpacity'] = max(0, min(1, (float)$config['settings']['backdropOpacity']));
        }
        
        // Walidacja banner shadow
        if (!isset($config['settings']['bannerShadow'])) {
            $config['settings']['bannerShadow'] = true;
        }
        
        // Walidacja floating icon type
        $validIconTypes = ['cookie', 'settings', 'shield', 'lock', 'eye', 'bell', 'star', 'heart', 'check-circle', 'info', 'alert-circle', 'x-circle', 'help-circle', 'user', 'users', 'home', 'mail', 'phone', 'search', 'menu', 'filter', 'cup', 'custom'];
        if (!isset($config['settings']['floatingIconType']) || !in_array($config['settings']['floatingIconType'], $validIconTypes)) {
            $config['settings']['floatingIconType'] = 'cookie';
        }

        // Walidacja floating icon image and SVG
        if (!isset($config['settings']['floatingIconImage'])) {
            $config['settings']['floatingIconImage'] = '';
        }
        if (!isset($config['settings']['floatingIconSVG'])) {
            $config['settings']['floatingIconSVG'] = '';
        }

        // Walidacja banner languages
        $validLanguages = ['pl', 'en', 'de', 'ru', 'it', 'es'];
        if (!isset($config['settings']['bannerLanguages']) || !is_array($config['settings']['bannerLanguages'])) {
            $config['settings']['bannerLanguages'] = $validLanguages;
        } else {
            // Filtruj tylko poprawne języki
            $config['settings']['bannerLanguages'] = array_filter($config['settings']['bannerLanguages'], function($lang) use ($validLanguages) {
                return in_array($lang, $validLanguages);
            });
            if (empty($config['settings']['bannerLanguages'])) {
                $config['settings']['bannerLanguages'] = $validLanguages;
            }
        }
        
        return $config;
    }
    
    private function ensureConfig() {
        if (!file_exists($this->configFile)) {
            file_put_contents($this->configFile, json_encode($this->defaultConfig, JSON_PRETTY_PRINT));
        }
    }
    
    private function getDefaultConfig() {
        return [
            'settings' => [
                'domain' => '.xway.zami.pl',
                'defaultLanguage' => 'pl',
                'defaultTheme' => 'default',
                'bannerPosition' => 'bottom-center',
                'animation' => 'fade',
                'floatingIconPosition' => 'bottom-right',
                'floatingIconOffsetX' => 20,
                'floatingIconOffsetY' => 20,
                'floatingIconOffsetXMobile' => 15,
                'floatingIconOffsetYMobile' => 15,
                'expiryDays' => 365,
                'autoShowDelay' => 2000,
                'rescanInterval' => 10000,
                'waitForUpdate' => 500,
                'backdropEnabled' => true,
                'backdropBlur' => 5,
                'backdropColor' => '#000000',
                'backdropOpacity' => 0.5,
                'bannerShadow' => true,
                'floatingIconType' => 'cookie',
                'floatingIconImage' => '',
                'floatingIconSVG' => '',
                'bannerLanguages' => ['pl', 'en', 'de', 'ru', 'it', 'es']
            ],
            'themes' => [
                'default' => [
                    'bannerPosition' => 'bottom-center',
                    'animation' => 'fade',
                    'colors' => [
                        'primary' => '#1976d2',
                        'secondary' => '#666',
                        'background' => '#ffffff',
                        'text' => '#1a1a1a'
                    ]
                ],
                'dark' => [
                    'bannerPosition' => 'bottom-center',
                    'animation' => 'fade',
                    'colors' => [
                        'primary' => '#60a5fa',
                        'secondary' => '#ffffff',
                        'background' => '#1a202c',
                        'text' => '#ffffff',
                        'settingsBackground' => '#2d3748',
                        'settingsText' => '#ffffff'
                    ]
                ],
                'minimal' => [
                    'bannerPosition' => 'bottom-center',
                    'animation' => 'slide',
                    'colors' => [
                        'primary' => '#000000',
                        'secondary' => '#000000',
                        'background' => '#ffffff',
                        'text' => '#000000'
                    ]
                ],
                'colorful' => [
                    'bannerPosition' => 'bottom-center',
                    'animation' => 'fade',
                    'colors' => [
                        'primary' => '#ffffff',
                        'secondary' => '#f0f0f0',
                        'background' => 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        'text' => '#ffffff',
                        'settingsBackground' => 'linear-gradient(135deg, #5568d3 0%, #6a3d8f 100%)',
                        'settingsText' => '#ffffff',
                        'floatingIconBg' => '#667eea'
                    ]
                ],
                'professional' => [
                    'bannerPosition' => 'bottom-center',
                    'animation' => 'fade',
                    'colors' => [
                        'primary' => '#2c5530',
                        'secondary' => '#4a7c59',
                        'background' => '#f0f7f2',
                        'text' => '#1a3d1f',
                        'settingsBackground' => '#ffffff',
                        'settingsText' => '#2d3748'
                    ]
                ],
                'modern' => [
                    'bannerPosition' => 'bottom-center',
                    'animation' => 'slide',
                    'colors' => [
                        'primary' => '#805ad5',
                        'secondary' => '#9f7aea',
                        'background' => '#ffffff',
                        'text' => '#1a202c',
                        'settingsBackground' => '#f7fafc',
                        'settingsText' => '#2d3748'
                    ]
                ]
            ],
            'features' => [
                'floatingIcon' => true,
                'autoScan' => true,
                'notifications' => true,
                'cookieList' => true,
                'languageSwitch' => false,
                'autoHide' => false,
                'soundEffects' => false
            ]
        ];
    }

    private function getContentSettings() {
        try {
            $contentFile = __DIR__ . '/content-settings.json';

            if (file_exists($contentFile)) {
                $content = json_decode(file_get_contents($contentFile), true);
                return [
                    'success' => true,
                    'content' => $content
                ];
            } else {
                // Return default empty content structure
                return [
                    'success' => true,
                    'content' => [
                        'privacyPolicy' => [
                            'type' => 'link',
                            'url' => '',
                            'content' => ''
                        ],
                        'bannerContent' => []
                    ]
                ];
            }
        } catch (Exception $e) {
            return ['error' => 'Cannot read content settings: ' . $e->getMessage()];
        }
    }

    private function saveContentSettings() {
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            return ['error' => 'Only POST method allowed'];
        }

        $input = json_decode(file_get_contents('php://input'), true);

        if (!isset($input['content'])) {
            return ['error' => 'No content data provided'];
        }

        try {
            $contentFile = __DIR__ . '/content-settings.json';

            // Validate content structure
            $validatedContent = $this->validateContentSettings($input['content']);

            // Save to file
            file_put_contents($contentFile, json_encode($validatedContent, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));

            return [
                'success' => true,
                'message' => 'Content settings saved successfully',
                'content' => $validatedContent
            ];
        } catch (Exception $e) {
            return ['error' => 'Cannot save content settings: ' . $e->getMessage()];
        }
    }

    private function validateContentSettings($content) {
        // Basic validation
        if (!isset($content['privacyPolicy'])) {
            $content['privacyPolicy'] = [
                'type' => 'link',
                'url' => '',
                'content' => ''
            ];
        }

        if (!isset($content['bannerContent'])) {
            $content['bannerContent'] = [];
        }

        // Ensure all language sections exist
        $languages = ['pl', 'en', 'de', 'ru', 'it', 'es'];
        foreach ($languages as $lang) {
            if (!isset($content['bannerContent'][$lang])) {
                $content['bannerContent'][$lang] = [
                    'title' => '',
                    'description' => '',
                    'buttons' => [
                        'settings' => '',
                        'acceptNecessary' => '',
                        'acceptAll' => '',
                        'saveSettings' => ''
                    ]
                ];
            }
        }

        return $content;
    }
}

// Obsługa requestu
try {
    $manager = new CookieConfigManager();
    $result = $manager->handleRequest();
    echo json_encode($result, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
} catch (Exception $e) {
    echo json_encode(['error' => 'Server error: ' . $e->getMessage()]);
}
?>