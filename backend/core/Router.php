<?php
namespace core;

class Router {
    private $routes = [];

    public function get($path, $handler) {
        $this->routes['GET'][$path] = $handler;
    }

    public function post($path, $handler) {
        $this->routes['POST'][$path] = $handler;
    }
    
    public function put($path, $handler) {
        $this->routes['PUT'][$path] = $handler;
    }

    public function delete($path, $handler) {
        $this->routes['DELETE'][$path] = $handler;
    }

    public function dispatch($uri, $method) {
        $parsedUrl = parse_url($uri);
        $path = $parsedUrl['path'];

        if (isset($this->routes[$method])) {
            foreach ($this->routes[$method] as $route => $handler) {
                // Спрощений роутинг з параметрами, наприклад /topics/{id}
                $pattern = preg_replace('/\{[a-zA-Z0-9_]+\}/', '([a-zA-Z0-9_]+)', $route);
                $pattern = "#^" . $pattern . "$#";
                
                if (preg_match($pattern, $path, $matches)) {
                    array_shift($matches); // Видаляємо повний збіг
                    
                    list($controllerName, $actionName) = explode('@', $handler);
                    $controllerClass = "controllers\\" . $controllerName;
                    
                    if (class_exists($controllerClass)) {
                        $controller = new $controllerClass();
                        if (method_exists($controller, $actionName)) {
                            // Викликаємо метод контролера і передаємо параметри з URL
                            call_user_func_array([$controller, $actionName], $matches);
                            return;
                        }
                    }
                }
            }
        }
        
        http_response_code(404);
        echo json_encode(['error' => 'Route not found: ' . $path]);
    }
}
