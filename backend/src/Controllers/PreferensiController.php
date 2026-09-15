<?php
namespace App\Controllers;

use App\Config\Database;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class PreferensiController {
    public function get(Request $request, Response $response) {
        $user = $request->getAttribute('user');
        $db = Database::connect();

        $stmt = $db->prepare("SELECT * FROM preferensi_pengguna WHERE pengguna_id = ?");
        $stmt->execute([$user->id]);
        $pref = $stmt->fetch();

        if (!$pref) {
            return $this->json($response, ['error' => 'Preferensi not found'], 404);
        }

        $pref['kategori_ids'] = json_decode($pref['kategori_ids'], true);
        $pref['aktivitas_ids'] = json_decode($pref['aktivitas_ids'], true);
        $pref['fasilitas_ids'] = json_decode($pref['fasilitas_ids'], true);
        $pref['kabupaten_kota_ids'] = json_decode($pref['kabupaten_kota_ids'], true);

        return $this->json($response, $pref);
    }

    public function save(Request $request, Response $response) {
        $user = $request->getAttribute('user');
        $data = $request->getParsedBody();
        $db = Database::connect();

        $stmt = $db->prepare("SELECT id FROM preferensi_pengguna WHERE pengguna_id = ?");
        $stmt->execute([$user->id]);
        $exists = $stmt->fetch();

        $kategori_ids = json_encode($data['kategori_ids'] ?? []);
        $aktivitas_ids = json_encode($data['aktivitas_ids'] ?? []);
        $fasilitas_ids = json_encode($data['fasilitas_ids'] ?? []);
        $kabupaten_kota_ids = json_encode($data['kabupaten_kota_ids'] ?? []);

        if ($exists) {
            $stmt = $db->prepare("UPDATE preferensi_pengguna SET kategori_ids=?, aktivitas_ids=?, fasilitas_ids=?, kabupaten_kota_ids=?, durasi_min=?, durasi_max=?, anggaran_min=?, anggaran_max=?, suasana=? WHERE pengguna_id=?");
            $stmt->execute([
                $kategori_ids,
                $aktivitas_ids,
                $fasilitas_ids,
                $kabupaten_kota_ids,
                $data['durasi_min'] ?? null,
                $data['durasi_max'] ?? null,
                $data['anggaran_min'] ?? null,
                $data['anggaran_max'] ?? null,
                $data['suasana'] ?? null,
                $user->id
            ]);
        } else {
            $stmt = $db->prepare("INSERT INTO preferensi_pengguna (pengguna_id, kategori_ids, aktivitas_ids, fasilitas_ids, kabupaten_kota_ids, durasi_min, durasi_max, anggaran_min, anggaran_max, suasana) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
            $stmt->execute([
                $user->id,
                $kategori_ids,
                $aktivitas_ids,
                $fasilitas_ids,
                $kabupaten_kota_ids,
                $data['durasi_min'] ?? null,
                $data['durasi_max'] ?? null,
                $data['anggaran_min'] ?? null,
                $data['anggaran_max'] ?? null,
                $data['suasana'] ?? null
            ]);
        }

        return $this->json($response, ['message' => 'Preferensi saved'], 200);
    }

    private function json(Response $response, $data, $status = 200) {
        $response->getBody()->write(json_encode($data));
        return $response->withStatus($status)->withHeader('Content-Type', 'application/json');
    }
}
