<?php
use Slim\Routing\RouteCollectorProxy;
use App\Controllers\AdminController;

$app->group('/api/admin', function (RouteCollectorProxy $group) {
    $controller = new AdminController();

    // Destinasi
    $group->post('/destinasi', [$controller, 'createDestinasi']);
    $group->put('/destinasi/{id}', [$controller, 'updateDestinasi']);
    $group->delete('/destinasi/{id}', [$controller, 'deleteDestinasi']);

    // Kategori
    $group->post('/kategori', [$controller, 'createKategori']);
    $group->put('/kategori/{id}', [$controller, 'updateKategori']);
    $group->delete('/kategori/{id}', [$controller, 'deleteKategori']);

    // Assign
    $group->post('/assign-kategori', [$controller, 'assignKategori']);

    // Fakta
    $group->post('/fakta', [$controller, 'createFakta']);
    $group->delete('/fakta/{id}', [$controller, 'deleteFakta']);

    // Aturan
    $group->post('/aturan', [$controller, 'createAturan']);
    $group->put('/aturan/{id}', [$controller, 'updateAturan']);
    $group->delete('/aturan/{id}', [$controller, 'deleteAturan']);
});
