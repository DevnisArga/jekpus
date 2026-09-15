<?php
use Slim\Routing\RouteCollectorProxy;
use App\Controllers\AuthController;

$app->group('/api/auth', function (RouteCollectorProxy $group) {
    $controller = new AuthController();
    $group->post('/register', [$controller, 'register']);
    $group->post('/login', [$controller, 'login']);
});
