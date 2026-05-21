<?php
namespace controllers;

use core\Database;

class ProgressController {
    public function getUserProgress() {
        if (!isset($_SESSION['user_id'])) {
            http_response_code(401);
            echo json_encode(['error' => 'Not authenticated'], JSON_UNESCAPED_UNICODE);
            return;
        }

        $db = Database::getInstance()->getConnection();
        $stmt = $db->prepare("
            SELECT t.branch, t.id as topic_id, t.title, up.theory_score, up.practice_score 
            FROM user_progress up
            JOIN topics t ON up.topic_id = t.id
            WHERE up.user_id = :user_id
        ");
        $stmt->execute(['user_id' => $_SESSION['user_id']]);
        $progress = $stmt->fetchAll();

        echo json_encode(['progress' => $progress], JSON_UNESCAPED_UNICODE);
    }
}
