# SiteSpeedGuard

Şantiye içi araç hız denetimi için React Native (Expo) mobil uygulaması. YZMSEC306 final projesi rubriğine uygun olarak Firebase Authentication, Firestore, SQLite, Redux Persist, kamera/konum, i18next ve form doğrulama kullanır.

## Özellikler

- **Kimlik doğrulama:** Firebase Auth ile giriş, kayıt ve çıkış
- **Veri:** Firestore üzerinde kullanıcı bazlı CRUD (`users/{uid}/measurements`) + yerel SQLite yedek/cache
- **Medya ekranı (Drawer):** Fotoğraf çekme/kırpma, konum (harita/GPS), önizleme görsellerinin Firestore ve SQLite’da saklanması
- **Video analizi:** Kare farkı ile tahmini hız
- **Çoklu dil:** Türkçe / İngilizce (i18next + react-native-actions-sheet)
- **Durum:** Redux + redux-persist (`auth`, `settings`)
- **Async Storage:** Dil tercihi ve karşılama banner’ı (`@ssg_language`, `@ssg_welcome_shown`)

## Kurulum

1. Bağımlılıklar: `npm install`
2. `.env.example` dosyasını `.env` olarak kopyalayın ve Firebase değerlerini doldurun
3. Firebase Console’da Firestore’u production modda açın ve `firestore.rules` dosyasını deploy edin
4. `npm start` → Expo Go veya geliştirme build

## Proje yapısı

```
src/
  components/     UI bileşenleri
  screens/        Ekranlar (auth, home, history, camera/location, …)
  services/       firestoreService, sqliteDb, measurementService, mediaService
  store/          Redux slices
  i18n/locales/   tr.json, en.json
  constants/      colors, fonts, map (fakülte koordinatları)
  assets/images/  Uygulama görselleri
```

## Değerlendirme notları

- Firestore işlemleri yalnızca Firebase SDK ile yapılır (`src/services/firestoreService.js`).
- Güvenlik kuralları: yalnızca oturum açmış kullanıcı kendi `users/{userId}/**` verisine erişir.
- Renkler merkezi: `src/constants/colors.js`

Detaylı kurulum için `KURULUM.md` dosyasına bakın.
