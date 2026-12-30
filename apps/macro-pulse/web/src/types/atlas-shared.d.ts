declare module '@atlas-shared/layout.css' {}
declare module '@atlas-shared/notes.css' {}

declare module '@atlas-shared/firebase-config.mjs' {
  export const FIREBASE_SDK_VERSION: string;
  export const FIREBASE_CONFIG: {
    apiKey: string;
    authDomain: string;
    projectId: string;
    storageBucket: string;
    messagingSenderId: string;
    appId: string;
    measurementId?: string;
  };
  export function isValidFirebaseConfig(cfg: unknown): boolean;
  export function getFirebaseConfig(): typeof FIREBASE_CONFIG | null;
}

declare module '@atlas-shared/cloud-sync.mjs' {
  export interface CloudUser {
    uid: string;
    email: string;
    displayName: string;
    photoURL: string;
  }

  export interface CloudState {
    configured: boolean;
    ready: boolean;
    loading: boolean;
    user: CloudUser | null;
    syncState: 'idle' | 'loading' | 'saving' | 'synced' | 'error';
    lastSyncedAt: number;
    lastError: string;
  }

  export function initCloud(): Promise<CloudState>;
  export function getCloudState(): CloudState;
  export function subscribeCloudState(listener: (state: CloudState) => void): () => void;
  export function signInWithGoogle(): Promise<unknown>;
  export function signOutCloud(): Promise<void>;
  export function getCloudAppData<T = unknown>(
    appKey: string,
  ): Promise<{ data: T; schemaVersion: number; updatedAt: string } | null>;
  export function setCloudAppData(
    appKey: string,
    payload: unknown,
    schemaVersion?: number,
  ): Promise<{ updatedAt: string }>;
  export function listCloudCollectionJson<T = unknown>(
    collectionName: string,
  ): Promise<Array<{ id: string; data: T; updatedAt: string }>>;
  export function saveCloudCollectionJson(
    collectionName: string,
    docId: string,
    payload: unknown,
  ): Promise<{ id: string; updatedAt: string }>;
  export function deleteCloudCollectionJson(collectionName: string, docId: string): Promise<void>;
}

declare module '@atlas-shared/cloud-ui.mjs' {
  export interface CloudWidgetOptions {
    buttonEl: HTMLElement | null;
    appLabel?: string;
    onRefresh?: () => Promise<void> | void;
    getLegacySummary?: () => { hasData: boolean; description: string };
    onMigrateLegacy?: () => Promise<string> | string;
    onExportLegacy?: () => void;
  }

  export interface CloudWidgetHandle {
    open: () => void;
    refresh: () => void;
    destroy: () => void;
  }

  export function mountCloudAccountWidget(options: CloudWidgetOptions): CloudWidgetHandle;
}

declare module '@atlas-shared/notes-engine.mjs' {
  export interface NotesContainer {
    id: string;
    el: HTMLElement;
  }

  export interface NotesControllerOptions {
    appId: string;
    getDocId: () => string | null;
    getContainers: () => NotesContainer[];
    ignoreSelector?: string;
    onBeforeOpenPopover?: () => void;
    onRequestCloudSetup?: () => void;
  }

  export interface NotesController {
    refresh: (forceReload?: boolean) => Promise<void>;
    reanchor: () => void;
    hasHighlightAtPoint: (x: number, y: number) => boolean;
    isOverlayOpen: () => boolean;
    closeOverlays: () => void;
    destroy: () => void;
  }

  export function createNotesController(options: NotesControllerOptions): NotesController;
}
