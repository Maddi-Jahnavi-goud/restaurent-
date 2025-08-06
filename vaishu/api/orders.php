<?php
require_once '../config.php';

header('Content-Type: application/json');

$con = getDBConnection();

switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        // Get orders
        if (isAdmin()) {
            // Admin can see all orders
            $stmt = mysqli_prepare($con, "SELECT o.*, u.name as customer_name, u.phone as customer_phone 
                                         FROM orders o 
                                         LEFT JOIN users u ON o.user_id = u.id 
                                         ORDER BY o.order_date DESC");
        } else {
            // Regular users can only see their own orders
            if (!isLoggedIn()) {
                http_response_code(401);
                echo json_encode(['success' => false, 'message' => 'Login required']);
                break;
            }
            
            $user_id = $_SESSION['user_id'];
            $stmt = mysqli_prepare($con, "SELECT * FROM orders WHERE user_id = ? ORDER BY order_date DESC");
            mysqli_stmt_bind_param($stmt, "i", $user_id);
        }
        
        mysqli_stmt_execute($stmt);
        $result = mysqli_stmt_get_result($stmt);
        
        $orders = [];
        while ($row = mysqli_fetch_assoc($result)) {
            $orders[] = $row;
        }
        
        echo json_encode(['success' => true, 'data' => $orders]);
        break;
        
    case 'POST':
        // Create new order
        $data = json_decode(file_get_contents('php://input'), true);
        
        // Validate required fields
        if (!isset($data['items']) || empty($data['items'])) {
            echo json_encode(['success' => false, 'message' => 'No items in order']);
            break;
        }
        
        $user_id = $_SESSION['user_id'] ?? null;
        $order_type = sanitizeInput($data['order_type'] ?? 'dine_in');
        $total_amount = (float)$data['total_amount'];
        $delivery_address = sanitizeInput($data['delivery_address'] ?? '');
        $special_instructions = sanitizeInput($data['special_instructions'] ?? '');
        
        // Start transaction
        mysqli_begin_transaction($con);
        
        try {
            // Insert order
            $stmt = mysqli_prepare($con, "INSERT INTO orders (user_id, order_type, total_amount, delivery_address, special_instructions) 
                                         VALUES (?, ?, ?, ?, ?)");
            mysqli_stmt_bind_param($stmt, "isds", $user_id, $order_type, $total_amount, $delivery_address, $special_instructions);
            
            if (!mysqli_stmt_execute($stmt)) {
                throw new Exception('Error creating order');
            }
            
            $order_id = mysqli_insert_id($con);
            
            // Insert order items
            foreach ($data['items'] as $item) {
                $menu_id = (int)$item['menu_id'];
                $quantity = (int)$item['quantity'];
                $price = (float)$item['price'];
                $subtotal = $price * $quantity;
                
                $stmt = mysqli_prepare($con, "INSERT INTO order_items (order_id, menu_id, quantity, price, subtotal) 
                                             VALUES (?, ?, ?, ?, ?)");
                mysqli_stmt_bind_param($stmt, "iiidd", $order_id, $menu_id, $quantity, $price, $subtotal);
                
                if (!mysqli_stmt_execute($stmt)) {
                    throw new Exception('Error adding order items');
                }
            }
            
            mysqli_commit($con);
            echo json_encode(['success' => true, 'message' => 'Order created successfully', 'order_id' => $order_id]);
            
        } catch (Exception $e) {
            mysqli_rollback($con);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }
        break;
        
    case 'PUT':
        // Update order status (admin only)
        if (!isAdmin()) {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Unauthorized']);
            break;
        }
        
        $data = json_decode(file_get_contents('php://input'), true);
        $order_id = (int)$data['order_id'];
        $status = sanitizeInput($data['status']);
        
        $stmt = mysqli_prepare($con, "UPDATE orders SET status = ? WHERE id = ?");
        mysqli_stmt_bind_param($stmt, "si", $status, $order_id);
        
        if (mysqli_stmt_execute($stmt)) {
            echo json_encode(['success' => true, 'message' => 'Order status updated']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error updating order']);
        }
        break;
        
    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Method not allowed']);
}
?> 