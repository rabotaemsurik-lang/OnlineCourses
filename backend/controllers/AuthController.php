<?php
namespace controllers;

use models\User;

class AuthController {
    public function register() {
        $data = json_decode(file_get_contents("php://input"), true);
        if (empty($data['username']) || empty($data['password'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Username and password are required'], JSON_UNESCAPED_UNICODE);
            return;
        }

        $userModel = new User();
        if ($userModel->findByUsername($data['username'])) {
            http_response_code(409);
            echo json_encode(['error' => 'Username already exists'], JSON_UNESCAPED_UNICODE);
            return;
        }

        if ($userModel->create($data['username'], $data['password'])) {
            $user = $userModel->findByUsername($data['username']);
            $_SESSION['user_id'] = $user['id'];
            echo json_encode(['message' => 'Registration successful', 'user' => [
                'id' => (int)$user['id'],
                'username' => $user['username'],
                'role' => $user['role'],
                'is_pro' => (bool)$user['is_pro']
            ]], JSON_UNESCAPED_UNICODE);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Registration failed'], JSON_UNESCAPED_UNICODE);
        }
    }

    public function login() {
        $data = json_decode(file_get_contents("php://input"), true);
        if (empty($data['username']) || empty($data['password'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Username and password are required'], JSON_UNESCAPED_UNICODE);
            return;
        }

        $userModel = new User();
        $user = $userModel->findByUsername($data['username']);

        if ($user && password_verify($data['password'], $user['password'])) {
            $_SESSION['user_id'] = $user['id'];
            echo json_encode(['message' => 'Login successful', 'user' => [
                'id' => (int)$user['id'],
                'username' => $user['username'],
                'role' => $user['role'],
                'is_pro' => (bool)$user['is_pro']
            ]], JSON_UNESCAPED_UNICODE);
        } else {
            http_response_code(401);
            echo json_encode(['error' => 'Invalid credentials'], JSON_UNESCAPED_UNICODE);
        }
    }

    public function logout() {
        session_destroy();
        echo json_encode(['message' => 'Logged out successfully'], JSON_UNESCAPED_UNICODE);
    }

    public function me() {
        if (!isset($_SESSION['user_id'])) {
            http_response_code(401);
            echo json_encode(['error' => 'Not authenticated'], JSON_UNESCAPED_UNICODE);
            return;
        }

        $userModel = new User();
        $user = $userModel->findById($_SESSION['user_id']);
        if ($user) {
            $user['id'] = (int)$user['id'];
            $user['is_pro'] = (bool)$user['is_pro'];
            echo json_encode(['user' => $user], JSON_UNESCAPED_UNICODE);
        } else {
            http_response_code(404);
            echo json_encode(['error' => 'User not found'], JSON_UNESCAPED_UNICODE);
        }
    }
}