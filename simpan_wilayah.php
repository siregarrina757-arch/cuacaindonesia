<?php
require 'config.php'; 
$data = json_decode(file_get_contents("php://input"), true);

if (!$data) jsonResponse(['success' => false, 'message' => 'Data tidak valid'], 400);

$type = $data['type'] ?? '';
$name = $data['name'] ?? '';
$capital = $data['capital'] ?? '-';
$adm4 = $data['adm4'] ?? '-';

if (empty($type) || empty($name)) jsonResponse(['success' => false, 'message' => 'Nama dan Tipe wajib diisi'], 400);

if ($type === 'provinsi') {
    $prov_key = strtolower(str_replace(' ', '-', $name)) . '-' . time();
    $stmt = $conn->prepare("INSERT INTO provinces (prov_key, name, capital, adm4, type) VALUES (?, ?, ?, ?, 'provinsi')");
    $stmt->bind_param("ssss", $prov_key, $name, $capital, $adm4);
} 
elseif ($type === 'kabupaten') {
    $province_id = $data['province_id'] ?? 0;
    $stmt = $conn->prepare("INSERT INTO regencies (province_id, name, capital, adm4, type) VALUES (?, ?, ?, ?, 'Kabupaten')");
    $stmt->bind_param("isss", $province_id, $name, $capital, $adm4);
} 
elseif ($type === 'kecamatan') {
    $regency_id = $data['regency_id'] ?? 0;
    $stmt = $conn->prepare("INSERT INTO districts (regency_id, name, adm4) VALUES (?, ?, ?)");
    $stmt->bind_param("iss", $regency_id, $name, $adm4);
} 
else {
    jsonResponse(['success' => false, 'message' => 'Tipe tidak dikenali'], 400);
}

if ($stmt->execute()) jsonResponse(['success' => true, 'message' => 'Data berhasil disimpan!']);
else jsonResponse(['success' => false, 'message' => 'Database Error: ' . $stmt->error], 500);
?>