<?php
// all_districts.php
require 'config.php';
$query = "SELECT d.id, d.name, r.name AS kabupaten 
          FROM districts d JOIN regencies r ON d.regency_id = r.id 
          ORDER BY r.name, d.name";
$result = $conn->query($query);
$data = [];
while ($row = $result->fetch_assoc()) $data[] = $row;
echo json_encode($data);
?>