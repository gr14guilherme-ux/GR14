import { Router, type IRouter } from "express";
import { getApps, initializeApp, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { logger } from "../lib/logger";

const router: IRouter = Router();

function initAdmin() {
  if (getApps().length > 0) return;

  const projectId = process.env["FIREBASE_PROJECT_ID"];
  const clientEmail = process.env["FIREBASE_ADMIN_CLIENT_EMAIL"];
  const privateKey = process.env["FIREBASE_ADMIN_PRIVATE_KEY"]?.replace(/\\n/g, "\n");

  if (!projectId || !clientEmail || !privateKey) {
    logger.error("Missing Firebase Admin SDK environment variables");
    return;
  }

  initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
}

initAdmin();

router.post("/auth/register", async (req, res): Promise<void> => {
  const { email, password, name, age, weight, height, goal } = req.body as {
    email: string;
    password: string;
    name: string;
    age?: number | null;
    weight?: number | null;
    height?: number | null;
    goal?: string | null;
  };

  if (!email || !password || !name) {
    res.status(400).json({ error: "email, password, and name are required" });
    return;
  }

  try {
    const userRecord = await getAuth().createUser({
      email,
      password,
      displayName: name,
    });

    await getFirestore().collection("users").doc(userRecord.uid).set({
      name,
      email,
      role: "client",
      age: age ?? null,
      weight: weight ?? null,
      height: height ?? null,
      goal: goal ?? null,
      assignedRoutine: null,
      assignedDiet: null,
      lastActive: FieldValue.serverTimestamp(),
    });

    req.log.info({ uid: userRecord.uid }, "User registered");
    res.status(201).json({ uid: userRecord.uid, email: userRecord.email });
  } catch (err: unknown) {
    req.log.error({ err }, "User registration failed");
    const message = err instanceof Error ? err.message : "Registration failed";
    res.status(400).json({ error: message });
  }
});

router.post("/auth/delete", async (req, res): Promise<void> => {
  const { uid } = req.body as { uid: string };

  if (!uid) {
    res.status(400).json({ error: "uid is required" });
    return;
  }

  try {
    await getAuth().deleteUser(uid);
    await getFirestore().collection("users").doc(uid).delete();

    req.log.info({ uid }, "User deleted");
    res.json({ success: true });
  } catch (err: unknown) {
    req.log.error({ err }, "User deletion failed");
    const message = err instanceof Error ? err.message : "Deletion failed";
    res.status(400).json({ error: message });
  }
});

export default router;
