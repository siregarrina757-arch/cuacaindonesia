<?php
require 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $provKey = trim($input['prov_key'] ?? '');
    $cityName = trim($input['city_name'] ?? '');
    $ip = $_SERVER['REMOTE_ADDR'] ?? '';
    if (!$provKey) jsonResponse(['success' => false, 'message' => 'prov_key wajib'], 400);
    $stmt = $conn->prepare("INSERT INTO search_history (prov_key, city_name, ip_address) VALUES (?, ?, ?)");
    $stmt->bind_param("sss", $provKey, $cityName, $ip);
    if ($stmt->execute()) jsonResponse(['success' => true, 'message' => 'Tersimpan']);
    jsonResponse(['success' => false, 'message' => 'Gagal'], 500);
}

requireLogin();

if ($method === 'GET') {
    $result = $conn->query("SELECT * FROM search_history ORDER BY searched_at DESC LIMIT 50");
    $data = [];
    while ($row = $result->fetch_assoc()) {
        $data[] = [
            'id' => (int)$row['id'],
            'prov_key' => $row['prov_key'],
            'city_name' => $row['city_name'],
            'searched_at' => $row['searched_at'],
            'ip_address' => $row['ip_address']
        ];
    }
    jsonResponse(['success' => true, 'data' => $data]);
}

if ($method === 'DELETE') {
    $conn->query("DELETE FROM search_history");
    jsonResponse(['success' => true, 'message' => 'Riwayat dihapus']);
}
?>