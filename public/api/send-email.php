<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=UTF-8');
header('X-Content-Type-Options: nosniff');

// Allow CORS preflight if needed (e.g., www vs apex domain)
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowedOrigins = [
    'https://madcons.com',
    'https://www.madcons.com',
    'http://madcons.com',
    'http://www.madcons.com',
    'http://localhost:5173',
    'http://localhost:4173',
];
if ($origin !== '' && in_array($origin, $allowedOrigins, true)) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
}
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept');

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($method !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed.']);
    exit;
}

$localConfig = is_file(__DIR__ . '/config.local.php') ? require __DIR__ . '/config.local.php' : [];
if (!is_array($localConfig)) {
    $localConfig = [];
}

$resendApiKey = (string) (
    getenv('RESEND_API_KEY')
    ?: ($_SERVER['RESEND_API_KEY'] ?? $_ENV['RESEND_API_KEY'] ?? ($localConfig['RESEND_API_KEY'] ?? ''))
);
$recipientEmail = (string) (
    getenv('CONTACT_RECIPIENT_EMAIL')
    ?: ($_SERVER['CONTACT_RECIPIENT_EMAIL'] ?? $_ENV['CONTACT_RECIPIENT_EMAIL'] ?? ($localConfig['CONTACT_RECIPIENT_EMAIL'] ?? 'connect@madcons.com'))
);
$primaryFromEmail = (string) (
    getenv('RESEND_FROM_EMAIL')
    ?: ($_SERVER['RESEND_FROM_EMAIL'] ?? $_ENV['RESEND_FROM_EMAIL'] ?? ($localConfig['RESEND_FROM_EMAIL'] ?? 'Madaarij Website <noreply@madcons.com>'))
);
$fallbackFromEmail = 'Madaarij Website <onboarding@resend.dev>';

if ($resendApiKey === '') {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Email service is not configured on the server.']);
    exit;
}

$rawInput = file_get_contents('php://input');
$data = json_decode($rawInput ?: '', true);
if (!is_array($data)) {
    $data = $_POST;
}

// Honeypot check for automated spam bots
if (!empty($data['website'])) {
    http_response_code(200);
    echo json_encode(['success' => true, 'message' => 'Message sent successfully.']);
    exit;
}

$name = trim((string) ($data['name'] ?? ''));
$email = trim((string) ($data['email'] ?? ''));
$phone = trim((string) ($data['phone'] ?? ''));
$message = trim((string) ($data['message'] ?? ''));

// Prevent header injection in single-line fields
$name = str_replace(["\r", "\n"], ' ', $name);
$email = str_replace(["\r", "\n"], '', $email);
$phone = str_replace(["\r", "\n"], ' ', $phone);

if ($name === '' || mb_strlen($name) > 150) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Please enter a valid full name.']);
    exit;
}

if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 254) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Please enter a valid email address.']);
    exit;
}

if (mb_strlen($phone) > 50) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Phone number is too long.']);
    exit;
}

if ($message === '' || mb_strlen($message) > 5000) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Please enter your message (up to 5000 characters).']);
    exit;
}

$esc = static function (string $value): string {
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
};

$displayPhone = $phone !== '' ? $phone : 'Not provided';
$submittedAt = gmdate('Y-m-d H:i:s') . ' UTC';

$htmlBody = '<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"></head>
<body style="margin:0;padding:24px;background-color:#FAF5EE;font-family:Arial,Helvetica,sans-serif;color:#0B132B;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #E5D3B3;border-radius:12px;overflow:hidden;">
    <tr>
      <td style="background:#1C1E3D;padding:24px 28px;border-bottom:4px solid #C88D2B;">
        <p style="margin:0;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#C88D2B;font-weight:bold;">MADAARIJ CONSULTING &amp; ADVISORY</p>
        <h1 style="margin:8px 0 0;font-size:20px;color:#ffffff;">New Website Contact Inquiry</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:28px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="8" style="border-collapse:collapse;font-size:14px;">
          <tr>
            <td style="width:130px;font-weight:bold;color:#6B7280;border-bottom:1px solid #F3F4F6;">Full Name</td>
            <td style="color:#0B132B;font-weight:bold;border-bottom:1px solid #F3F4F6;">' . $esc($name) . '</td>
          </tr>
          <tr>
            <td style="font-weight:bold;color:#6B7280;border-bottom:1px solid #F3F4F6;">Email</td>
            <td style="border-bottom:1px solid #F3F4F6;"><a href="mailto:' . $esc($email) . '" style="color:#C88D2B;text-decoration:none;font-weight:bold;">' . $esc($email) . '</a></td>
          </tr>
          <tr>
            <td style="font-weight:bold;color:#6B7280;border-bottom:1px solid #F3F4F6;">Phone</td>
            <td style="color:#0B132B;border-bottom:1px solid #F3F4F6;">' . $esc($displayPhone) . '</td>
          </tr>
          <tr>
            <td style="font-weight:bold;color:#6B7280;border-bottom:1px solid #F3F4F6;">Submitted</td>
            <td style="color:#4B5563;border-bottom:1px solid #F3F4F6;">' . $esc($submittedAt) . '</td>
          </tr>
        </table>
        <div style="margin-top:20px;padding:16px;background:#FAF8F5;border-left:4px solid #C88D2B;border-radius:6px;">
          <p style="margin:0 0 8px;font-size:12px;font-weight:bold;text-transform:uppercase;letter-spacing:1px;color:#6B7280;">Message</p>
          <p style="margin:0;font-size:14px;line-height:1.6;color:#0B132B;">' . nl2br($esc($message)) . '</p>
        </div>
      </td>
    </tr>
  </table>
