<?php
namespace controllers;

use models\Topic;
use models\User;

class CourseController {
    public function getTopics() {
        $topicModel = new Topic();
        $topics = $topicModel->getAll();
        echo json_encode(['branches' => $topics], JSON_UNESCAPED_UNICODE);
    }

    public function getTopicDetails($id) {
        if (!isset($_SESSION['user_id'])) {
            http_response_code(401);
            echo json_encode(['error' => 'Not authenticated'], JSON_UNESCAPED_UNICODE);
            return;
        }

        $userModel = new User();
        $user = $userModel->findById($_SESSION['user_id']);

        $topicModel = new Topic();
        $topic = $topicModel->getById($id);

        if (!$topic) {
            http_response_code(404);
            echo json_encode(['error' => 'Topic not found'], JSON_UNESCAPED_UNICODE);
            return;
        }

        if ($topic['is_pro'] && !$user['is_pro']) {
            http_response_code(403);
            echo json_encode(['error' => 'This is a PRO topic. Please upgrade to Pro to access this content.'], JSON_UNESCAPED_UNICODE);
            return;
        }

        // Якщо контенту в базі немає, віддаємо заглушку для демонстрації
        if (empty($topic['code_example'])) {
            $topic['theory_content'] = "Офіційний конспект для теми: " . $topic['title'] . ". Тут вивчаються базові концепції.";
            $topic['code_example'] = "<?php\n// Приклад коду для: " . $topic['title'] . "\n\necho 'Hello World!';\n?>";
        }

        // Отримуємо прогрес користувача для цієї теми
        $db = \core\Database::getInstance()->getConnection();
        $progressStmt = $db->prepare("SELECT theory_score, practice_score FROM user_progress WHERE user_id = :user_id AND topic_id = :topic_id");
        $progressStmt->execute(['user_id' => $_SESSION['user_id'], 'topic_id' => $id]);
        $progress = $progressStmt->fetch();

        $topic['progress'] = $progress ? [
            'theory_score' => (int)$progress['theory_score'],
            'practice_score' => (int)$progress['practice_score']
        ] : null;

        echo json_encode(['topic' => $topic], JSON_UNESCAPED_UNICODE);
    }
}