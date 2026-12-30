// Learning Atlas — Shared Firebase Web App Public Configuration
//
// Fill in the 6 public fields from Firebase Console:
//   Project Settings -> Your apps -> Web app -> SDK setup and configuration
//
// Note: Firebase Web API keys and project IDs are public client identifiers
// (NOT private secrets). Data privacy is enforced server-side by
// `shared/firestore.rules` + Google Authentication (only your own UID can
// read/write `users/{uid}/**`).
//
// Once filled in and pushed to GitHub Pages, every device (PC, mobile,
// ReasoningLab, MacroPulse, and all future domains) connects automatically.

export const FIREBASE_SDK_VERSION = '11.10.0'

export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDPIUbqdCr9F9ToKC5epkeGsoFknbHqHgs",
  authDomain: "learning-atlas-5d2ee.firebaseapp.com",
  projectId: "learning-atlas-5d2ee",
  storageBucket: "learning-atlas-5d2ee.firebasestorage.app",
  messagingSenderId: "330767135341",
  appId: "1:330767135341:web:98df035e896fd63ae90564",
  measurementId: "G-L5DQ62FYBL"
}

const RUNTIME_CONFIG_SESSION_KEY = 'atlas:firebase-config-preview:v1'

export function isValidFirebaseConfig(cfg) {
  return Boolean(
    cfg &&
    typeof cfg === 'object' &&
    typeof cfg.apiKey === 'string' && cfg.apiKey.trim().length > 10 &&
    typeof cfg.authDomain === 'string' && cfg.authDomain.trim().length > 3 &&
    typeof cfg.projectId === 'string' && cfg.projectId.trim().length > 2 &&
    typeof cfg.appId === 'string' && cfg.appId.trim().length > 5
  )
}

export function getFirebaseConfig() {
  if (isValidFirebaseConfig(FIREBASE_CONFIG)) {
    return FIREBASE_CONFIG
  }
  if (typeof globalThis !== 'undefined' && isValidFirebaseConfig(globalThis.__ATLAS_FIREBASE_CONFIG__)) {
    return globalThis.__ATLAS_FIREBASE_CONFIG__
  }
  try {
    if (typeof sessionStorage !== 'undefined') {
      const raw = sessionStorage.getItem(RUNTIME_CONFIG_SESSION_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (isValidFirebaseConfig(parsed)) return parsed
      }
    }
  } catch {
    // Ignore restricted sessionStorage access
  }
  return null
}

export function setSessionPreviewFirebaseConfig(cfg) {
  if (!isValidFirebaseConfig(cfg)) {
    throw new Error('Firebase 配置不完整，至少需要 apiKey、authDomain、projectId 和 appId。')
  }
  const clean = {
    apiKey: cfg.apiKey.trim(),
    authDomain: cfg.authDomain.trim(),
    projectId: cfg.projectId.trim(),
    storageBucket: typeof cfg.storageBucket === 'string' ? cfg.storageBucket.trim() : '',
    messagingSenderId: typeof cfg.messagingSenderId === 'string' ? cfg.messagingSenderId.trim() : '',
    appId: cfg.appId.trim()
  }
  sessionStorage.setItem(RUNTIME_CONFIG_SESSION_KEY, JSON.stringify(clean))
  return clean
}

export function clearSessionPreviewFirebaseConfig() {
  try {
    sessionStorage.removeItem(RUNTIME_CONFIG_SESSION_KEY)
  } catch {
    // ignore
  }
}
