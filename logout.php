<?php
require 'config.php';
session_destroy();
jsonResponse(['success' => true, 'message' => 'Logout berhasil']);
?>