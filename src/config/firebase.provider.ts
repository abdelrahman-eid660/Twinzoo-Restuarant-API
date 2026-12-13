import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';
import { initializeApp, getApps, getApp, cert, App } from 'firebase-admin/app';

const filePath = resolve(process.cwd(),'src/config/twinzo-15ebc-firebase-adminsdk-fbsvc-5e8a193f26.json');

if (!existsSync(filePath)) {
  throw new Error(`Firebase service account file not found at: ${filePath}`);
}

const serviceAccount = JSON.parse(readFileSync(filePath, 'utf8'));

export const firebaseApp: App = getApps().length > 0  ? getApp()  : initializeApp({credential: cert(serviceAccount),});