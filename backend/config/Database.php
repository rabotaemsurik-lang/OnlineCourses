<?php
class Database {
    // Оскільки PHP та MySQL в одному Docker Compose, хостом є ім'я сервісу 'db'
    private $host = "db";
    private $port = "3306"; // Внутрішній порт контейнера MySQL
    private $db_name = "Coursework";
    private $username = "root";
    private $password = "password"; // Пароль, вказаний у docker-compose.yml
    public $conn;

    public function getConnection() {
        $this->conn = null;
        try {
            // Додаємо charset для запобігання проблемам з кодуванням
            $dsn = "mysql:host=" . $this->host . ";port=" . $this->port . ";dbname=" . $this->db_name . ";charset=utf8mb4";

            $this->conn = new PDO($dsn, $this->username, $this->password);
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        } catch(PDOException $exception) {
            echo "Connection error: " . $exception->getMessage();
        }
        return $this->conn;
    }
}