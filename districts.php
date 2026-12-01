<?php
require 'config.php';

$regency_id = isset($_GET['regency_id']) ? intval($_GET['regency_id']) : 0;
$data = [];

if ($regency_id > 0) {
    $query = "SELECT id, name FROM districts WHERE regency_id = ? ORDER BY name ASC";
    $stmt = $conn->prepare($query);
    if ($stmt) {
        $stmt->bind_param("i", $regency_id);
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