<?php
// channels.php - API for managing Telegram channels

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Database configuration
$host = 'localhost';
$dbname = '';
$username = ''; // Change this
$password = '';     // Change this

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Database connection failed: ' . $e->getMessage()
    ]);
    exit();
}

// Get JSON input
$input = json_decode(file_get_contents('php://input'), true);
$action = $input['action'] ?? '';

// Response helper
function sendResponse($success, $message = '', $data = []) {
    echo json_encode(array_merge([
        'success' => $success,
        'message' => $message
    ], $data));
    exit();
}

// ==================== ACTIONS ====================

// FETCH - Get all channels
if ($action === 'fetch') {
    try {
        $stmt = $pdo->query("SELECT username FROM channels ORDER BY created_at DESC");
        $channels = $stmt->fetchAll(PDO::FETCH_COLUMN);
        
        sendResponse(true, 'Channels fetched successfully', [
            'channels' => $channels,
            'count' => count($channels)
        ]);
    } catch (PDOException $e) {
        sendResponse(false, 'Failed to fetch channels: ' . $e->getMessage());
    }
}

// ADD - Add new channel
elseif ($action === 'add') {
    $username = trim($input['username'] ?? '');
    
    // Validation
    if (empty($username)) {
        sendResponse(false, 'Username is required');
    }
    
    // Ensure it starts with @
    if (!str_starts_with($username, '@')) {
        $username = '@' . $username;
    }
    
    // Validate format (alphanumeric + underscore only after @)
    if (!preg_match('/^@[a-zA-Z0-9_]{5,}$/', $username)) {
        sendResponse(false, 'Invalid username format. Use @username (at least 5 characters)');
    }
    
    try {
        // Check if already exists
        $stmt = $pdo->prepare("SELECT COUNT(*) FROM channels WHERE username = ?");
        $stmt->execute([$username]);
        
        if ($stmt->fetchColumn() > 0) {
            sendResponse(false, 'Channel already exists');
        }
        
        // Insert new channel
        $stmt = $pdo->prepare("INSERT INTO channels (username) VALUES (?)");
        $stmt->execute([$username]);
        
        sendResponse(true, 'Channel added successfully', [
            'username' => $username
        ]);
    } catch (PDOException $e) {
        sendResponse(false, 'Failed to add channel: ' . $e->getMessage());
    }
}

// DELETE - Remove channel
elseif ($action === 'delete') {
    $username = trim($input['username'] ?? '');
    
    if (empty($username)) {
        sendResponse(false, 'Username is required');
    }
    
    try {
        $stmt = $pdo->prepare("DELETE FROM channels WHERE username = ?");
        $stmt->execute([$username]);
        
        if ($stmt->rowCount() > 0) {
            sendResponse(true, 'Channel deleted successfully');
        } else {
            sendResponse(false, 'Channel not found');
        }
    } catch (PDOException $e) {
        sendResponse(false, 'Failed to delete channel: ' . $e->getMessage());
    }
}

// Invalid action
else {
    sendResponse(false, 'Invalid action. Use: fetch, add, or delete');
}
?>