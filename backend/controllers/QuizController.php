<?php
namespace controllers;

use core\Database;

class QuizController {
    public function getQuiz($topicId, $type) {
        if (!isset($_SESSION['user_id'])) {
            http_response_code(401);
            echo json_encode(['error' => 'Not authenticated'], JSON_UNESCAPED_UNICODE);
            return;
        }

        $db = Database::getInstance()->getConnection();
        $stmt = $db->prepare("SELECT id, question, options FROM quizzes WHERE topic_id = :topic_id AND type = :type");
        $stmt->execute(['topic_id' => $topicId, 'type' => $type]);
        $quizzes = $stmt->fetchAll();

        // Декодуємо options і фільтруємо питання з невалідним JSON
        $validQuizzes = [];
        foreach ($quizzes as $quiz) {
            $options = json_decode($quiz['options'], true);
            if (json_last_error() === JSON_ERROR_NONE && is_array($options) && count($options) >= 2) {
                $quiz['options'] = $options;
                $quiz['id'] = (int)$quiz['id'];
                $validQuizzes[] = $quiz;
            }
        }

        echo json_encode(['quizzes' => $validQuizzes], JSON_UNESCAPED_UNICODE);
    }

    public function submitQuiz() {
        if (!isset($_SESSION['user_id'])) {
            http_response_code(401);
            echo json_encode(['error' => 'Not authenticated'], JSON_UNESCAPED_UNICODE);
            return;
        }

        $data = json_decode(file_get_contents("php://input"), true);
        if (!isset($data['topic_id']) || !isset($data['type']) || !isset($data['answers'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid data'], JSON_UNESCAPED_UNICODE);
            return;
        }

        $topicId = $data['topic_id'];
        $type = $data['type']; // 'theory' або 'practice'
        $userAnswers = $data['answers']; // Масив об'єктів або словник { question_id => selected_option_index }
        $userId = $_SESSION['user_id'];

        $db = Database::getInstance()->getConnection();

        // Отримуємо всі питання для цієї теми та типу з правильними відповідями
        $stmt = $db->prepare("SELECT id, question, options, correct_option FROM quizzes WHERE topic_id = :topic_id AND type = :type");
        $stmt->execute(['topic_id' => $topicId, 'type' => $type]);
        $questions = $stmt->fetchAll();

        if (empty($questions)) {
            http_response_code(404);
            echo json_encode(['error' => 'Questions not found for this topic/type'], JSON_UNESCAPED_UNICODE);
            return;
        }

        $totalQuestions = count($questions);
        $correctCount = 0;
        $details = [];

        foreach ($questions as $q) {
            $qId = $q['id'];
            $correctOpt = (int)$q['correct_option'];
            // Отримуємо відповідь користувача для цього питання
            $userOpt = isset($userAnswers[$qId]) ? (int)$userAnswers[$qId] : -1;
            
            $isCorrect = ($userOpt === $correctOpt);
            if ($isCorrect) {
                $correctCount++;
            }

            $options = json_decode($q['options'], true);
            if (json_last_error() !== JSON_ERROR_NONE || !is_array($options)) {
                $options = [];
            }

            $details[] = [
                'id' => $qId,
                'question' => $q['question'],
                'options' => $options,
                'correct_option' => $correctOpt,
                'user_option' => $userOpt,
                'is_correct' => $isCorrect
            ];
        }

        $score = round(($correctCount / $totalQuestions) * 100);

        // Перевіряємо та оновлюємо прогрес (найкращий результат)
        $progStmt = $db->prepare("SELECT id, theory_score, practice_score FROM user_progress WHERE user_id = :uid AND topic_id = :tid");
        $progStmt->execute(['uid' => $userId, 'tid' => $topicId]);
        $exists = $progStmt->fetch();

        if ($exists) {
            $field = $type === 'theory' ? 'theory_score' : 'practice_score';
            $updateStmt = $db->prepare("UPDATE user_progress SET $field = GREATEST($field, :score) WHERE id = :id");
            $updateStmt->execute(['score' => $score, 'id' => $exists['id']]);
        } else {
            $tScore = $type === 'theory' ? $score : 0;
            $pScore = $type === 'practice' ? $score : 0;
            $insertStmt = $db->prepare("INSERT INTO user_progress (user_id, topic_id, theory_score, practice_score) VALUES (:uid, :tid, :ts, :ps)");
            $insertStmt->execute(['uid' => $userId, 'tid' => $topicId, 'ts' => $tScore, 'ps' => $pScore]);
        }

        // Записуємо спробу в історію всіх тестів
        $attemptStmt = $db->prepare("INSERT INTO quiz_attempts (user_id, topic_id, type, score, correct_count, total_questions) VALUES (:uid, :tid, :type, :score, :correct, :total)");
        $attemptStmt->execute([
            'uid' => $userId,
            'tid' => $topicId,
            'type' => $type,
            'score' => $score,
            'correct' => $correctCount,
            'total' => $totalQuestions
        ]);

        echo json_encode([
            'message' => 'Quiz checked',
            'score' => $score,
            'correct_count' => $correctCount,
            'total_questions' => $totalQuestions,
            'details' => $details
        ], JSON_UNESCAPED_UNICODE);
    }
}
