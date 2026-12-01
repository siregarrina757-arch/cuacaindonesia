<?php
require 'config.php';

$input = json_decode(file_get_contents('php://input'), true);
$username = trim($input['username'] ?? '');
$password = trim($input['password'] ?? '');

if (!$username || !$password) {
    jsonResponse(['success' => false, 'message' => 'Isi username & password'], 400);
}

$stmt = $conn->prepare("SELECT id, username, password, nama_lengkap FROM admin WHERE username = ?");
$stmt->bind_param("s", $username);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    jsonResponse(['success' => false, 'message' => 'Username tidak ditemukan'], 401);
}

$admin = $result->fetch_assoc();

if (!password_verify($password, $admin['password'])) {
    jsonResponse(['success' => false, 'message' => 'Password salah'], 401);
}

$_SESSION['admin_id'] = $admin['id'];
$_SESSION['admin_username'] = $admin['username'];

jsonResponse([
    'success' => true,
    'message' => 'Login berhasil',
    'admin' => ['id' => $admin['id'], 'username' => $admin['username'], 'nama' => $admin['nama_lengkap']]
]);
?>