# EasyTicket mobile

Expo React Native app for the same Spring Boot API as the website.

## Run in Expo Go

1. Start the API on port 8080.
2. From this folder:

```bash
npm start
```

3. Scan the QR code with Expo Go. The project uses Expo SDK 58.

On a phone, `localhost` is the phone, not your computer. Start with your computer’s LAN address:

```bash
EXPO_PUBLIC_API_URL=http://192.168.1.10:8080 npm start
```

iOS Simulator can use `http://localhost:8080`. Android Emulator usually needs `http://10.0.2.2:8080`.

Accounts have one role. A contributor records cancellation intentions. A seeker saves journey searches. A match is not a confirmed seat.
