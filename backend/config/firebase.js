// backend/config/firebase.js
// Initialises the Firebase Admin SDK (singleton).
// The Admin SDK is used server-side ONLY to verify Firebase ID tokens that
// were issued to the client after successful phone OTP verification.
//
// Required env vars:
//   FIREBASE_PROJECT_ID       — from google-services.json project_id
//   FIREBASE_CLIENT_EMAIL     — from your Firebase service-account JSON
//   FIREBASE_PRIVATE_KEY      — from your Firebase service-account JSON
//
// If those vars are absent (e.g. local dev without a service account) the SDK
// is initialised with Application Default Credentials (ADC) instead, which
// works when the Firebase CLI is logged in or running on GCP infrastructure.

import admin from "firebase-admin";
import logger from "./logger.js";

let firebaseApp;

const initFirebase = () => {
  if (admin.apps.length > 0) return admin.apps[0];

  const { FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY } =
    process.env;

  if (FIREBASE_PROJECT_ID && FIREBASE_CLIENT_EMAIL && FIREBASE_PRIVATE_KEY) {
    firebaseApp = admin.initializeApp({
      credential: admin.credential.cert({
        projectId: FIREBASE_PROJECT_ID,
        clientEmail: FIREBASE_CLIENT_EMAIL,
        // Newlines are escaped when stored in .env – restore them here
        privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
      }),
      projectId: FIREBASE_PROJECT_ID,
    });
    logger.info(
      "Firebase Admin SDK initialised with service-account credentials",
    );
  } else {
    // Fallback: application-default credentials (e.g. Firebase emulator / ADC)
    firebaseApp = admin.initializeApp({
      projectId: process.env.FIREBASE_PROJECT_ID || "wave-bfc18",
    });
    logger.warn(
      "Firebase Admin SDK initialised with application-default credentials " +
        "(FIREBASE_CLIENT_EMAIL / FIREBASE_PRIVATE_KEY not set)",
    );
  }

  return firebaseApp;
};

export const firebaseAdmin = initFirebase();
export default admin;
