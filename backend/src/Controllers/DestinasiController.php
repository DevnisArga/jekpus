<?php
namespace App\Controllers;

use App\Config\Database;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class DestinasiController {
    public function list(Request $request, Response $response) {
        $params = $request->getQueryParams();
        $page = $params['page'] ?? 1;
        $limit = 10;
        $offset = ($page - 1) * $limit;

        $db = Database::connect();
        $stmt = $db->query("SELECT d.*, k.nama as kabupaten FROM destinasi d JOIN kabupaten_kota k ON d.kabupaten_kota_id = k.id LIMIT $limit OFFSET $offset");
        $destinasi = $stmt->fetchAll();

        $count = $db->query("SELECT COUNT(*) as total FROM destinasi")->fetch();

        return $this->json($response, [
            'data' => $destinasi,
            'total' => $count['total'],
            'page' => $page,
            'per_page' => $limit
        ]);
    }

    public function detail(Request $request, Response $response, array $args) {
        $id = $args['id'];
        $db = Database::connect();

        $stmt = $db->prepare("SELECT d.*, k.nama as kabupaten FROM destinasi d JOIN kabupaten_kota k ON d.kabupaten_kota_id = k.id WHERE d.id = ?");
        $stmt->execute([$id]);
        $destinasi = $stmt->fetch();

        if (!$destinasi) {
            return $this->json($response, ['error' => 'Destinasi not found'], 404);
        }

        $stmt = $db->prepare("SELECT k.* FROM kategori k JOIN destinasi_kategori dk ON k.id = dk.kategori_id WHERE dk.destinasi_id = ?");
        $stmt->execute([$id]);
        $destinasi['kategori'] = $stmt->fetchAll();

        $stmt = $db->prepare("SELECT a.* FROM aktivitas a JOIN destinasi_aktivitas da ON a.id = da.aktivitas_id WHERE da.destinasi_id = ?");
        $stmt->execute([$id]);
        $destinasi['aktivitas'] = $stmt->fetchAll();

        $stmt = $db->prepare("SELECT f.* FROM fasilitas f JOIN destinasi_fasilitas df ON f.id = df.fasilitas_id WHERE df.destinasi_id = ?");
        $stmt->execute([$id]);
        $destinasi['fasilitas'] = $stmt->fetchAll();

        $stmt = $db->prepare("SELECT url, judul FROM gambar_destinasi WHERE destinasi_id = ?");
        $stmt->execute([$id]);
        $destinasi['gambar'] = $stmt->fetchAll();

        $stmt = $db->prepare("SELECT id, pengguna_id, rating, isi_ulasan, created_at FROM ulasan WHERE destinasi_id = ?");
        $stmt->execute([$id]);
        $destinasi['ulasan'] = $stmt->fetchAll();

        return $this->json($response, $destinasi);
    }

    public function search(Request $request, Response $response) {
        $params = $request->getQueryParams();
        $q = $params['q'] ?? '';
        $db = Database::connect();

        $stmt = $db->prepare("SELECT d.*, k.nama as kabupaten FROM destinasi d JOIN kabupaten_kota k ON d.kabupaten_kota_id = k.id WHERE d.nama LIKE ? OR d.deskripsi LIKE ? LIMIT 20");
        $stmt->execute(["%$q%", "%$q%"]);
        $destinasi = $stmt->fetchAll();

        return $this->json($response, $destinasi);
    }

    public function filter(Request $request, Response $response) {
        $params = $request->getQueryParams();
        $db = Database::connect();

        $query = "SELECT DISTINCT d.*, k.nama as kabupaten FROM destinasi d JOIN kabupaten_kota k ON d.kabupaten_kota_id = k.id WHERE 1=1";
        $binds = [];

        if (!empty($params['kategori'])) {
            $kategori_ids = is_array($params['kategori']) ? $params['kategori'] : [$params['kategori']];
            $placeholders = implode(',', array_fill(0, count($kategori_ids), '?'));
            $query .= " AND d.id IN (SELECT destinasi_id FROM destinasi_kategori WHERE kategori_id IN ($placeholders))";
            $binds = array_merge($binds, $kategori_ids);
        }

        if (!empty($params['harga_min']) && !empty($params['harga_max'])) {
            $query .= " AND d.harga_min >= ? AND d.harga_max <= ?";
            $binds[] = $params['harga_min'];
            $binds[] = $params['harga_max'];
        }

        if (!empty($params['kabupaten_id'])) {
            $query .= " AND d.kabupaten_kota_id = ?";
            $binds[] = $params['kabupaten_id'];
        }

        $query .= " LIMIT 50";
        $stmt = $db->prepare($query);
        $stmt->execute($binds);
        $destinasi = $stmt->fetchAll();

        return $this->json($response, $destinasi);
    }

    private function json(Response $response, $data, $status = 200) {
        $response->getBody()->write(json_encode($data));
        return $response->withStatus($status)->withHeader('Content-Type', 'application/json');
    }
}
