<?php
// all_regencies.php
require 'config.php';
$query = "SELECT r.id, r.name, r.type, p.name AS provinsi 
          FROM regencies r JOIN provinces p ON r.province_id = p.id 
          ORDER BY p.name, r.name";
$result = $conn->query($query);
$data = [];
while ($row = $result->fetch_assoc()) $data[] = $row;
echo json_encode($data);
?>