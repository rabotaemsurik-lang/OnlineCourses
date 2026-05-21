<?php
// backend/config/routes.php

/** @var \core\Router $router */

// Auth routes
$router->post('/api/register', 'AuthController@register');
$router->post('/api/login', 'AuthController@login');
$router->post('/api/logout', 'AuthController@logout');
$router->get('/api/me', 'AuthController@me');

// Course routes
$router->get('/api/topics', 'CourseController@getTopics');
$router->get('/api/topics/([0-9]+)', 'CourseController@getTopicDetails');

// Progress & Quiz routes
$router->get('/api/progress', 'ProgressController@getUserProgress');
$router->get('/api/quiz/([0-9]+)/([a-zA-Z]+)', 'QuizController@getQuiz');
$router->post('/api/quiz/submit', 'QuizController@submitQuiz');

// User settings (File upload demonstration)
$router->post('/api/user/avatar', 'UserController@uploadAvatar');
$router->post('/api/user/pro', 'UserController@upgradeToPro');

// Admin panel (CMS CRUD)
$router->get('/api/admin/users', 'AdminController@getUsers');
$router->delete('/api/admin/users/([0-9]+)', 'AdminController@deleteUser');
$router->post('/api/admin/topics/update', 'AdminController@updateTopic');

