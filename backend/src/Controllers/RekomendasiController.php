<?php
namespace App\Controllers;

use App\Config\Database;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class RekomendasiController {
    public function generate(Request $request, Response $response) {
        $user = $request->getAttribute('user');
        $db = Database::connect();

        // Get user preferences
        $stmt = $db->prepare("SELECT * FROM preferensi_pengguna WHERE pengguna_id = ?");
        $stmt->execute([$user->id]);
        $pref = $stmt->fetch();

        if (!$pref) {
            return $this->json($response, ['error' => 'Preferensi not set'], 400);
        }

        // Get all destinasi from Lampung
        $stmt = $db->query("SELECT d.* FROM destinasi d");
        $destinasi_list = $stmt->fetchAll();

        $scores = [];
        foreach ($destinasi_list as $d) {
            $score = $this->scoreDestinasi($d, $pref, $db);
            $scores[] = [
                'destinasi' => $d,
                'score' => $score['total'],
                'breakdown' => $score['breakdown'],
                'alasan' => $this->generateAlasan($score['breakdown'])
            ];
        }

        // Sort by score descending
        usort($scores, fn($a, $b) => $b['score'] <=> $a['score']);

        // Top 5 recommendations
        $rekomendasi = array_slice($scores, 0, 5);

        // Save to history
        $stmt = $db->prepare("INSERT INTO riwayat_rekomendasi (pengguna_id, preferensi_snapshot, hasil_ranking) VALUES (?, ?, ?)");
        $stmt->execute([
            $user->id,
            json_encode($pref),
            json_encode($rekomendasi)
        ]);

        return $this->json($response, $rekomendasi);
    }

    private function scoreDestinasi($destinasi, $pref, $db) {
        $scores = [
            'kategori' => 0,
            'aktivitas' => 0,
            'fasilitas' => 0,
            'wilayah' => 0,
            'harga' => 0
        ];

        $kategori_ids = json_decode($pref['kategori_ids'], true) ?? [];
        if (!empty($kategori_ids)) {
            $placeholders = implode(',', array_fill(0, count($kategori_ids), '?'));
            $stmt = $db->prepare("SELECT COUNT(*) as cnt FROM destinasi_kategori WHERE destinasi_id = ? AND kategori_id IN ($placeholders)");
            $stmt->execute(array_merge([$destinasi['id']], $kategori_ids));
            $match = $stmt->fetch();
            $scores['kategori'] = ($match['cnt'] / count($kategori_ids)) * 100;
        }

        $aktivitas_ids = json_decode($pref['aktivitas_ids'], true) ?? [];
        if (!empty($aktivitas_ids)) {
            $placeholders = implode(',', array_fill(0, count($aktivitas_ids), '?'));
            $stmt = $db->prepare("SELECT COUNT(*) as cnt FROM destinasi_aktivitas WHERE destinasi_id = ? AND aktivitas_id IN ($placeholders)");
            $stmt->execute(array_merge([$destinasi['id']], $aktivitas_ids));
            $match = $stmt->fetch();
            $scores['aktivitas'] = ($match['cnt'] / count($aktivitas_ids)) * 100;
        }

        $fasilitas_ids = json_decode($pref['fasilitas_ids'], true) ?? [];
        if (!empty($fasilitas_ids)) {
            $placeholders = implode(',', array_fill(0, count($fasilitas_ids), '?'));
            $stmt = $db->prepare("SELECT COUNT(*) as cnt FROM destinasi_fasilitas WHERE destinasi_id = ? AND fasilitas_id IN ($placeholders)");
            $stmt->execute(array_merge([$destinasi['id']], $fasilitas_ids));
            $match = $stmt->fetch();
            $scores['fasilitas'] = ($match['cnt'] / count($fasilitas_ids)) * 100;
        }

        if (in_array($destinasi['kabupaten_kota_id'], json_decode($pref['kabupaten_kota_ids'], true) ?? [])) {
            $scores['wilayah'] = 100;
        }

        if ($pref['anggaran_min'] && $pref['anggaran_max']) {
            $harga_tengah = ($destinasi['harga_min'] + $destinasi['harga_max']) / 2;
            if ($harga_tengah >= $pref['anggaran_min'] && $harga_tengah <= $pref['anggaran_max']) {
                $scores['harga'] = 100;
            } else {
                $scores['harga'] = max(0, 100 - abs($harga_tengah - $pref['anggaran_min']) / 1000);
            }
        }

        $total = ($scores['kategori'] * 0.30) +
                 ($scores['aktivitas'] * 0.25) +
                 ($scores['fasilitas'] * 0.15) +
                 ($scores['wilayah'] * 0.15) +
                 ($scores['harga'] * 0.15);

        return ['total' => round($total, 2), 'breakdown' => $scores];
    }

    private function generateAlasan($breakdown) {
        $alasan = [];
        if ($breakdown['kategori'] > 70) $alasan[] = "Kategori cocok dengan preferensi";
        if ($breakdown['aktivitas'] > 70) $alasan[] = "Menawarkan aktivitas yang Anda sukai";
        if ($breakdown['fasilitas'] > 70) $alasan[] = "Memiliki fasilitas yang lengkap";
        if ($breakdown['wilayah'] > 70) $alasan[] = "Berada di wilayah pilihan Anda";
        if ($breakdown['harga'] > 70) $alasan[] = "Harga sesuai dengan anggaran Anda";
        return implode(", ", $alasan ?: ["Destinasi yang menarik"]);
    }

    public function history(Request $request, Response $response) {
        $user = $request->getAttribute('user');
        $db = Database::connect();

        $stmt = $db->prepare("SELECT * FROM riwayat_rekomendasi WHERE pengguna_id = ? ORDER BY created_at DESC LIMIT 10");
        $stmt->execute([$user->id]);
        $history = $stmt->fetchAll();

        return $this->json($response, $history);
    }

    private function json(Response $response, $data, $status = 200) {
        $response->getBody()->write(json_encode($data));
        return $response->withStatus($status)->withHeader('Content-Type', 'application/json');
    }
}
