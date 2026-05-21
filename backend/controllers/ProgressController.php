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
            SELECT t.branch, t.id as topic_id, t.title, up.theory_score, up.practice_score,
                   (up.theory_score >= 60 AND up.practice_score >= 60) AS completed
            FROM user_progress up
            JOIN topics t ON up.topic_id = t.id
            WHERE up.user_id = :user_id
        ");
        $stmt->execute(['user_id' => $_SESSION['user_id']]);
        $progress = $stmt->fetchAll();

        $normalized = array_map(function($item) {
            $item['theory_score'] = (int)$item['theory_score'];
            $item['practice_score'] = (int)$item['practice_score'];
            $item['topic_id'] = (int)$item['topic_id'];
            $item['completed'] = ($item['theory_score'] >= 60 && $item['practice_score'] >= 60) ? 1 : 0;
            return $item;
        }, $progress);

        echo json_encode(['progress' => $normalized], JSON_UNESCAPED_UNICODE);
    }
}
