<?php
require_once '../config.php';

header('Content-Type: application/json');

$con = getDBConnection();

switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        // Get menu items
        if (isset($_GET['category_id'])) {
            $category_id = (int)$_GET['category_id'];
            $stmt = mysqli_prepare($con, "SELECT * FROM menu WHERE type = ? AND status = 'active' ORDER BY name");
            mysqli_stmt_bind_param($stmt, "i", $category_id);
        } else {
            $stmt = mysqli_prepare($con, "SELECT m.*, c.name as category_name FROM menu m 
                                         JOIN category c ON m.type = c.cid 
                                         WHERE m.status = 'active' ORDER BY c.name, m.name");
        }
        
        mysqli_stmt_execute($stmt);
        $result = mysqli_stmt_get_result($stmt);
        
        $menu_items = [];
        while ($row = mysqli_fetch_assoc($result)) {
            $menu_items[] = $row;
        }
        
        echo json_encode(['success' => true, 'data' => $menu_items]);
        break;
        
    case 'POST':
        // Add new menu item (admin only)
        if (!isAdmin()) {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Unauthorized']);
            break;
        }
        
        $data = json_decode(file_get_contents('php://input'), true);
        
        $name = sanitizeInput($data['name']);
        $description = sanitizeInput($data['description']);
        $price = (float)$data['price'];
        $type = (int)$data['type'];
        $img = sanitizeInput($data['img'] ?? '');
        
        $stmt = mysqli_prepare($con, "INSERT INTO menu (name, description, price, type, img) VALUES (?, ?, ?, ?, ?)");
        mysqli_stmt_bind_param($stmt, "ssdis", $name, $description, $price, $type, $img);
        
        if (mysqli_stmt_execute($stmt)) {
            echo json_encode(['success' => true, 'message' => 'Menu item added successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error adding menu item']);
        }
        break;
        
    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Method not allowed']);
}
?> 