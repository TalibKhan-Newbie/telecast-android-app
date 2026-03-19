# 📡 Telecast — Telegram Multi-Channel Broadcaster

> A **React Native (CLI)** Android app to broadcast & telecast messages to **multiple Telegram channels simultaneously** using Telegram Bot API + PHP & MySQL backend.

<p align="center">
  <img src="https://img.shields.io/badge/React_Native-CLI-blue?logo=react" />
  <img src="https://img.shields.io/badge/Platform-Android_Only-green?logo=android" />
  <img src="https://img.shields.io/badge/No_Expo-✔️-red" />
  <img src="https://img.shields.io/badge/No_iOS-✔️-lightgrey" />
  <img src="https://img.shields.io/badge/PHP-Backend-purple?logo=php" />
  <img src="https://img.shields.io/badge/MySQL-Database-blue?logo=mysql" />
  <img src="https://img.shields.io/badge/Telegram-Bot_API-2CA5E0?logo=telegram" />
</p>

---

## 🚀 Tech Stack

| Layer | Technology |
|---|---|
| Mobile App | React Native CLI (No Expo) |
| Platform | Android Only |
| Backend | PHP REST API |
| Database | MySQL |
| Broadcast | Telegram Bot API |

---

## 📂 Project Structure

```
Telecast/
│
├── /screens/                  # All app UI screens
│   ├── HomeScreen.js          # Dashboard / main screen
│   ├── ComposeScreen.js       # Write & send broadcast message
│   ├── ChannelListScreen.js   # Manage Telegram channels
│   ├── HistoryScreen.js       # Sent message history
│   └── SettingsScreen.js
│
├── /assets/                   # Images & static files
│
├── /android/                  # Native Android project (Gradle)
│   └── app/
│       └── build.gradle
│
├── /api/
│   └── channel.php            # Main PHP API (DB + Telegram broadcast)
│
├── /database/
│   └── telecast.sql           # MySQL database structure
│
├── App.tsx                    # Root component
└── package.json
```

---

## ⚙️ Backend Setup (PHP + MySQL)

### Step 1 — Import Database

