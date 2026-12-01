<?php
require 'config.php';

$username = 'admin';
$password = 'admin123';
$nama = 'Administrator';
$hash = password_hash($password, PASSWORD_BCRYPT);

$conn->query("DELETE FROM admin WHERE username = '$username'");

$stmt = $conn->prepare("INSERT INTO admin (username, password, nama_lengkap) VALUES (?, ?, ?)");
$stmt->bind_param("sss", $username, $hash, $nama);

if ($stmt->execute()) {
    echo "✅ Admin berhasil dibuat!<br><br>";
    echo "Username: <b>$username</b><br>";
    echo "Password: <b>$password</b><br><br>";
    echo "⚠️ HAPUS file ini setelah digunakan!";
} else {
    echo "❌ Gagal: " . $stmt->error;
}
?>