# SiteSpeedGuard — Final Projesi Kurulum

## 1. Firebase

1. [Firebase Console](https://console.firebase.google.com) üzerinde proje oluşturun.
2. **Authentication** → E-posta/Şifre etkinleştirin.
3. **Firestore** → Production mode, `firestore.rules` dosyasını Rules sekmesine yapıştırın.
4. Web uygulaması ekleyip yapılandırmayı kopyalayın.

## 2. Ortam değişkenleri

`.env.example` dosyasını `.env` olarak kopyalayın ve değerleri doldurun:

```
EXPO_PUBLIC_FIREBASE_API_KEY=...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=...
...
```

## 3. Çalıştırma

```bash
npm install
npx expo start
```

Fiziksel cihazda video analizi ve harita için **Expo Go** yerine `npx expo run:android` önerilir.

## 4. Video hız analizi

- Ayarlar → **Referans mesafe (m)**: Kameranın gördüğü sabit mesafe (ör. 15 m).
- Drawer → **Video Hız Analizi** → 3–5 sn kayıt → **Analiz Et**.
- Algoritma: video kareleri arası piksel farkı → geçiş süresi → `hız = mesafe / süre`.

## 5. Final rubriği kontrol listesi

| Madde | Konum |
|--------|--------|
| Redux + persist | `src/store/` |
| Firebase Auth | `src/screens/auth/` |
| Firestore CRUD | `src/services/firestoreService.js` |
| SQLite | `src/services/sqliteDb.js` |
| Foto + harita | `src/screens/CameraLocationScreen.js` |
| Video analiz | `src/screens/VideoAnalysisScreen.js` |
| i18next | `src/i18n/` |
| Yup + flash | Login/Register |
| AsyncStorage | dil + karşılama |
| Renkler | `src/constants/colors.js` |
