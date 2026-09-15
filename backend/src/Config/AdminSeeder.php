<?php
namespace App\Config;

class AdminSeeder {
    public static function seed() {
        $db = Database::connect();

        // Create default admin user (email: admin@travel.local, password: Admin@123)
        $adminEmail = 'admin@travel.local';
        $stmt = $db->prepare("SELECT id FROM pengguna WHERE email = ?");
        $stmt->execute([$adminEmail]);

        if (!$stmt->fetch()) {
            $password_hash = password_hash('Admin@123', PASSWORD_ARGON2ID);
            $stmt = $db->prepare("INSERT INTO pengguna (nama, email, password_hash, role) VALUES (?, ?, ?, ?)");
            $stmt->execute(['Administrator', $adminEmail, $password_hash, 'admin']);
            echo "Admin user created: $adminEmail / Admin@123\n";
        } else {
            echo "Admin user already exists.\n";
        }
    }
}
