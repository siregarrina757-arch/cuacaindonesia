<?php
require 'config.php';

// Ambil data provinsi (format ini digunakan untuk dropdown & tabel admin)
$query = "SELECT id, prov_key as `key`, name, capital, adm4, type FROM provinces ORDER BY name ASC";
$result = $conn->query($query);

$data = [];
while ($row = $result->fetch_assoc()) {
    $data[] = $row;
}
echo json_encode(['success' => true, 'data' => $data]);
$conn->close();
?>