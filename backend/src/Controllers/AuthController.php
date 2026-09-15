<?php
namespace App\Controllers;

use App\Config\Database;
use Firebase\JWT\JWT;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class AuthController {
    public function register(Request $request, Response $response) {
        $data = $request->getParsedBody();

        if (!$this->validateRegisterInput($data)) {
            return $this->json($response, ['error' => 'Invalid input'], 400);
        }

        $db = Database::connect();
        $stmt = $db->prepare('SELECT id FROM pengguna WHERE email = ?');
        $stmt->execute([$data['email']]);

        if ($stmt->fetch()) {
            return $this->json($response, ['error' => 'Email already exists'], 409);
        }

        $hash = password_hash($data['password'], PASSWORD_ARGON2ID);
        $stmt = $db->prepare('INSERT INTO pengguna (nama, email, password_hash, role) VALUES (?, ?, ?, ?)');
        $stmt->execute([$data['nama'], $data['email'], $hash, 'user']);

        return $this->json($response, ['message' => 'User registered successfully'], 201);
    }

    public function login(Request $request, Response $response) {
        $data = $request->getParsedBody();

        if (!isset($data['email']) || !isset($data['password'])) {
            return $this->json($response, ['error' => 'Email and password required'], 400);
        }

        $db = Database::connect();
        $stmt = $db->prepare('SELECT id, nama, email, password_hash, role FROM pengguna WHERE email = ?');
        $stmt->execute([$data['email']]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($data['password'], $user['password_hash'])) {
            return $this->json($response, ['error' => 'Invalid credentials'], 401);
        }

        $token = JWT::encode([
            'id' => $user['id'],
            'email' => $user['email'],
            'role' => $user['role'],
            'iat' => time(),
            'exp' => time() + 86400 * 7
        ], $_ENV['JWT_SECRET'], 'HS256');

        return $this->json($response, [
            'token' => $token,
            'user' => [
                'id' => $user['id'],
                'nama' => $user['nama'],
                'email' => $user['email'],
                'role' => $user['role']
            ]
        ]);
    }

    private function validateRegisterInput($data) {
        return isset($data['nama'], $data['email'], $data['password'])
            && strlen($data['password']) >= 6
            && filter_var($data['email'], FILTER_VALIDATE_EMAIL);
    }

    private function json(Response $response, $data, $status = 200) {
        $response->getBody()->write(json_encode($data));
        return $response->withStatus($status)->withHeader('Content-Type', 'application/json');
    }
}
