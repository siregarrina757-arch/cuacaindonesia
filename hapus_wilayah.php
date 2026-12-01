<?php
require 'config.php';
$data = json_decode(file_get_contents("php://input"), true);
$type = $data['type'] ?? '';
$id = $data['id'] ?? 0;

if ($type === 'provinsi') $stmt = $conn->prepare("DELETE FROM provinces WHERE id = ?");
elseif ($type === 'kabupaten') $stmt = $conn->prepare("DELETE FROM regencies WHERE id = ?");
elseif ($type === 'kecamatan') $stmt = $conn->prepare("DELETE FROM districts WHERE id = ?");
else jsonResponse(['success' => false, 'message' => 'Tipe tidak valid'], 400);

$stmt->bind_param("i", $id);
if ($stmt->execute()) echo json_encode(['success' => true, 'message' => 'Data dihapus']);
else echo json_encode(['success' => false, 'message' => 'Gagal menghapus']);
?>