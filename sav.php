<?php
// ⚠️ Configura tus datos del bot
$bot_token = "9176569068:AAHK6LKCAq1avoZqq3ELiKAwazlOcd6wWbE";   
$chat_id = "-5427835845";       

// Aceptar solo solicitudes POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405); // Method Not Allowed
    echo "Método no permitido.";
    exit;
}

// Leer el cuerpo plano del POST (text/plain)
$mensaje = file_get_contents('php://input');

// Validar mensaje
if (empty($mensaje)) {
    http_response_code(400); // Bad Request
    echo "Mensaje vacío.";
    exit;
}

// Construir la URL de la API de Telegram
$url = "https://api.telegram.org/bot$bot_token/sendMessage";

// Preparar datos para enviar
$data = [
    'chat_id' => $chat_id,
    'text' => $mensaje
];

// Usar cURL para enviar el mensaje
$ch = curl_init($url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Content-Type: application/json'
]);

$response = curl_exec($ch);
$http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

// Verificar la respuesta
if ($http_code === 200) {
    echo "Mensaje enviado correctamente.";
} else {
    http_response_code(500); // Internal Server Error
    echo "Error al enviar mensaje.";
}
?>