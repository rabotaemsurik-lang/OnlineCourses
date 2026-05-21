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

// Admin panel — Users
$router->get('/api/admin/users',                        'AdminController@getUsers');
$router->post('/api/admin/users',                       'AdminController@createUser');
$router->post('/api/admin/users/([0-9]+)/password',     'AdminController@changePassword');
$router->delete('/api/admin/users/([0-9]+)',            'AdminController@deleteUser');
$router->get('/api/admin/users/([0-9]+)/stats',         'AdminController@getUserStats');

// Admin panel — Topics
$router->post('/api/admin/topics',                      'AdminController@createTopic');
$router->post('/api/admin/topics/update',               'AdminController@updateTopic');
$router->delete('/api/admin/topics/([0-9]+)',           'AdminController@deleteTopic');

// News content
$router->get('/api/news',                                'CourseController@getNews');
$router->post('/api/admin/news',                         'AdminController@updateNews');
