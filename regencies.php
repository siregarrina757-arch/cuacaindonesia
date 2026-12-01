<?php
require 'config.php';

$province_id = isset($_GET['province_id']) ? intval($_GET['province_id']) : 0;
$data = [];

if ($province_id > 0) {
    $query = "SELECT id, name, type FROM regencies WHERE province_id = ? ORDER BY name ASC";
    $stmt = $conn->prepare($query);
    if ($stmt) {
        $stmt->bind_param("i", $province_id);
        $stmt->execute();
        $result = $stmt->get_result();
        while ($row = $result->fetch_assoc()) {
            $data[] = $row;
        }
    }
}
echo json_encode($data);
$conn->close();
?>