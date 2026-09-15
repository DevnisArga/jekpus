<?php
use Slim\Routing\RouteCollectorProxy;
use App\Controllers\RekomendasiController;

$app->group('/api/rekomendasi', function (RouteCollectorProxy $group) {
    $controller = new RekomendasiController();
    $group->post('', [$controller, 'generate']);
    $group->get('/history', [$controller, 'history']);
});
