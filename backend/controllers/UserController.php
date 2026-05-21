<?php
namespace controllers;

use models\User;

class UserController {
    // Демонстрація роботи з файлами та каталогами
    public function uploadAvatar() {
        if (!isset($_SESSION['user_id'])) {
            http_response_code(401);
            echo json_encode(['error' => 'Not authenticated'], JSON_UNESCAPED_UNICODE);
            return;
        }

        if (!isset($_FILES['avatar']) || $_FILES['avatar']['error'] !== UPLOAD_ERR_OK) {
            http_response_code(400);
            echo json_encode(['error' => 'No file uploaded or upload error'], JSON_UNESCAPED_UNICODE);
            return;
        }

        $uploadDir = __DIR__ . '/../storage/avatars/';
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0777, true);
        }

        $fileInfo = pathinfo($_FILES['avatar']['name']);
        $ext = strtolower($fileInfo['extension']);
        $allowedExts = ['jpg', 'jpeg', 'png', 'gif'];

        if (!in_array($ext, $allowedExts)) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid file type. Only JPG, PNG, GIF are allowed.'], JSON_UNESCAPED_UNICODE);
            return;
        }

        $newFileName = 'avatar_' . $_SESSION['user_id'] . '_' . time() . '.' . $ext;
        $destination = $uploadDir . $newFileName;

        if (move_uploaded_file($_FILES['avatar']['tmp_name'], $destination)) {
            echo json_encode(['message' => 'Avatar uploaded successfully', 'file' => $newFileName], JSON_UNESCAPED_UNICODE);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to save file'], JSON_UNESCAPED_UNICODE);
        }
    }

    public function upgradeToPro() {
        if (!isset($_SESSION['user_id'])) {
            http_response_code(401);
            echo json_encode(['error' => 'Not authenticated'], JSON_UNESCAPED_UNICODE);
            return;
        }

        $userModel = new User();
        $userModel->upgradePro($_SESSION['user_id']);
        
        echo json_encode(['message' => 'Successfully upgraded to PRO'], JSON_UNESCAPED_UNICODE);
    }
}
