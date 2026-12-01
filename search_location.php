<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);
header('Content-Type: application/json');

require 'config.php';

$keyword = isset($_GET['q']) ? $_GET['q'] : '';
if (empty($keyword)) {
    echo json_encode([]);
    exit;
}

$searchTerm = "%" . $keyword . "%";
$data = [];

// Cari Kabupaten
$stmt1 = $conn->prepare("SELECT name, adm4, 'kabupaten' as tipe FROM regencies WHERE name LIKE ? LIMIT 5");
if ($stmt1) {
    $stmt1->bind_param("s", $searchTerm);
    $stmt1->execute();
    $res1 = $stmt1->get_result();
    while ($row = $res1->fetch_assoc()) $data[] = $row;
}

// Cari Kecamatan
$stmt2 = $conn->prepare("SELECT name, adm4, 'kecamatan' as tipe FROM districts WHERE name LIKE ? LIMIT 5");
if ($stmt2) {
    $stmt2->bind_param("s", $searchTerm);
    $stmt2->execute();
    $res2 = $stmt2->get_result();
    while ($row = $res2->fetch_assoc()) $data[] = $row;
}

// Cari Provinsi
$stmt3 = $conn->prepare("SELECT name, adm4, 'provinsi' as tipe FROM provinces WHERE name LIKE ? OR capital LIKE ? LIMIT 5");
if ($stmt3) {
    $stmt3->bind_param("ss", $searchTerm, $searchTerm);
    $stmt3->execute();
    $res3 = $stmt3->get_result();
    while ($row = $res3->fetch_assoc()) $data[] = $row;
}

echo json_encode($data);
$conn->close();
?>