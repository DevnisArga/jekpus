<?php
use Slim\Routing\RouteCollectorProxy;
use App\Controllers\DestinasiController;

$app->group('/api/destinasi', function (RouteCollectorProxy $group) {
    $controller = new DestinasiController();
    $group->get('', [$controller, 'list']);
    $group->get('/detail/{id}', [$controller, 'detail']);
    $group->get('/search', [$controller, 'search']);
    $group->get('/filter', [$controller, 'filter']);
});
