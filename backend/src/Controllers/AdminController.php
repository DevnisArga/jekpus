<?php
namespace App\Controllers;

use App\Config\Database;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class AdminController {
    private function checkAdmin(Request $request) {
        $user = $request->getAttribute('user');
        if ($user->role !== 'admin') {
            return false;
        }
        return true;
    }

    // Destinasi CRUD
    public function createDestinasi(Request $request, Response $response) {
        if (!$this->checkAdmin($request)) {
            return $this->json($response, ['error' => 'Unauthorized'], 403);
        }

        $data = $request->getParsedBody();
        $db = Database::connect();

        $stmt = $db->prepare("INSERT INTO destinasi (nama, deskripsi, lokasi, kabupaten_kota_id, latitude, longitude, harga_min, harga_max, jam_buka, jam_tutup) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([
            $data['nama'], $data['deskripsi'], $data['lokasi'],
            $data['kabupaten_kota_id'], $data['latitude'], $data['longitude'],
            $data['harga_min'], $data['harga_max'], $data['jam_buka'], $data['jam_tutup']
        ]);

        return $this->json($response, ['id' => $db->lastInsertId(), 'message' => 'Destinasi created'], 201);
    }

    public function updateDestinasi(Request $request, Response $response, array $args) {
        if (!$this->checkAdmin($request)) {
            return $this->json($response, ['error' => 'Unauthorized'], 403);
        }

        $data = $request->getParsedBody();
        $db = Database::connect();

        $stmt = $db->prepare("UPDATE destinasi SET nama=?, deskripsi=?, lokasi=?, kabupaten_kota_id=?, latitude=?, longitude=?, harga_min=?, harga_max=?, jam_buka=?, jam_tutup=? WHERE id=?");
        $stmt->execute([
            $data['nama'], $data['deskripsi'], $data['lokasi'],
            $data['kabupaten_kota_id'], $data['latitude'], $data['longitude'],
            $data['harga_min'], $data['harga_max'], $data['jam_buka'], $data['jam_tutup'],
            $args['id']
        ]);

        return $this->json($response, ['message' => 'Destinasi updated']);
    }

    public function deleteDestinasi(Request $request, Response $response, array $args) {
        if (!$this->checkAdmin($request)) {
            return $this->json($response, ['error' => 'Unauthorized'], 403);
        }

        $db = Database::connect();
        $stmt = $db->prepare("DELETE FROM destinasi WHERE id = ?");
        $stmt->execute([$args['id']]);

        return $this->json($response, ['message' => 'Destinasi deleted']);
    }

    // Kategori CRUD
    public function createKategori(Request $request, Response $response) {
        if (!$this->checkAdmin($request)) {
            return $this->json($response, ['error' => 'Unauthorized'], 403);
        }

        $data = $request->getParsedBody();
        $db = Database::connect();

        $stmt = $db->prepare("INSERT INTO kategori (nama, deskripsi) VALUES (?, ?)");
        $stmt->execute([$data['nama'], $data['deskripsi']]);

        return $this->json($response, ['id' => $db->lastInsertId(), 'message' => 'Kategori created'], 201);
    }

    public function updateKategori(Request $request, Response $response, array $args) {
        if (!$this->checkAdmin($request)) {
            return $this->json($response, ['error' => 'Unauthorized'], 403);
        }

        $data = $request->getParsedBody();
        $db = Database::connect();

        $stmt = $db->prepare("UPDATE kategori SET nama=?, deskripsi=? WHERE id=?");
        $stmt->execute([$data['nama'], $data['deskripsi'], $args['id']]);

        return $this->json($response, ['message' => 'Kategori updated']);
    }

    public function deleteKategori(Request $request, Response $response, array $args) {
        if (!$this->checkAdmin($request)) {
            return $this->json($response, ['error' => 'Unauthorized'], 403);
        }

        $db = Database::connect();
        $stmt = $db->prepare("DELETE FROM kategori WHERE id = ?");
        $stmt->execute([$args['id']]);

        return $this->json($response, ['message' => 'Kategori deleted']);
    }

    // Assign kategori to destinasi
    public function assignKategori(Request $request, Response $response) {
        if (!$this->checkAdmin($request)) {
            return $this->json($response, ['error' => 'Unauthorized'], 403);
        }

        $data = $request->getParsedBody();
        $db = Database::connect();

        $stmt = $db->prepare("DELETE FROM destinasi_kategori WHERE destinasi_id = ?");
        $stmt->execute([$data['destinasi_id']]);

        $kategori_ids = $data['kategori_ids'] ?? [];
        foreach ($kategori_ids as $k_id) {
            $stmt = $db->prepare("INSERT INTO destinasi_kategori (destinasi_id, kategori_id) VALUES (?, ?)");
            $stmt->execute([$data['destinasi_id'], $k_id]);
        }

        return $this->json($response, ['message' => 'Kategori assigned']);
    }

    // Fakta destinasi
    public function createFakta(Request $request, Response $response) {
        if (!$this->checkAdmin($request)) {
            return $this->json($response, ['error' => 'Unauthorized'], 403);
        }

        $data = $request->getParsedBody();
        $db = Database::connect();

        $stmt = $db->prepare("INSERT INTO fakta_destinasi (destinasi_id, atribut, nilai) VALUES (?, ?, ?)");
        $stmt->execute([$data['destinasi_id'], $data['atribut'], $data['nilai']]);

        return $this->json($response, ['id' => $db->lastInsertId(), 'message' => 'Fakta created'], 201);
    }

    public function deleteFakta(Request $request, Response $response, array $args) {
        if (!$this->checkAdmin($request)) {
            return $this->json($response, ['error' => 'Unauthorized'], 403);
        }

        $db = Database::connect();
        $stmt = $db->prepare("DELETE FROM fakta_destinasi WHERE id = ?");
        $stmt->execute([$args['id']]);

        return $this->json($response, ['message' => 'Fakta deleted']);
    }

    // Aturan rekomendasi
    public function createAturan(Request $request, Response $response) {
        if (!$this->checkAdmin($request)) {
            return $this->json($response, ['error' => 'Unauthorized'], 403);
        }

        $data = $request->getParsedBody();
        $db = Database::connect();

        $stmt = $db->prepare("INSERT INTO aturan_rekomendasi (nama_aturan, kondisi, hasil, bobot) VALUES (?, ?, ?, ?)");
        $stmt->execute([
            $data['nama_aturan'],
            json_encode($data['kondisi']),
            json_encode($data['hasil']),
            $data['bobot'] ?? 1
        ]);

        return $this->json($response, ['id' => $db->lastInsertId(), 'message' => 'Aturan created'], 201);
    }

    public function updateAturan(Request $request, Response $response, array $args) {
        if (!$this->checkAdmin($request)) {
            return $this->json($response, ['error' => 'Unauthorized'], 403);
        }

        $data = $request->getParsedBody();
        $db = Database::connect();

        $stmt = $db->prepare("UPDATE aturan_rekomendasi SET nama_aturan=?, kondisi=?, hasil=?, bobot=?, aktif=? WHERE id=?");
        $stmt->execute([
            $data['nama_aturan'],
            json_encode($data['kondisi']),
            json_encode($data['hasil']),
            $data['bobot'] ?? 1,
            $data['aktif'] ?? true,
            $args['id']
        ]);

        return $this->json($response, ['message' => 'Aturan updated']);
    }

    public function deleteAturan(Request $request, Response $response, array $args) {
        if (!$this->checkAdmin($request)) {
            return $this->json($response, ['error' => 'Unauthorized'], 403);
        }

        $db = Database::connect();
        $stmt = $db->prepare("DELETE FROM aturan_rekomendasi WHERE id = ?");
        $stmt->execute([$args['id']]);

        return $this->json($response, ['message' => 'Aturan deleted']);
    }

    private function json(Response $response, $data, $status = 200) {
        $response->getBody()->write(json_encode($data));
        return $response->withStatus($status)->withHeader('Content-Type', 'application/json');
    }
}
