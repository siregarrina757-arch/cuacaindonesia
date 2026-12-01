<?php
require 'config.php';

if (isset($_SESSION['admin_id'])) {
    jsonResponse([
        'success' => true,
        'logged_in' => true,
        'admin' => [
            'id' => $_SESSION['admin_id'],
            'username' => $_SESSION['admin_username']
        ]
    ]);
} else {
    jsonResponse(['success' => true, 'logged_in' => false]);
}
?>