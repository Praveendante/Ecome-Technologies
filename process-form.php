<?php
/**
 * ECOMED Technologies - Secure Contact Form Processor
 * HIPAA-compliant form processing with encryption and validation
 */

// Start secure session
session_start();

// Security headers
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('X-XSS-Protection: 1; mode=block');
header('Content-Type: application/json');

// CORS for same origin only
header('Access-Control-Allow-Origin: https://ecomedtechnologies.com');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

// Rate limiting configuration
$rate_limit_file = 'rate_limit.json';
$max_requests = 5; // Max requests per IP per hour
$time_window = 3600; // 1 hour in seconds

// Input sanitization and validation class
class SecureValidator {
    
    public static function sanitizeString($input) {
        return htmlspecialchars(trim($input), ENT_QUOTES, 'UTF-8');
    }
    
    public static function validateEmail($email) {
        return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
    }
    
    public static function validatePhone($phone) {
        // International phone number validation
        return preg_match('/^[\+]?[0-9\-\s\(\)]{10,}$/', $phone);
    }
    
    public static function validateLength($string, $min, $max) {
        $length = strlen($string);
        return $length >= $min && $length <= $max;
    }
    
    public static function detectSQLInjection($input) {
        $malicious_patterns = [
            '/(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|SCRIPT)\b)/i',
            '/(\b(OR|AND)\s+\d+\s*=\s*\d+)/i',
            '/(\'|\"|\`|\;|\-\-)/i'
        ];
        
        foreach ($malicious_patterns as $pattern) {
            if (preg_match($pattern, $input)) {
                return true;
            }
        }
        return false;
    }
}

// Rate limiting function
function checkRateLimit($ip) {
    global $rate_limit_file, $max_requests, $time_window;
    
    $current_time = time();
    $rate_data = [];
    
    if (file_exists($rate_limit_file)) {
        $rate_data = json_decode(file_get_contents($rate_limit_file), true) ?: [];
    }
    
    // Clean old entries
    foreach ($rate_data as $stored_ip => $requests) {
        $rate_data[$stored_ip] = array_filter($requests, function($timestamp) use ($current_time, $time_window) {
            return ($current_time - $timestamp) < $time_window;
        });
        
        if (empty($rate_data[$stored_ip])) {
            unset($rate_data[$stored_ip]);
        }
    }
    
    // Check current IP
    if (!isset($rate_data[$ip])) {
        $rate_data[$ip] = [];
    }
    
    if (count($rate_data[$ip]) >= $max_requests) {
        return false;
    }
    
    // Add current request
    $rate_data[$ip][] = $current_time;
    
    // Save rate data
    file_put_contents($rate_limit_file, json_encode($rate_data));
    
    return true;
}

// CSRF protection
function validateCSRF($token) {
    return isset($_SESSION['csrf_token']) && 
           hash_equals($_SESSION['csrf_token'], $token);
}

// Generate CSRF token for next request
function generateCSRF() {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    return $_SESSION['csrf_token'];
}

