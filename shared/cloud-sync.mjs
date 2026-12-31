// Learning Atlas — Unified Firebase Auth + Cloud Firestore Lite Sync Client
// Zero npm dependencies: loads official Firebase Modular ESM from Google CDN on demand.
// Uses `firebase-firestore-lite` (pure REST, NO local IndexedDB data cache) so user notes
// and app data live strictly in cloud Firestore, while Auth persists login session cleanly.

import {
  FIREBASE_SDK_VERSION,
  getFirebaseConfig,
  setSessionPreviewFirebaseConfig,
  clearSessionPreviewFirebaseConfig
} from './firebase-config.mjs'

const CDN_BASE = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}`

let sdkPromise = null
let initPromise = null
let firebaseApp = null
let firebaseAuth = null
let firebaseDb = null
let authUnsub = null

const state = {
  configured: Boolean(getFirebaseConfig()),
  ready: false,
  loading: false,
  user: null, // { uid, email, displayName, photoURL } | null
  syncState: 'idle', // 'idle' | 'loading' | 'saving' | 'synced' | 'error'
  lastSyncedAt: 0,
  lastError: ''
}

const listeners = new Set()

function emit() {
  const snapshot = getCloudState()
  for (const fn of listeners) {
    try { fn(snapshot) } catch { /* ignore subscriber error */ }
  }
}

export function getCloudState() {
  return {
    configured: state.configured,
    ready: state.ready,
    loading: state.loading,
    user: state.user ? { ...state.user } : null,
    syncState: state.syncState,
    lastSyncedAt: state.lastSyncedAt,
    lastError: state.lastError
  }
}

export function subscribeCloudState(listener) {
  listeners.add(listener)
  try { listener(getCloudState()) } catch { /* ignore */ }
  return () => listeners.delete(listener)
}

function mapFirebaseError(err) {
  const code = err?.code || ''
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return '已取消 Google 登录窗口。'
  }
  if (code === 'auth/unauthorized-domain') {
    return '当前域名未加入 Firebase Authentication 授权域名列表，请在 Firebase Console -> Authentication -> Settings -> Authorized domains 中添加当前域名。'
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Firebase 尚未开启 Google 登录，请在 Authentication -> Sign-in method 中启用 Google。'
  }
  if (code === 'auth/network-request-failed' || code === 'unavailable') {
    return '无法连接到 Google / Firebase 服务，请确认代理已开启后重试。'
  }
  if (code === 'permission-denied') {
    return '云端权限被拒绝，请确认已在 Firebase Firestore 发布 shared/firestore.rules 安全规则。'
  }
  if (code === 'not-found') {
    return '未找到 Firestore 数据库，请确认已在 Firebase Console 创建默认 Firestore Database。'
  }
  const msg = String(err?.message || '')
  if (/Failed to fetch dynamically imported module|error loading dynamically imported module|NetworkError/i.test(msg)) {
    return '无法加载 Google Firebase SDK（gstatic.com），请确认代理已开启且浏览器已走代理后重试。'
  }
  return msg || '云端请求失败，请检查网络或代理后重试。'
}

async function loadFirebaseSdk() {
  if (!sdkPromise) {
    sdkPromise = Promise.all([
      import(/* @vite-ignore */ `${CDN_BASE}/firebase-app.js`),
      import(/* @vite-ignore */ `${CDN_BASE}/firebase-auth.js`),
      import(/* @vite-ignore */ `${CDN_BASE}/firebase-firestore-lite.js`)
    ]).then(([appMod, authMod, fsMod]) => ({ appMod, authMod, fsMod }))
      .catch(err => {
        sdkPromise = null
        throw err
      })
  }
  return sdkPromise
}

export async function initCloud() {
  const cfg = getFirebaseConfig()
  state.configured = Boolean(cfg)
  if (!cfg) {
    state.ready = true
    state.loading = false
    state.user = null
    state.syncState = 'idle'
    emit()
    return getCloudState()
  }
  if (initPromise) return initPromise

  state.loading = true
  state.lastError = ''
  emit()

  initPromise = (async () => {
    try {
      const { appMod, authMod, fsMod } = await loadFirebaseSdk()
      const appName = 'learning-atlas-cloud'
      const existing = appMod.getApps().find(a => a.name === appName)
      firebaseApp = existing || appMod.initializeApp(cfg, appName)
      firebaseAuth = authMod.getAuth(firebaseApp)
      firebaseDb = fsMod.getFirestore(firebaseApp)

      try {
        await authMod.setPersistence(firebaseAuth, authMod.browserLocalPersistence)
      } catch {
        // Fallback smoothly if third-party storage is restricted
      }

      // Resolve any pending mobile redirect sign-in cleanly
      try {
        await authMod.getRedirectResult(firebaseAuth)
      } catch (redirErr) {
        state.lastError = mapFirebaseError(redirErr)
      }

      await new Promise(resolve => {
        let settled = false
        if (authUnsub) {
          authUnsub()
          authUnsub = null
        }
        authUnsub = authMod.onAuthStateChanged(firebaseAuth, fbUser => {
          state.user = fbUser
            ? {
                uid: fbUser.uid,
                email: fbUser.email || '',
                displayName: fbUser.displayName || fbUser.email || 'Google 用户',
                photoURL: fbUser.photoURL || ''
              }
            : null
          state.ready = true
          state.loading = false
          if (!fbUser) {
            state.syncState = 'idle'
          }
          emit()
          if (!settled) {
            settled = true
            resolve()
          }
        })
      })
    } catch (err) {
      initPromise = null
      state.ready = true
      state.loading = false
      state.syncState = 'error'
      state.lastError = mapFirebaseError(err)
      emit()
    }
    return getCloudState()
  })()

  return initPromise
}

export async function configureSessionPreview(rawConfig) {
  const clean = setSessionPreviewFirebaseConfig(rawConfig)
  if (authUnsub) {
    authUnsub()
    authUnsub = null
  }
  if (firebaseApp) {
    try {
      const { appMod } = await loadFirebaseSdk()
      await appMod.deleteApp(firebaseApp)
    } catch {
      // ignore
    }
  }
  firebaseApp = null
  firebaseAuth = null
  firebaseDb = null
  initPromise = null
  state.configured = Boolean(clean)
  state.ready = false
  state.user = null
  state.lastError = ''
  emit()
  return initCloud()
}

export async function resetSessionPreviewConfig() {
  clearSessionPreviewFirebaseConfig()
  if (authUnsub) {
    authUnsub()
    authUnsub = null
  }
  if (firebaseApp) {
    try {
      const { appMod } = await loadFirebaseSdk()
      await appMod.deleteApp(firebaseApp)
    } catch {
      // ignore
    }
  }
  firebaseApp = null
  firebaseAuth = null
  firebaseDb = null
  initPromise = null
  state.configured = Boolean(getFirebaseConfig())
  state.ready = false
  state.user = null
  state.lastError = ''
  emit()
  return initCloud()
}

export async function signInWithGoogle() {
  await initCloud()
  if (!state.configured || !firebaseAuth) {
    const msg = '尚未配置 Firebase 项目，请先在 shared/firebase-config.mjs 中填写公开配置。'
    state.lastError = msg
    emit()
    throw new Error(msg)
  }
  state.loading = true
  state.lastError = ''
  emit()
  try {
    const { authMod } = await loadFirebaseSdk()
    const provider = new authMod.GoogleAuthProvider()
    provider.setCustomParameters({ prompt: 'select_account' })
    try {
      const cred = await authMod.signInWithPopup(firebaseAuth, provider)
      state.loading = false
      state.lastError = ''
      emit()
      return cred.user
    } catch (err) {
      if (
        err?.code === 'auth/popup-blocked' ||
        err?.code === 'auth/operation-not-supported-in-this-environment'
      ) {
        await authMod.signInWithRedirect(firebaseAuth, provider)
        return null
      }
      throw err
    }
  } catch (err) {
    state.loading = false
    state.lastError = mapFirebaseError(err)
    emit()
    throw new Error(state.lastError)
  }
}

export async function signOutCloud() {
  if (!firebaseAuth) return
  try {
    const { authMod } = await loadFirebaseSdk()
    await authMod.signOut(firebaseAuth)
    state.user = null
    state.syncState = 'idle'
    state.lastError = ''
    emit()
  } catch (err) {
    state.lastError = mapFirebaseError(err)
    emit()
    throw new Error(state.lastError)
  }
}

async function requireAuthedContext() {
  await initCloud()
  if (!state.configured || !firebaseDb) {
    throw new Error('尚未配置 Firebase 云端服务。')
  }
  if (!state.user?.uid) {
    throw new Error('请先使用 Google 账号登录云端同步。')
  }
  const { fsMod } = await loadFirebaseSdk()
  return { db: firebaseDb, uid: state.user.uid, fsMod }
}

async function trackOp(kind, fn) {
  state.syncState = kind
  state.lastError = ''
  emit()
  try {
    const result = await fn()
    state.syncState = 'synced'
    state.lastSyncedAt = Date.now()
    state.lastError = ''
    emit()
    return result
  } catch (err) {
    const msg = mapFirebaseError(err)
    state.syncState = 'error'
    state.lastError = msg
    emit()
    throw new Error(msg)
  }
}

// ==================== Universal Notes CRUD (`users/{uid}/notes/{noteId}`) ====================

export function makeNoteScopeKey(appId, docId) {
  return `${String(appId)}::${String(docId)}`
}

export async function listCloudNotes(appId, docId) {
  if (!appId || !docId) return []
  await initCloud()
  if (!state.user?.uid || !firebaseDb) return []
  return trackOp('loading', async () => {
    const { db, uid, fsMod } = await requireAuthedContext()
    const colRef = fsMod.collection(db, 'users', uid, 'notes')
    const q = fsMod.query(colRef, fsMod.where('scopeKey', '==', makeNoteScopeKey(appId, docId)))
    const snap = await fsMod.getDocs(q)
    const items = []
    snap.forEach(docSnap => {
      const d = docSnap.data()
      if (d && typeof d.exact === 'string' && d.exact.length > 0) {
        items.push({
          id: typeof d.id === 'string' ? d.id : docSnap.id,
          scopeKey: typeof d.scopeKey === 'string' ? d.scopeKey : makeNoteScopeKey(appId, docId),
          appId: String(d.appId || appId),
          docId: String(d.docId || docId),
          containerId: String(d.containerId || 'default'),
          exact: String(d.exact),
          prefix: typeof d.prefix === 'string' ? d.prefix : '',
          suffix: typeof d.suffix === 'string' ? d.suffix : '',
          fallbackOffset: Number.isFinite(d.fallbackOffset) ? d.fallbackOffset : 0,
          note: typeof d.note === 'string' ? d.note : '',
          color: typeof d.color === 'string' ? d.color : 'yellow',
          createdAt: Number.isFinite(d.createdAt) ? d.createdAt : Date.now(),
          updatedAt: Number.isFinite(d.updatedAt) ? d.updatedAt : Date.now()
        })
      }
    })
    items.sort((a, b) => a.createdAt - b.createdAt)
    return items
  })
}

export async function saveCloudNote(note) {
  return trackOp('saving', async () => {
    const { db, uid, fsMod } = await requireAuthedContext()
    const now = Date.now()
    const clean = {
      id: String(note.id),
      scopeKey: makeNoteScopeKey(note.appId, note.docId),
      appId: String(note.appId).slice(0, 64),
      docId: String(note.docId).slice(0, 160),
      containerId: String(note.containerId || 'default').slice(0, 120),
      exact: String(note.exact).slice(0, 5000),
      prefix: String(note.prefix || '').slice(0, 120),
      suffix: String(note.suffix || '').slice(0, 120),
      fallbackOffset: Number.isFinite(note.fallbackOffset) ? Math.max(0, Math.floor(note.fallbackOffset)) : 0,
      note: String(note.note || '').slice(0, 20000),
      color: String(note.color || 'yellow').slice(0, 24),
      createdAt: Number.isFinite(note.createdAt) ? note.createdAt : now,
      updatedAt: now
    }
    const ref = fsMod.doc(db, 'users', uid, 'notes', clean.id)
    await fsMod.setDoc(ref, clean)
    return clean
  })
}

export async function deleteCloudNote(noteId) {
  return trackOp('saving', async () => {
    const { db, uid, fsMod } = await requireAuthedContext()
    const ref = fsMod.doc(db, 'users', uid, 'notes', String(noteId))
    await fsMod.deleteDoc(ref)
  })
}

export async function deleteAllCloudNotes(appId = null) {
  return trackOp('saving', async () => {
    const { db, uid, fsMod } = await requireAuthedContext()
    const colRef = fsMod.collection(db, 'users', uid, 'notes')
    const q = appId
      ? fsMod.query(colRef, fsMod.where('appId', '==', String(appId)))
      : colRef
    const snap = await fsMod.getDocs(q)
    const docs = []
    snap.forEach(docSnap => docs.push(docSnap.ref))
    const CHUNK = 20
    for (let i = 0; i < docs.length; i += CHUNK) {
      await Promise.all(docs.slice(i, i + CHUNK).map(ref => fsMod.deleteDoc(ref)))
    }
    return { deletedCount: docs.length }
  })
}

// ==================== App State Cloud Documents (`users/{uid}/appData/{appKey}`) ====================

export async function getCloudAppData(appKey) {
  await initCloud()
  if (!state.user?.uid || !firebaseDb) return null
  return trackOp('loading', async () => {
    const { db, uid, fsMod } = await requireAuthedContext()
    const ref = fsMod.doc(db, 'users', uid, 'appData', String(appKey))
    const snap = await fsMod.getDoc(ref)
    if (!snap.exists()) return null
    const data = snap.data()
    if (!data || typeof data.json !== 'string') return null
    return {
      data: JSON.parse(data.json),
      schemaVersion: Number.isFinite(data.schemaVersion) ? data.schemaVersion : 1,
      updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : ''
    }
  })
}

export async function setCloudAppData(appKey, payload, schemaVersion = 1) {
  return trackOp('saving', async () => {
    const { db, uid, fsMod } = await requireAuthedContext()
    const json = JSON.stringify(payload)
    const byteLength = new TextEncoder().encode(json).length
    if (byteLength > 880000) {
      throw new Error('云端数据超出单文档 880KB 上限，请先导出备份并清理冗余数据。')
    }
    const ref = fsMod.doc(db, 'users', uid, 'appData', String(appKey))
    const updatedAt = new Date().toISOString()
    await fsMod.setDoc(ref, { json, schemaVersion, updatedAt })
    return { updatedAt }
  })
}

// ==================== Per-Item Cloud Collections (Daily / Weekly Briefs, etc.) ====================

export async function listCloudCollectionJson(collectionName) {
  await initCloud()
  if (!state.user?.uid || !firebaseDb) return []
  return trackOp('loading', async () => {
    const { db, uid, fsMod } = await requireAuthedContext()
    const colRef = fsMod.collection(db, 'users', uid, String(collectionName))
    const snap = await fsMod.getDocs(colRef)
    const rows = []
    snap.forEach(docSnap => {
      const d = docSnap.data()
      if (d && typeof d.json === 'string') {
        try {
          rows.push({
            id: docSnap.id,
            data: JSON.parse(d.json),
            updatedAt: typeof d.updatedAt === 'string' ? d.updatedAt : ''
          })
        } catch {
          // Skip malformed doc safely
        }
      }
    })
    return rows
  })
}

export async function saveCloudCollectionJson(collectionName, docId, payload) {
  return trackOp('saving', async () => {
    const { db, uid, fsMod } = await requireAuthedContext()
    const json = JSON.stringify(payload)
    const byteLength = new TextEncoder().encode(json).length
    if (byteLength > 480000) {
      throw new Error('单条云端文档超出 480KB 限制。')
    }
    const safeDocId = String(docId).replaceAll('/', '_')
    const ref = fsMod.doc(db, 'users', uid, String(collectionName), safeDocId)
    const updatedAt = new Date().toISOString()
    await fsMod.setDoc(ref, { json, updatedAt })
    return { id: safeDocId, updatedAt }
  })
}

export async function deleteCloudCollectionJson(collectionName, docId) {
  return trackOp('saving', async () => {
    const { db, uid, fsMod } = await requireAuthedContext()
    const safeDocId = String(docId).replaceAll('/', '_')
    const ref = fsMod.doc(db, 'users', uid, String(collectionName), safeDocId)
    await fsMod.deleteDoc(ref)
  })
}
