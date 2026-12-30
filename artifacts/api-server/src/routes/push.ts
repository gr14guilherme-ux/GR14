import { Router, type IRouter, type Request, type Response } from "express";
import webpush from "web-push";
import { getFirestore } from "firebase-admin/firestore";
import { logger } from "../lib/logger";

const router: IRouter = Router();

const VAPID_PUBLIC_KEY = process.env["VAPID_PUBLIC_KEY"] ?? "";
const VAPID_PRIVATE_KEY = process.env["VAPID_PRIVATE_KEY"] ?? "";
const VAPID_SUBJECT = process.env["VAPID_SUBJECT"] ?? "mailto:gr14app@gr14.app";

const MESSAGES = [
  "Tu rutina acaba de preguntar por ti. Está preocupada.",
  "No soy tu madre pero no me hagas repetírtelo 2 veces.",
  "Estoy intentando ayudarte. Tú tampoco lo estás poniendo fácil.",
  "He calculado tus excusas. Ninguna era válida.",
  "Las pesas siguen donde las dejaste. Qué educadas.",
  "Hoy no hace falta hacerlo perfecto. Solo hacerlo.",
  "Un entrenamiento malo sigue siendo mejor que ninguno.",
  "¿Entrenas o seguimos coleccionando excusas?",
];

let vapidConfigured = false;

function ensureVapid() {
  if (vapidConfigured) return true;
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
    logger.warn("VAPID keys not set — push notifications disabled");
    return false;
  }
  webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
  vapidConfigured = true;
  return true;
}

// Save or update push subscription for a user
router.post("/push/subscribe", async (req: Request, res: Response): Promise<void> => {
  const { uid, subscription } = req.body as {
    uid: string;
    subscription: webpush.PushSubscription;
  };

  if (!uid || !subscription?.endpoint) {
    res.status(400).json({ error: "uid and subscription are required" });
    return;
  }

  try {
    await getFirestore().collection("users").doc(uid).update({
      pushSubscription: subscription,
    });
    req.log.info({ uid }, "Push subscription saved");
    res.json({ ok: true });
  } catch (err) {
    req.log.error({ err }, "Failed to save push subscription");
    res.status(500).json({ error: "Failed to save subscription" });
  }
});

// Remove push subscription for a user
router.post("/push/unsubscribe", async (req: Request, res: Response): Promise<void> => {
  const { uid } = req.body as { uid: string };

  if (!uid) {
    res.status(400).json({ error: "uid is required" });
    return;
  }

  try {
    await getFirestore().collection("users").doc(uid).update({
      pushSubscription: null,
    });
    req.log.info({ uid }, "Push subscription removed");
    res.json({ ok: true });
  } catch (err) {
    req.log.error({ err }, "Failed to remove push subscription");
    res.status(500).json({ error: "Failed to remove subscription" });
  }
});

// Send daily push to all subscribed clients
export async function sendDailyPush() {
  if (!ensureVapid()) return;

  const dayOfYear = getDayOfYear();
  const message = MESSAGES[dayOfYear % MESSAGES.length];

  try {
    const snapshot = await getFirestore()
      .collection("users")
      .where("role", "==", "client")
      .get();

    const sends: Promise<void>[] = [];

    for (const doc of snapshot.docs) {
      const data = doc.data();
      const sub = data["pushSubscription"] as webpush.PushSubscription | null | undefined;
      if (!sub?.endpoint) continue;

      const payload = JSON.stringify({ title: "GR14 💪", body: message });

      sends.push(
        webpush
          .sendNotification(sub, payload)
          .then(() => {
            logger.info({ uid: doc.id }, "Push sent");
          })
          .catch(async (err: unknown) => {
            const status = (err as { statusCode?: number }).statusCode;
            if (status === 410 || status === 404) {
              // Subscription expired — clean it up
              await getFirestore().collection("users").doc(doc.id).update({
                pushSubscription: null,
              });
              logger.info({ uid: doc.id }, "Removed expired push subscription");
            } else {
              logger.error({ err, uid: doc.id }, "Push send failed");
            }
          })
      );
    }

    await Promise.all(sends);
    logger.info({ count: sends.length, message }, "Daily push batch complete");
  } catch (err) {
    logger.error({ err }, "Daily push batch failed");
  }
}

function getDayOfYear(): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor(diff / oneDay);
}

export default router;