</body>
</html>';

$textBody = "New Website Contact Inquiry - Madaarij Consulting & Advisory\n"
    . "------------------------------------------------------------\n"
    . "Full Name: {$name}\n"
    . "Email:     {$email}\n"
    . "Phone:     {$displayPhone}\n"
    . "Submitted: {$submittedAt}\n\n"
    . "Message:\n{$message}\n";

/**
 * Send email payload to Resend REST API.
 *
 * @return array{status:int, body:array<string,mixed>, raw:string, error:string}
 */
function sendViaResend(string $apiKey, array $payload): array
{
    $jsonPayload = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    $url = 'https://api.resend.com/emails';

    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 15,
            CURLOPT_CONNECTTIMEOUT => 10,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_HTTPHEADER => [
                'Authorization: Bearer ' . $apiKey,
                'Content-Type: application/json',
                'Accept: application/json',
            ],
            CURLOPT_POSTFIELDS => $jsonPayload,
        ]);

        $rawResponse = curl_exec($ch);
        $curlError = curl_error($ch);
        $httpStatus = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($rawResponse === false) {
            return [
                'status' => 0,
                'body' => [],
                'raw' => '',
                'error' => $curlError !== '' ? $curlError : 'cURL request failed.',
            ];
        }

        $decoded = json_decode((string) $rawResponse, true);
        return [
            'status' => $httpStatus,
            'body' => is_array($decoded) ? $decoded : [],
            'raw' => (string) $rawResponse,
            'error' => '',
        ];
    }

    $context = stream_context_create([
        'http' => [
            'method' => 'POST',
            'header' => "Authorization: Bearer {$apiKey}\r\nContent-Type: application/json\r\nAccept: application/json\r\n",
            'content' => $jsonPayload,
            'timeout' => 15,
            'ignore_errors' => true,
        ],
    ]);

    $rawResponse = @file_get_contents($url, false, $context);
    $httpStatus = 0;
    if (isset($http_response_header[0]) && preg_match('/HTTP\/\S+\s+(\d{3})/', $http_response_header[0], $matches)) {
        $httpStatus = (int) $matches[1];
    }

    if ($rawResponse === false) {
        return [
            'status' => $httpStatus,
            'body' => [],
            'raw' => '',
            'error' => 'Failed to reach Resend API.',
        ];
    }

    $decoded = json_decode($rawResponse, true);
    return [
        'status' => $httpStatus,
        'body' => is_array($decoded) ? $decoded : [],
        'raw' => $rawResponse,
        'error' => '',
    ];
}

$payload = [
    'from' => $primaryFromEmail,
    'to' => [$recipientEmail],
    'reply_to' => $email,
    'subject' => 'New Inquiry from ' . $name . ' - Madaarij Website',
    'html' => $htmlBody,
    'text' => $textBody,
];

$result = sendViaResend($resendApiKey, $payload);

// If custom domain is not yet verified in Resend, fall back to Resend's onboarding sender
if (
    ($result['status'] === 403 || $result['status'] === 422)
    && $primaryFromEmail !== $fallbackFromEmail
    && stripos((string) ($result['body']['message'] ?? $result['raw']), 'not verified') !== false
) {
    $payload['from'] = $fallbackFromEmail;
    $result = sendViaResend($resendApiKey, $payload);
}

if ($result['status'] >= 200 && $result['status'] < 300) {
    http_response_code(200);
    echo json_encode([
        'success' => true,
        'id' => $result['body']['id'] ?? null,
        'message' => 'Message sent successfully.',
    ]);
    exit;
}

$errorMessage = $result['body']['message']
    ?? ($result['error'] !== '' ? $result['error'] : 'Unable to send message at this time.');

http_response_code($result['status'] >= 400 && $result['status'] < 600 ? $result['status'] : 502);
echo json_encode([
    'success' => false,
    'error' => $errorMessage,
]);
