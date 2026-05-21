<?php
namespace controllers;

use core\Database;
use PDO;

class AdminController {
    private $db;

    public function __construct() {
        if (!isset($_SESSION['user_id'])) {
            http_response_code(401);
            echo json_encode(['error' => 'Not authenticated'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $this->db = Database::getInstance()->getConnection();

        // Перевіряємо роль користувача
        $stmt = $this->db->prepare("SELECT role FROM users WHERE id = :id");
        $stmt->execute(['id' => $_SESSION['user_id']]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$user || $user['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['error' => 'Access denied. Admins only.'], JSON_UNESCAPED_UNICODE);
            exit;
        }
    }

    public function getUsers() {
        $query = "SELECT id, username, role, is_pro, theme FROM users WHERE role != 'admin'";
        $stmt = $this->db->prepare($query);
        $stmt->execute();
        echo json_encode(['users' => $stmt->fetchAll(PDO::FETCH_ASSOC)], JSON_UNESCAPED_UNICODE);
    }

    public function deleteUser($id) {
        $query = "DELETE FROM users WHERE id = :id";
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(":id", $id);
        $stmt->execute();
        echo json_encode(["message" => "Користувача видалено"], JSON_UNESCAPED_UNICODE);
    }

    public function updateTopic() {
        $data = json_decode(file_get_contents("php://input"), true);
        if (!isset($data['id']) || !isset($data['code_example']) || !isset($data['theory_content'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid data'], JSON_UNESCAPED_UNICODE);
            return;
        }

        // 1. Оновлення коду та конспекту в БД
        $query = "UPDATE topics SET code_example = :code_example, theory_content = :theory_content WHERE id = :id";
        $stmt = $this->db->prepare($query);
        $stmt->execute([
            'code_example' => $data['code_example'],
            'theory_content' => $data['theory_content'],
            'id' => $data['id']
        ]);

        // 2. Оновлення конспекту у ФАЙЛІ (CMS + Робота з файлами для демонстрації вимог)
        $dirPath = __DIR__ . "/../storage/lectures";
        if (!is_dir($dirPath)) {
            mkdir($dirPath, 0777, true);
        }
        $filePath = "$dirPath/topic_{$data['id']}.txt";
        file_put_contents($filePath, $data['theory_content']);

        echo json_encode(["message" => "Тему успішно відредаговано"], JSON_UNESCAPED_UNICODE);
    }
}