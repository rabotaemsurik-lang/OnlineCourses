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

        $stmt = $this->db->prepare("SELECT role FROM users WHERE id = :id");
        $stmt->execute(['id' => $_SESSION['user_id']]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$user || $user['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['error' => 'Access denied. Admins only.'], JSON_UNESCAPED_UNICODE);
            exit;
        }
    }

    // ─── USERS ───────────────────────────────────────────────────────────────

    public function getUsers() {
        $stmt = $this->db->query("SELECT id, username, role, is_pro, theme FROM users ORDER BY id ASC");
        echo json_encode(['users' => $stmt->fetchAll(PDO::FETCH_ASSOC)], JSON_UNESCAPED_UNICODE);
    }

    public function createUser() {
        $data = json_decode(file_get_contents("php://input"), true);
        if (empty($data['username']) || empty($data['password'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Username та пароль обов\'язкові'], JSON_UNESCAPED_UNICODE);
            return;
        }

        // Check unique
        $check = $this->db->prepare("SELECT id FROM users WHERE username = :u");
        $check->execute(['u' => $data['username']]);
        if ($check->fetch()) {
            http_response_code(409);
            echo json_encode(['error' => 'Користувач з таким ім\'ям вже існує'], JSON_UNESCAPED_UNICODE);
            return;
        }

        $hash  = password_hash($data['password'], PASSWORD_BCRYPT);
        $role  = ($data['role'] === 'admin') ? 'admin' : 'user';
        $isPro = !empty($data['is_pro']) ? 1 : 0;

        $stmt = $this->db->prepare("INSERT INTO users (username, password, role, is_pro) VALUES (:u, :p, :r, :ip)");
        $stmt->execute(['u' => $data['username'], 'p' => $hash, 'r' => $role, 'ip' => $isPro]);

        $newId = (int)$this->db->lastInsertId();
        echo json_encode([
            'message' => 'Користувача успішно створено',
            'user' => ['id' => $newId, 'username' => $data['username'], 'role' => $role, 'is_pro' => $isPro]
        ], JSON_UNESCAPED_UNICODE);
    }

    public function changePassword($id) {
        $data = json_decode(file_get_contents("php://input"), true);
        if (empty($data['password'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Новий пароль обов\'язковий'], JSON_UNESCAPED_UNICODE);
            return;
        }

        $hash = password_hash($data['password'], PASSWORD_BCRYPT);
        $stmt = $this->db->prepare("UPDATE users SET password = :p WHERE id = :id");
        $stmt->execute(['p' => $hash, 'id' => $id]);

        if ($stmt->rowCount() === 0) {
            http_response_code(404);
            echo json_encode(['error' => 'Користувача не знайдено'], JSON_UNESCAPED_UNICODE);
            return;
        }
        echo json_encode(['message' => 'Пароль успішно змінено'], JSON_UNESCAPED_UNICODE);
    }

    public function deleteUser($id) {
        // Fetch user to check role
        $checkStmt = $this->db->prepare("SELECT role FROM users WHERE id = :id");
        $checkStmt->execute(['id' => $id]);
        $targetUser = $checkStmt->fetch(PDO::FETCH_ASSOC);

        if (!$targetUser) {
            http_response_code(404);
            echo json_encode(['error' => 'Користувача не знайдено'], JSON_UNESCAPED_UNICODE);
            return;
        }

        // Prevent self-delete and admin delete
        if ((int)$id === (int)$_SESSION['user_id'] || $targetUser['role'] === 'admin') {
            http_response_code(400);
            echo json_encode(['error' => 'Не можна видалити адміністратора або самого себе'], JSON_UNESCAPED_UNICODE);
            return;
        }
        $stmt = $this->db->prepare("DELETE FROM users WHERE id = :id");
        $stmt->bindParam(":id", $id);
        $stmt->execute();
        echo json_encode(["message" => "Користувача видалено"], JSON_UNESCAPED_UNICODE);
    }

    public function getUserStats($userId) {
        // Per-topic progress for a specific user
        $stmt = $this->db->prepare("
            SELECT t.id, t.title, t.branch, t.is_pro,
                   COALESCE(up.theory_score, 0)   AS theory_score,
                   COALESCE(up.practice_score, 0) AS practice_score,
                   (SELECT COUNT(*) FROM quiz_attempts qa WHERE qa.user_id = :uid2 AND qa.topic_id = t.id) AS attempts_count
            FROM topics t
            LEFT JOIN user_progress up ON up.topic_id = t.id AND up.user_id = :uid
            ORDER BY t.branch, t.id
        ");
        $stmt->execute(['uid' => $userId, 'uid2' => $userId]);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Fetch user info
        $uStmt = $this->db->prepare("SELECT id, username, role, is_pro FROM users WHERE id = :id");
        $uStmt->execute(['id' => $userId]);
        $user = $uStmt->fetch(PDO::FETCH_ASSOC);

        if (!$user) {
            http_response_code(404);
            echo json_encode(['error' => 'Користувача не знайдено'], JSON_UNESCAPED_UNICODE);
            return;
        }

        // Group by branch
        $byBranch = ['php' => [], 'laravel' => [], 'symfony' => []];
        foreach ($rows as $row) {
            $byBranch[$row['branch']][] = [
                'id'              => (int)$row['id'],
                'title'           => $row['title'],
                'is_pro'          => (bool)$row['is_pro'],
                'theory_score'    => (int)$row['theory_score'],
                'practice_score'  => (int)$row['practice_score'],
                'attempts_count'  => (int)$row['attempts_count'],
            ];
        }

        echo json_encode(['user' => $user, 'stats' => $byBranch], JSON_UNESCAPED_UNICODE);
    }

    // ─── TOPICS ──────────────────────────────────────────────────────────────

    public function createTopic() {
        $data = json_decode(file_get_contents("php://input"), true);
        if (empty($data['title']) || empty($data['branch'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Назва та гілка обов\'язкові'], JSON_UNESCAPED_UNICODE);
            return;
        }

        $branch = in_array($data['branch'], ['php', 'laravel', 'symfony']) ? $data['branch'] : 'php';
        $isPro  = !empty($data['is_pro']) ? 1 : 0;
        $theory = $data['theory_content'] ?? '';
        $code   = $data['code_example']   ?? '';

        $stmt = $this->db->prepare("INSERT INTO topics (branch, title, is_pro, theory_content, code_example) VALUES (:b, :t, :ip, :th, :ce)");
        $stmt->execute(['b' => $branch, 't' => $data['title'], 'ip' => $isPro, 'th' => $theory, 'ce' => $code]);

        $newId = (int)$this->db->lastInsertId();

        // Write lecture file
        $this->writeLectureFile($newId, $theory);

        echo json_encode(['message' => 'Тему створено', 'id' => $newId], JSON_UNESCAPED_UNICODE);
    }

    public function updateTopic() {
        $data = json_decode(file_get_contents("php://input"), true);
        if (!isset($data['id'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid data'], JSON_UNESCAPED_UNICODE);
            return;
        }

        $fields = [];
        $params = ['id' => $data['id']];

        if (isset($data['title']))          { $fields[] = 'title = :title';                   $params['title']          = $data['title']; }
        if (isset($data['branch']))         { $fields[] = 'branch = :branch';                 $params['branch']         = $data['branch']; }
        if (isset($data['is_pro']))         { $fields[] = 'is_pro = :is_pro';                 $params['is_pro']         = $data['is_pro'] ? 1 : 0; }
        if (isset($data['theory_content'])) { $fields[] = 'theory_content = :theory_content'; $params['theory_content'] = $data['theory_content']; }
        if (isset($data['code_example']))   { $fields[] = 'code_example = :code_example';     $params['code_example']   = $data['code_example']; }

        if (empty($fields)) {
            echo json_encode(['message' => 'Nothing to update'], JSON_UNESCAPED_UNICODE);
            return;
        }

        $sql = "UPDATE topics SET " . implode(', ', $fields) . " WHERE id = :id";
        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);

        // Update lecture file if content changed
        if (isset($data['theory_content'])) {
            $this->writeLectureFile($data['id'], $data['theory_content']);
        }

        echo json_encode(["message" => "Тему успішно оновлено"], JSON_UNESCAPED_UNICODE);
    }

    public function deleteTopic($id) {
        $stmt = $this->db->prepare("DELETE FROM topics WHERE id = :id");
        $stmt->execute(['id' => $id]);

        // Remove lecture file if exists
        $filePath = __DIR__ . "/../storage/lectures/topic_{$id}.txt";
        if (file_exists($filePath)) {
            unlink($filePath);
        }

        echo json_encode(["message" => "Тему видалено"], JSON_UNESCAPED_UNICODE);
    }

    public function updateNews() {
        $data = json_decode(file_get_contents("php://input"), true);
        if (empty($data['content'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Текст новини не може бути порожнім'], JSON_UNESCAPED_UNICODE);
            return;
        }

        $news = [
            'title' => trim($data['title'] ?? 'Новини PHP та фреймворків'),
            'content' => trim($data['content']),
            'updated_at' => date('c'),
        ];

        $filePath = __DIR__ . '/../storage/news.json';
        $dir = dirname($filePath);
        if (!is_dir($dir)) {
            mkdir($dir, 0777, true);
        }

        file_put_contents($filePath, json_encode($news, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
        echo json_encode(['message' => 'Новини успішно оновлено', 'news' => $news], JSON_UNESCAPED_UNICODE);
    }

    // ─── HELPERS ─────────────────────────────────────────────────────────────

    private function writeLectureFile($topicId, $content) {
        $dirPath = __DIR__ . "/../storage/lectures";
        if (!is_dir($dirPath)) {
            mkdir($dirPath, 0777, true);
        }
        file_put_contents("$dirPath/topic_{$topicId}.txt", $content);
    }
}