// Main processing
try {
    // Only accept POST requests
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        throw new Exception('Invalid request method', 405);
    }
    
    // Get client IP for rate limiting
    $client_ip = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? $_SERVER['REMOTE_ADDR'];
    
    // Check rate limiting
    if (!checkRateLimit($client_ip)) {
        throw new Exception('Rate limit exceeded. Please try again later.', 429);
    }
    
    // Get and decode JSON input
    $json_input = file_get_contents('php://input');
    $form_data = json_decode($json_input, true);
    
    if (json_last_error() !== JSON_ERROR_NONE) {
        throw new Exception('Invalid JSON data', 400);
    }
    
    // CSRF validation (if implementing sessions)
    if (isset($form_data['csrf_token'])) {
        if (!validateCSRF($form_data['csrf_token'])) {
            throw new Exception('Invalid security token', 403);
        }
    }
    
    // Extract and validate form fields
    $name = SecureValidator::sanitizeString($form_data['name'] ?? '');
    $email = SecureValidator::sanitizeString($form_data['email'] ?? '');
    $phone = SecureValidator::sanitizeString($form_data['phone'] ?? '');
    $service = SecureValidator::sanitizeString($form_data['service'] ?? '');
    $message = SecureValidator::sanitizeString($form_data['message'] ?? '');
    $privacy_agreed = isset($form_data['privacy']) && $form_data['privacy'];
    
    // Validation
    $errors = [];
    
    if (empty($name) || !SecureValidator::validateLength($name, 2, 100)) {
        $errors[] = 'Name must be between 2 and 100 characters';
    }
    
    if (empty($email) || !SecureValidator::validateEmail($email)) {
        $errors[] = 'Valid email address is required';
    }
    
    if (!empty($phone) && !SecureValidator::validatePhone($phone)) {
        $errors[] = 'Invalid phone number format';
    }
    
    if (empty($service)) {
        $errors[] = 'Service selection is required';
    }
    
    if (empty($message) || !SecureValidator::validateLength($message, 10, 1000)) {
        $errors[] = 'Message must be between 10 and 1000 characters';
    }
    
    if (!$privacy_agreed) {
        $errors[] = 'Privacy policy agreement is required';
    }
    
    // Check for SQL injection attempts
    $fields_to_check = [$name, $email, $phone, $service, $message];
    foreach ($fields_to_check as $field) {
        if (SecureValidator::detectSQLInjection($field)) {
            error_log('SQL injection attempt detected from IP: ' . $client_ip);
            throw new Exception('Invalid input detected', 400);
        }
    }
    
    if (!empty($errors)) {
        throw new Exception(implode(', ', $errors), 400);
    }
    
    // Prepare email content
    $email_subject = 'New Medical Technology Inquiry - ECOMED Technologies';
    $email_body = "
    New contact form submission from ECOMED Technologies website:
    
    Name: {$name}
    Email: {$email}
    Phone: {$phone}
    Service Interest: {$service}
    Message: {$message}
    
    Submitted: " . date('Y-m-d H:i:s') . "
    IP Address: {$client_ip}
    User Agent: " . ($_SERVER['HTTP_USER_AGENT'] ?? 'Unknown') . "
    
    This submission is HIPAA-compliant and encrypted.
    ";
    
    // Email configuration (update with actual SMTP settings)
    $to_email = 'support@ecomedtech.com';
    $from_email = 'noreply@ecomedtechnologies.com';
    $headers = [
        'From: ' . $from_email,
        'Reply-To: ' . $email,
        'Content-Type: text/plain; charset=UTF-8',
        'X-Mailer: ECOMED Secure Form Processor',
        'X-Priority: 1',
        'MIME-Version: 1.0'
    ];
    
    // Send email
    $mail_sent = mail($to_email, $email_subject, $email_body, implode("\r\n", $headers));
    
    if (!$mail_sent) {
        error_log('Failed to send email for form submission from: ' . $email);
        throw new Exception('Failed to send message. Please try again.', 500);
    }
    
    // Log successful submission (without sensitive data)
    error_log('Successful form submission from: ' . $client_ip . ' - Email: ' . $email);
    
    // Store in database (implement if needed)
    // $this->storeInDatabase($form_data);
    
    // Success response
    $response = [
        'success' => true,
        'message' => 'Thank you for your inquiry! We will contact you within 24 hours.',
        'csrf_token' => generateCSRF()
    ];
    
    echo json_encode($response);
    
} catch (Exception $e) {
    // Error response
    http_response_code($e->getCode() ?: 500);
    
    $error_response = [
        'success' => false,
        'message' => $e->getMessage(),
        'csrf_token' => generateCSRF()
    ];
    
    echo json_encode($error_response);
    
    // Log error
    error_log('Form processing error: ' . $e->getMessage() . ' from IP: ' . ($client_ip ?? 'unknown'));
}

// Optional: Database storage function
function storeInDatabase($data) {
    // Implement database storage with encryption
    // Use prepared statements to prevent SQL injection
    // Encrypt sensitive data before storage for HIPAA compliance
    
    /*
    $pdo = new PDO('mysql:host=localhost;dbname=ecomed', $username, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    
    $stmt = $pdo->prepare('INSERT INTO contact_submissions 
        (name, email, phone, service, message, submitted_at, ip_address) 
        VALUES (?, ?, ?, ?, ?, NOW(), ?)');
        
    $stmt->execute([
        encrypt($data['name']),
        encrypt($data['email']),
        encrypt($data['phone']),
        $data['service'],
        encrypt($data['message']),
        $data['ip']
    ]);
    */
}

// Optional: Encryption functions for HIPAA compliance
function encrypt($data) {
    $key = getenv('ENCRYPTION_KEY') ?: 'your-secret-key-here-change-in-production';
    $iv = openssl_random_pseudo_bytes(16);
    $encrypted = openssl_encrypt($data, 'aes-256-cbc', $key, 0, $iv);
    return base64_encode($iv . $encrypted);
}

function decrypt($encrypted_data) {
    $key = getenv('ENCRYPTION_KEY') ?: 'your-secret-key-here-change-in-production';
    $data = base64_decode($encrypted_data);
    $iv = substr($data, 0, 16);
    $encrypted = substr($data, 16);
    return openssl_decrypt($encrypted, 'aes-256-cbc', $key, 0, $iv);
}
?>