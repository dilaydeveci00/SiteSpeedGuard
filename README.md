SiteSpeedGuard 🚧📱

A React Native (Expo) mobile app for construction-site vehicle speed monitoring, with video-based speed analysis.

SiteSpeedGuard is a field inspection app built to help keep vehicle traffic within safe limits on construction sites. Inspectors can generate a speed measurement either by recording a short video of a passing vehicle or by entering data manually. The app estimates speed using frame-difference motion analysis and stores each record together with location and photo evidence.


✨ Features

🔐 Authentication — Secure sign-in, sign-up, and session handling with Firebase Authentication
🎥 Video-Based Speed Analysis — Estimates vehicle speed from a recorded video using frame-difference motion analysis, with a confidence score and a safety verdict (safe / warning / high-risk)
📍 Location & Photo Capture — Take photos with the camera, pick a location on the map or via GPS, and preview captured media
☁️ Dual-Layer Data Management — Per-user cloud sync with Firestore, backed by a local SQLite cache for offline access
📊 History & Records — Browse, filter, and inspect all past measurements in detail
🌍 Multi-Language Support — Turkish / English localization powered by i18next
🛡️ Security Rules — Firestore Security Rules ensure each user can only access their own data
💾 Persistent State — Redux Toolkit + Redux Persist keep session and settings stored on the device


🧠 How the Speed Analysis Works

The video analysis engine samples evenly spaced frames from the recorded clip, converts them to grayscale, and computes the pixel-level difference between consecutive frames. By detecting the spike in motion caused by the vehicle passing through frame, it estimates the transit time and divides a predefined reference distance by that time to compute speed in km/h. Each result comes with a confidence score and a reliability flag; videos with insufficient or ambiguous motion are automatically rejected.

## 🛠️ Tech Stack

| Layer                     | Technology                                                 |
| ------------------------- | ---------------------------------------------------------- |
| Framework                 | React Native + Expo (SDK 54)                               |
| Navigation                | React Navigation (Stack, Bottom Tabs, Drawer)              |
| State Management          | Redux Toolkit, Redux Persist                               |
| Authentication & Database | Firebase Authentication, Firebase Firestore                |
| Local Storage             | Expo SQLite, AsyncStorage                                  |
| Media                     | Expo Camera, Expo Video Thumbnails, Expo Image Manipulator |
| Location                  | Expo Location, React Native Maps                           |
| Forms                     | React Hook Form, Yup                                       |
| Localization              | i18next, react-i18next                                     |
| Other                     | jpeg-js, React Native Reanimated                           |


📂 Project Structure

src/
  components/     UI components (cards, buttons, headers, etc.)
  screens/        App screens (auth, home, history, camera/location, video analysis, settings)
  services/       Firestore, SQLite, measurement, and video analysis services
  store/          Redux slices (auth, settings)
  i18n/locales/   Turkish / English translation files
  constants/      Colors, fonts, layout, and map constants
  hooks/          Custom React hooks (auth listener, permissions, responsive layout)
  utils/          Helper functions (speed verdicts, geocoding, resilient storage)

## 🚀 Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Create Environment File

```bash
cp .env.example .env
```

Fill in your Firebase configuration values.

### 3. Configure Firebase

* Enable Firestore in Firebase Console
* Deploy the `firestore.rules` file

### 4. Start the Application

```bash
npm start
```

For detailed installation instructions, see **KURULUM.md**.


🔒 Security

Firestore security rules ensure that each user can only access data under their own users/{userId}/** path. All database operations go through the official Firebase SDK.

👥 Contributors

This project was built by a team:
dilaydeveci00
edaakkus
yusufcengiz00


📄 License

This project was developed for educational purposes.
