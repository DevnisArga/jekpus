<?php
use Slim\Routing\RouteCollectorProxy;
use App\Controllers\UlasanController;

$app->group('/api/ulasan', function (RouteCollectorProxy $group) {
    $controller = new UlasanController();
    $group->post('', [$controller, 'create']);
    $group->get('/{destinasi_id}', [$controller, 'list']);
    $group->delete('/{id}', [$controller, 'delete']);
});