1. Open [http://localhost/phpmyadmin](http://localhost/phpmyadmin)
2. Click **New** → Create database named `telecast_db`
3. Click on `telecast_db` → Go to **Import** tab
4. Select `/database/telecast.sql` → Click **Go** ✅

---

### Step 2 — Configure `channel.php`

```php
<?php
$host     = "localhost";
$user     = "root";
$password = "";              // blank for XAMPP default
$database = "telecast_db";

$conn = new mysqli($host, $user, $password, $database);
if ($conn->connect_error) {
    die(json_encode(['error' => 'DB Connection Failed']));
}
?>
```

---

### Step 3 — Place API on Server

Copy the `/api` folder to your server web root:

```
# XAMPP (Windows)
C:/xampp/htdocs/telecast/api/

# WAMP (Windows)
C:/wamp64/www/telecast/api/

# Linux / VPS
/var/www/html/telecast/api/
```

---

### Step 4 — Update Base URL in App

In your React Native screens, update the API URL:

```js
// Android Emulator
export const BASE_URL = 'http://10.0.2.2/telecast/api';

// Physical Android Device (use your PC local IP)
export const BASE_URL = 'http://192.168.1.x/telecast/api';

// Live Server
export const BASE_URL = 'https://yourdomain.com/telecast/api';
```

> 💡 Find local IP → run `ipconfig` (Windows) or `ifconfig` (Linux/Mac)

---

## 🤖 Telegram Bot Setup (Multi-Channel Broadcast)

### Step 1 — Create a Bot via BotFather

1. Open Telegram → Search **@BotFather**
2. Send `/start`
3. Send `/newbot`
4. Enter a name: e.g., `Telecast Bot`
5. Enter a username: e.g., `@TelecastSenderBot`
6. Copy your **Bot Token** (looks like `123456789:ABCDefgh...`)

---

### Step 2 — Add Bot to Each Channel as Admin

For **every channel** you want to broadcast to:

1. Open the Telegram channel
2. Go to **Channel Settings** → **Administrators**
3. Add your bot (`@TelecastSenderBot`) as admin
4. Enable **"Post Messages"** permission ✅

---

### Step 3 — Get Channel Chat ID

Each channel has a unique `chat_id`. To find it:

**Option A** — Use this URL in browser (replace with your bot token):
```
https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates
```
Forward a message from your channel to the bot, then look for `"chat":{"id": -100xxxxxxxxxx}` in the response.

**Option B** — Use [@username_to_id_bot](https://t.me/username_to_id_bot) on Telegram.

> ⚠️ Channel chat IDs always start with `-100`

---

### Step 4 — Insert Multiple Channels into Database

```sql
-- Insert as many channels as you want
INSERT INTO channels (channel_name, chat_id, bot_token, is_active) VALUES
('My News Channel',      '-1001234567890', 'YOUR_BOT_TOKEN', 1),
('My Tech Channel',      '-1009876543210', 'YOUR_BOT_TOKEN', 1),
('My Updates Channel',   '-1001122334455', 'YOUR_BOT_TOKEN', 1),
('Second Bot Channel',   '-1005566778899', 'ANOTHER_BOT_TOKEN', 1);
```

> 💡 You can use **one bot** for multiple channels, or **different bots** for different channels.

---

### Step 5 — Broadcast API Logic (channel.php)

Your `channel.php` should loop through all active channels and send the message to each one:

```php
<?php
// broadcast.php — Send message to ALL active channels

include 'config.php';

$data    = json_decode(file_get_contents('php://input'), true);
$message = $data['message'] ?? '';
$parse_mode = 'HTML'; // or 'Markdown'

if (empty($message)) {
    echo json_encode(['error' => 'Message is empty']);
    exit;
}

// Fetch all active channels
$result = $conn->query("SELECT * FROM channels WHERE is_active = 1");

$success = [];
$failed  = [];

while ($channel = $result->fetch_assoc()) {
    $bot_token = $channel['bot_token'];
    $chat_id   = $channel['chat_id'];

    $url = "https://api.telegram.org/bot{$bot_token}/sendMessage";

    $payload = [
        'chat_id'    => $chat_id,
        'text'       => $message,
        'parse_mode' => $parse_mode,
    ];

    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    $response = curl_exec($ch);
    curl_close($ch);

    $res = json_decode($response, true);

    if ($res['ok']) {
        $success[] = $channel['channel_name'];
    } else {
        $failed[] = $channel['channel_name'] . ': ' . ($res['description'] ?? 'Unknown error');
    }
}

// Log to DB (optional)
$msg_escaped = $conn->real_escape_string($message);
$conn->query("INSERT INTO broadcast_history (message, sent_at) VALUES ('$msg_escaped', NOW())");

echo json_encode([
    'status'  => 'done',
    'success' => $success,
    'failed'  => $failed,
    'total'   => count($success) + count($failed),
]);
?>
```

---

### Step 6 — React Native Broadcast Call

```js
// ComposeScreen.js

const sendBroadcast = async () => {
  if (!message.trim()) return alert('Message cannot be empty');

  setLoading(true);
  try {
    const res = await fetch(`${BASE_URL}/broadcast.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
    });

    const data = await res.json();

    alert(
      `✅ Sent to ${data.success.length} channels\n` +
      (data.failed.length > 0 ? `❌ Failed: ${data.failed.join(', ')}` : '')
    );
  } catch (err) {
    alert('Broadcast failed: ' + err.message);
  } finally {
    setLoading(false);
  }
};
```

---

## 🗄️ Database Schema

```sql
CREATE TABLE channels (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  channel_name VARCHAR(255) NOT NULL,
  chat_id      VARCHAR(50)  NOT NULL,
  bot_token    VARCHAR(255) NOT NULL,
  is_active    TINYINT(1)   DEFAULT 1,
  created_at   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE broadcast_history (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  message    TEXT NOT NULL,
  sent_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## ▶️ Run Project

### Start Metro

```bash
npm start
```

### Run Android

```bash
npm run android
```

> ⚠️ Make sure Android SDK is configured and an emulator or device is connected.

---

## 📦 Build APK (Release)

```bash
cd android
./gradlew assembleRelease
```

Output APK location:

```
android/app/build/outputs/apk/release/app-release.apk
```

> 💡 For Play Store, use `./gradlew bundleRelease` to generate `.aab` instead.

---

## ⚠️ Important Notes

- ✅ This project does **NOT** use Expo
- ✅ **Android only** — no iOS support
- ✅ API (PHP) must be running **before** using the app
- ✅ Bot must be **admin** in every channel before broadcasting
- ✅ Use `-100xxxxxxxxxx` format for channel `chat_id`
- ✅ One bot can broadcast to **unlimited channels**
- ✅ Supports **HTML & Markdown** formatting in messages

---

## 📬 Contact

Built with ❤️ by **Rotara Labs**

For personal development, collaboration, or queries:

📧 **talibkhanshah@gmail.com**

---

## 📄 License

This project is licensed under the **MIT License**.
