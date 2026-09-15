<?php
namespace App\Controllers;

use App\Config\Database;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class UlasanController {
    public function create(Request $request, Response $response) {
        $user = $request->getAttribute('user');
        $data = $request->getParsedBody();

        if (!isset($data['destinasi_id']) || !isset($data['rating']) || !isset($data['isi_ulasan'])) {
            return $this->json($response, ['error' => 'Missing required fields'], 400);
        }

        if ($data['rating'] < 1 || $data['rating'] > 5) {
            return $this->json($response, ['error' => 'Rating must be 1-5'], 400);
        }

        $db = Database::connect();
        $stmt = $db->prepare("INSERT INTO ulasan (pengguna_id, destinasi_id, rating, isi_ulasan) VALUES (?, ?, ?, ?)");
        $stmt->execute([$user->id, $data['destinasi_id'], $data['rating'], $data['isi_ulasan']]);

        // Update destinasi rating
        $this->updateDestinationRating($data['destinasi_id'], $db);

        return $this->json($response, ['message' => 'Review created'], 201);
    }

    public function list(Request $request, Response $response, array $args) {
        $destinasi_id = $args['destinasi_id'];
        $db = Database::connect();

        $stmt = $db->prepare("SELECT u.*, p.nama as pengguna_nama FROM ulasan u JOIN pengguna p ON u.pengguna_id = p.id WHERE u.destinasi_id = ? ORDER BY u.created_at DESC");
        $stmt->execute([$destinasi_id]);
        $ulasan = $stmt->fetchAll();

        return $this->json($response, $ulasan);
    }

    public function delete(Request $request, Response $response, array $args) {
        $user = $request->getAttribute('user');
        $ulasan_id = $args['id'];
        $db = Database::connect();

        $stmt = $db->prepare("SELECT pengguna_id, destinasi_id FROM ulasan WHERE id = ?");
        $stmt->execute([$ulasan_id]);
        $ulasan = $stmt->fetch();

        if (!$ulasan || ($ulasan['pengguna_id'] !== $user->id && $user->role !== 'admin')) {
            return $this->json($response, ['error' => 'Unauthorized'], 403);
        }

        $stmt = $db->prepare("DELETE FROM ulasan WHERE id = ?");
        $stmt->execute([$ulasan_id]);

        $this->updateDestinationRating($ulasan['destinasi_id'], $db);

        return $this->json($response, ['message' => 'Review deleted']);
    }

    private function updateDestinationRating($destinasi_id, $db) {
        $stmt = $db->prepare("SELECT AVG(rating) as avg_rating FROM ulasan WHERE destinasi_id = ?");
        $stmt->execute([$destinasi_id]);
        $result = $stmt->fetch();
        $avg = $result['avg_rating'] ?? 0;

        $stmt = $db->prepare("UPDATE destinasi SET rating = ? WHERE id = ?");
        $stmt->execute([$avg, $destinasi_id]);
    }

    private function json(Response $response, $data, $status = 200) {
        $response->getBody()->write(json_encode($data));
        return $response->withStatus($status)->withHeader('Content-Type', 'application/json');
    }
}
