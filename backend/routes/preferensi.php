<?php
use Slim\Routing\RouteCollectorProxy;
use App\Controllers\PreferensiController;

$app->group('/api/preferensi', function (RouteCollectorProxy $group) {
    $controller = new PreferensiController();
    $group->get('', [$controller, 'get']);
    $group->post('', [$controller, 'save']);
});
