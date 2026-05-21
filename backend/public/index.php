<?php
// backend/public/index.php

// Налаштування роботи з сесіями (Cookie / Session)
session_set_cookie_params([
    'lifetime' => 86400,
    'path' => '/',
    'domain' => '',
    'secure' => false, // для локалхоста
    'httponly' => true,
    'samesite' => 'Lax'
]);
session_start();

// Включаємо буферизацію виводу (ОБОВ'ЯЗКОВА УМОВА)
ob_start();

// Налаштування CORS
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (preg_match('~^https?://(localhost|127\.0\.0\.1)(:\d+)?$~', $origin)) {
    header("Access-Control-Allow-Origin: $origin");
} else {
    header("Access-Control-Allow-Origin: http://localhost:5173");
}
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200); // Встановлення HTTP-статус кодів (ОБОВ'ЯЗКОВА УМОВА)
    exit;
}

header('Content-Type: application/json; charset=utf-8');

// Простий Autoloader (ООП в РНР)
spl_autoload_register(function ($class) {
    // Прибираємо початковий слеш, якщо є
    $class = ltrim($class, '\\');
    // Замінюємо зворотні слеші на системні розділювачі директорій
    $path = str_replace('\\', DIRECTORY_SEPARATOR, $class) . '.php';
    $fullPath = __DIR__ . '/../' . $path;
    
    if (file_exists($fullPath)) {
        require_once $fullPath;
    }
});

use core\Router;

try {
    $router = new Router();
    
    // Підключаємо маршрути
    require_once __DIR__ . '/../config/routes.php';
    
    $router->dispatch($_SERVER['REQUEST_URI'], $_SERVER['REQUEST_METHOD']);

} catch (\Exception $e) {
    http_response_code($e->getCode() >= 400 && $e->getCode() < 600 ? $e->getCode() : 500);
    echo json_encode(['error' => $e->getMessage()]);
}

// Отримуємо згенерований вивід (ОБОВ'ЯЗКОВА УМОВА)
$output = ob_get_contents();

// Очищаємо буфер (ОБОВ'ЯЗКОВА УМОВА)
ob_clean();

// Якщо є якийсь випадковий вивід (помилки PHP, warn-и), логуємо, але не ламаємо JSON
if ($output) {
    // Перевіряємо чи це валідний JSON
    json_decode($output);
    if (json_last_error() === JSON_ERROR_NONE) {
        // Це згенерована відповідь API
        echo $output;
    } else {
        // Якщо це не JSON, можливо сталася помилка PHP, яку ми не хочемо показувати напряму
        error_log("Unexpected output captured by ob_start: " . $output);
        echo json_encode(['error' => 'Internal server error. Check logs.']);
    }
}