# 🎬 Ashkan Cinema

### Discover Cinema. Explore Stories. Find Your Next Favorite Movie.

**Ashkan Cinema** is a modern cross-platform mobile application designed to make discovering and exploring movies more engaging.

Built with **React Native, Expo, TypeScript, Node.js, and Express**, the project combines a cinematic user experience with a scalable application architecture, external movie data integration, and personalized discovery features.

The application focuses on movie discovery, detailed film information, watchlist management, and an elegant user experience inspired by premium streaming platforms.

---

## ✨ Key Features

### 🎥 Movie Discovery
- Browse trending movies and popular titles.
- Explore currently playing movies.
- Discover top-rated movies.
- Dynamic cinematic home screen.
- Featured movie sections with immersive artwork.

### 🔎 Advanced Movie Search
- Search movies by title.
- Explore movie information and metadata.
- Online movie search powered by TMDB.
- Browse local movie catalog entries.

### 🎞️ Rich Movie Details
- Movie descriptions and release dates.
- Ratings and vote counts.
- Genres, production countries, and languages.
- Directors, cast members, and production crew.
- Production companies.
- Official trailer links when available.

### ⭐ Personalized Experience
- Genre-based preferences.
- Personalized movie recommendations.
- Watchlist management.
- Watch history and playback progress.

### ▶️ Video Player
- Custom video playback interface.
- Playback speed controls.
- Seek forward and backward.
- Mute controls.
- Playback progress tracking.
- Fullscreen support.

### 🔐 Backend & Security
- Node.js and Express REST API.
- JWT-based authentication.
- Password hashing with bcrypt.
- Role-based administrative access.
- Request validation with Zod.
- Rate limiting and security headers.

---

## 🛠️ Technology Stack

| Area | Technologies |
|---|---|
| Mobile Application | React Native, Expo |
| Programming Language | TypeScript, JavaScript |
| Navigation | React Navigation |
| State Management | Zustand |
| Local Persistence | AsyncStorage |
| Secure Storage | Expo SecureStore |
| Video Playback | Expo Video |
| Backend | Node.js, Express.js |
| Authentication | JWT, bcrypt |
| Validation | Zod |
| Movie Data | TMDB API |
| Database | LowDB (JSON-based development storage) |

---

## 🏗️ Architecture Overview

The application follows a client-server architecture.

```text
Ashkan Cinema
│
├── Mobile Application
│   ├── Screens
│   ├── Components
│   ├── Navigation
│   ├── State Management
│   ├── Local Persistence
│   └── API Services
│
├── Backend API
│   ├── REST Endpoints
│   ├── Authentication
│   ├── Authorization
│   ├── Request Validation
│   └── Data Persistence
│
└── External Services
    └── TMDB API
        ├── Movie Search
        ├── Trending Movies
        ├── Movie Metadata
        ├── Cast & Crew
        └── Movie Artwork
```

The backend acts as a secure proxy for TMDB requests, keeping API credentials outside the mobile application.

---

## 🎨 UI / UX Design

Ashkan Cinema uses a premium cinematic visual identity.

- Dark interface with elegant gold accents.
- Consistent visual hierarchy.
- Immersive movie artwork.
- Reusable UI components.
- Responsive layouts for mobile devices.
- Clear loading, empty, and error states.

The design aims to balance visual quality, usability, and maintainable frontend architecture.

---

## 🚀 Getting Started

### Prerequisites

- Node.js 22.13 or later
- npm
- Expo-compatible development environment
- Android Studio or an Android emulator
- TMDB API Read Access Token (for online movie data)

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_GITHUB_USERNAME/ashkan-cinema.git

cd ashkan-cinema
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file based on `.env.example`.

Configure the required environment variables:

```env
PORT=4000
HOST=0.0.0.0

JWT_SECRET=YOUR_LONG_RANDOM_SECRET

TMDB_READ_ACCESS_TOKEN=YOUR_TMDB_ACCESS_TOKEN
```

Keep all credentials private. Never commit `.env` files.

### 4. Start the backend

```bash
npm run dev
```

The API health endpoint is available at:

```text
http://localhost:4000/api/health
```

### 5. Configure the mobile API URL

Update:

```text
src/config/api.ts
```

Set the API URL to an address reachable from your Android emulator.

For example:

```typescript
export const API_BASE_URL =
  'http://YOUR_PC_LAN_IP:4000/api';
```

Do not use `localhost` from an Android emulator to access a backend running on your Windows computer.

### 6. Start the mobile application

From the project root:

```bash
npx expo install --fix

npx expo start --clear
```

For Android:

```bash
npm run android
```

---

## 🔑 Environment Variables

| Variable | Description |
|---|---|
| PORT | Backend server port |
| HOST | Backend listening address |
| JWT_SECRET | Secret used for JWT signing |
| TMDB_READ_ACCESS_TOKEN | TMDB API credential |
| CORS_ORIGIN | Allowed backend origins |
| BOOTSTRAP_ADMIN_EMAIL | Optional initial administrator email |
| BOOTSTRAP_ADMIN_PASSWORD | Optional initial administrator password |

---

## 🧪 Quality & Development

The project is developed incrementally, with an emphasis on:

- Clean Code principles.
- Separation of concerns.
- Reusable components.
- Type-safe application development.
- API validation and error handling.
- Secure handling of credentials.
- Maintainable project structure.

TypeScript check:

```bash
npx tsc --noEmit
```

Backend syntax check:

```bash
node --check server/src/index.js
```

These commands are provided as development checks; full automated test coverage and production readiness remain ongoing work.

---

## 🗺️ Roadmap

- [x] Cross-platform mobile foundation.
- [x] Movie catalog and details.
- [x] Personalized genre preferences.
- [x] Watchlist and viewing history.
- [x] Backend REST API.
- [x] JWT authentication.
- [x] TMDB movie search integration.
- [x] Dynamic movie discovery sections.
- [x] Custom video player interface.
- [ ] Expanded TV series discovery.
- [ ] Advanced recommendation engine.
- [ ] Automated unit and integration tests.
- [ ] Production database migration.
- [ ] CI/CD pipeline.
- [ ] Production deployment and monitoring.
- [ ] Localization and accessibility improvements.

---

## 🎯 Project Goals

Ashkan Cinema is an ongoing software engineering project focused on demonstrating practical skills in:

- Cross-platform mobile development.
- TypeScript and React Native architecture.
- Backend API development.
- Authentication and application security.
- Third-party API integration.
- State management and persistence.
- Mobile UI/UX engineering.

The long-term goal is to evolve Ashkan Cinema into a polished and reliable cinema discovery platform.

---

## ⚠️ Important Notes

- TMDB provides movie metadata and artwork, not movie streaming rights.
- The video player can use sample or separately licensed video sources.
- The current backend uses JSON-based development storage and requires a production database migration before high-concurrency deployment.
- TMDB attribution and API usage requirements must be respected.

---

## 🙌 Author

**Ashkan**

Software Developer | React Native | TypeScript | JavaScript | Node.js

GitHub: [YOUR_GITHUB_PROFILE](https://github.com/YOUR_GITHUB_USERNAME)

---

## 📄 License

Choose and add an appropriate open-source license before publishing this repository for public reuse.

---

**Built with passion for cinema and software engineering.** 🎬
