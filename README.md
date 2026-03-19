# Telecast Android App

A React Native application built using React Native CLI (without Expo), integrated with a PHP & MySQL backend.

---

## 🚀 Tech Stack

* React Native (CLI)
* PHP (API)
* MySQL (Database)
* Android (Gradle build)

---

## 📂 Project Structure

* `/screens` → App UI screens
* `/assets` → Images & static files
* `/android` → Native Android project
* `/api/channel.php` → Backend API
* `/database/.sql` → MySQL database structure

---

## ⚙️ Backend Setup (PHP + MySQL)

1. Import the database:

   * Open phpMyAdmin
   * Import `/database/.sql`

2. Configure DB in `channel.php`:

```php
$host = "localhost";
$user = "root";
$password = "";
$database = "your_db_name";
```

3. Place API inside your server:

   * XAMPP / WAMP / Live server

---

## 🤖 Telegram Bot Setup

1. Open Telegram and search for BotFather

2. Create a new bot:

   * Use `/start`
   * Then `/newbot`

3. Copy your **Bot Token**

4. Insert into database:

```sql
INSERT INTO channels (bot_token) VALUES ('YOUR_BOT_TOKEN');
```

---

## ▶️ Run Project

Start Metro:

```bash
npm start
```

Run Android:

```bash
npm run android
```

---

## 📦 Build APK (Release)

```bash
cd android
./gradlew assembleRelease
```

Output:

```
android/app/build/outputs/apk/release/app-release.apk
```

---

## ⚠️ Important Notes

* This project does NOT use Expo
* Ensure Android SDK is properly configured
* API must be running before app usage

---
