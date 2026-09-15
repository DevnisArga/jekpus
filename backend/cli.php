<?php
require_once __DIR__ . '/../vendor/autoload.php';

use Dotenv\Dotenv;
use App\Config\Migration;
use App\Config\Seeder;
use App\Config\DestinasiSeeder;
use App\Config\AdminSeeder;

$dotenv = Dotenv::createImmutable(__DIR__ . '/..');
$dotenv->load();

$command = $argv[1] ?? '';

switch ($command) {
    case 'migrate':
        echo "Running migrations...\n";
        Migration::run();
        break;
    case 'seed':
        echo "Seeding database...\n";
        Seeder::seed();
        DestinasiSeeder::seed();
        break;
    case 'setup':
        echo "Setting up database...\n";
        Migration::run();
        Seeder::seed();
        DestinasiSeeder::seed();
        AdminSeeder::seed();
        echo "✓ Setup complete!\n";
        break;
    default:
        echo "Usage:\n";
        echo "  php cli.php migrate  - Run database migrations\n";
        echo "  php cli.php seed     - Seed initial data\n";
        echo "  php cli.php setup    - Run migrations + seed\n";
}
