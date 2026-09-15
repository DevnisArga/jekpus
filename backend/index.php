<?php
require_once __DIR__ . '/vendor/autoload.php';

$dotenv = Dotenv\Dotenv::createImmutable(__DIR__);
$dotenv->load();

use Slim\Factory\AppFactory;
use App\Middleware\CorsMiddleware;
use App\Middleware\AuthMiddleware;

$app = AppFactory::create();

// Middleware
$app->add(new CorsMiddleware());
$app->add(new AuthMiddleware());

// Routes
require_once __DIR__ . '/routes/auth.php';
require_once __DIR__ . '/routes/destinasi.php';
require_once __DIR__ . '/routes/preferensi.php';
require_once __DIR__ . '/routes/rekomendasi.php';
require_once __DIR__ . '/routes/ulasan.php';
require_once __DIR__ . '/routes/admin.php';

$app->run();
