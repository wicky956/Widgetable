import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { AppStateSnapshot } from '../types';

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);

// Explicitly bind provisioned Enterprise Firestore database ID
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionTested = false;
export async function testConnection(): Promise<void> {
  if (connectionTested) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export async function signInWithGoogle() {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutAccount() {
  await signOut(auth);
}

/**
 * Syncs the authenticated user's public profile & isolated private PII doc.
 */
export async function syncUserProfileToFirestore(user: AppStateSnapshot['user']) {
  if (!auth.currentUser || !user.uid) return;
  const uid = auth.currentUser.uid;

  const publicPath = `users/${uid}`;
  try {
    await setDoc(
      doc(db, 'users', uid),
      {
        uid,
        displayName: (user.displayName || 'Friend').slice(0, 60),
        widgetableCode: user.widgetableCode.slice(0, 8),
        statusEmoji: (user.statusEmoji || '🌿').slice(0, 8),
        statusLabel: (user.statusLabel || 'Active').slice(0, 24),
        statusCaption: (user.statusCaption || '').slice(0, 120),
        sleepHours: Math.max(0, Math.min(24, Number(user.sleepHours) || 0)),
        sharingLocation: Boolean(user.permissions.locationAccess),
        sharingSleep: Boolean(user.permissions.sleepDataAccess),
        activeThemeId: (user.activeThemeId || 'wp-papercut').slice(0, 64),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, publicPath);
  }

  const privatePath = `users/${uid}/private/info`;
  try {
    await setDoc(
      doc(db, 'users', uid, 'private', 'info'),
      {
        uid,
        email: (auth.currentUser.email || '').slice(0, 160),
        trackingConsent: Boolean(user.permissions.trackingConsent),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, privatePath);
  }
}

export async function syncMomentToFirestore(
  authorName: string,
  caption: string,
  emoji: string
) {
  if (!auth.currentUser) return;
  const uid = auth.currentUser.uid;
  const id = `mom-${Date.now()}`;
  const path = `moments/${id}`;
  try {
    await setDoc(doc(db, 'moments', id), {
      authorId: uid,
      authorName: authorName.slice(0, 60),
      caption: caption.slice(0, 240),
      emoji: emoji.slice(0, 8),
      likeCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function syncPinToFirestore(
  recipientId: string,
  kind: string,
  text: string,
  emoji: string,
  bgColor: string
) {
  if (!auth.currentUser) return;
  const uid = auth.currentUser.uid;
  const id = `pin-${Date.now()}`;
  const path = `pins/${id}`;
  try {
    await setDoc(doc(db, 'pins', id), {
      authorId: uid,
      recipientId: recipientId.slice(0, 64),
      kind: kind.slice(0, 16),
      text: text.slice(0, 160),
      emoji: emoji.slice(0, 8),
      bgColor: bgColor.slice(0, 16),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
