// ============================================
// VibeCheckr — Polar Webhook Handler
// ============================================
// Receives payment confirmation events from Polar.
// Validates webhook signature and credits tokens/VIP to the user's Firestore account.

import { NextRequest, NextResponse } from "next/server";
import {
  validateEvent,
  WebhookVerificationError,
} from "@polar-sh/sdk/webhooks";
import { adminDb } from "@/lib/firebase-admin";
import {
  getPackageIdFromPolarProduct,
  TOKEN_AMOUNTS,
  VIP_DURATIONS,
} from "@/lib/polar";

export async function POST(req: NextRequest) {
  try {
    console.log("[Polar Webhook] === NEW WEBHOOK RECEIVED ===");
    
    // ─── Read raw body for signature verification ───
    const body = await req.text();
    const webhookSecret = process.env.POLAR_WEBHOOK_SECRET;

    if (!webhookSecret) {
      console.error("[Polar Webhook] CRITICAL: POLAR_WEBHOOK_SECRET is not set.");
      return NextResponse.json(
        { error: "Webhook not configured" },
        { status: 500 }
      );
    }

    if (!adminDb) {
      console.error("[Polar Webhook] CRITICAL: Firebase Admin DB is not initialized.");
      return NextResponse.json(
        { error: "Backend not configured" },
        { status: 500 }
      );
    }

    // ─── Verify webhook signature ───
    let event: ReturnType<typeof validateEvent>;
    try {
      console.log("[Polar Webhook] Validating signature...");
      event = validateEvent(
        body,
        Object.fromEntries(req.headers.entries()),
        webhookSecret
      );
      console.log("[Polar Webhook] Signature validated successfully.");
    } catch (err) {
      if (err instanceof WebhookVerificationError) {
        console.warn("[Polar Webhook] Signature verification failed:", err.message);
        return NextResponse.json(
          { error: "Invalid webhook signature" },
          { status: 403 }
        );
      }
      throw err;
    }

    // ─── Handle events ───
    const eventType = event.type;
    console.log(`[Polar Webhook] Processing event type: ${eventType}`);

    if (eventType === "checkout.updated") {
      const checkout = event.data;
      console.log(`[Polar Webhook] Checkout ID: ${checkout.id}, Status: ${checkout.status}`);
      
      if (checkout.status !== "succeeded") {
        console.log(`[Polar Webhook] Checkout status is not 'succeeded' (it is ${checkout.status}). Ignoring for now.`);
        return NextResponse.json({ received: true });
      }

      const metadata = checkout.metadata as Record<string, string> | undefined;
      const userId = metadata?.userId;
      const packageId = metadata?.packageId;

      console.log(`[Polar Webhook] Extracted metadata -> userId: ${userId}, packageId: ${packageId}`);

      if (!userId) {
        console.warn("[Polar Webhook] Missing userId in checkout metadata.");
        return NextResponse.json({ received: true });
      }

      if (packageId) {
        console.log(`[Polar Webhook] Using packageId from metadata: ${packageId}`);
        await creditUser(userId, packageId, checkout.id);
      } else {
        const productId = checkout.productId;
        console.log(`[Polar Webhook] No packageId in metadata. Attempting to resolve productId: ${productId}`);
        if (productId) {
          const resolvedPkgId = getPackageIdFromPolarProduct(productId);
          if (resolvedPkgId) {
            console.log(`[Polar Webhook] Successfully resolved productId to packageId: ${resolvedPkgId}`);
            await creditUser(userId, resolvedPkgId, checkout.id);
          } else {
            console.warn(`[Polar Webhook] Failed to resolve productId ${productId} to any internal package.`);
          }
        } else {
          console.warn("[Polar Webhook] No packageId in metadata and no productId in checkout data.");
        }
      }
    } else if (eventType === "order.created") {
      const order = event.data;
      const metadata = order.metadata as Record<string, string> | undefined;
      const userId = metadata?.userId;
      const packageId = metadata?.packageId;
      const productId = order.productId;

      console.log(`[Polar Webhook] Order ID: ${order.id}. Extracted metadata -> userId: ${userId}, packageId: ${packageId}, productId: ${productId}`);

      if (!userId) {
        console.warn("[Polar Webhook] Missing userId in order metadata.");
        return NextResponse.json({ received: true });
      }

      const resolvedPkgId = packageId || (productId ? getPackageIdFromPolarProduct(productId) : null);
      console.log(`[Polar Webhook] Final resolved packageId to credit: ${resolvedPkgId}`);

      if (resolvedPkgId) {
        await creditUser(userId, resolvedPkgId, order.id);
      } else {
        console.warn(`[Polar Webhook] Could not resolve package ID for this order. Nothing was credited.`);
      }
    } else {
      console.log(`[Polar Webhook] Unhandled event type: ${eventType}. Acknowledging without action.`);
    }

    console.log("[Polar Webhook] === WEBHOOK PROCESSED SUCCESSFULLY ===");
    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error("[Polar Webhook] FATAL ERROR IN WEBHOOK HANDLER:", error);
    return NextResponse.json(
      { error: "Webhook processing failed internally", details: error?.message },
      { status: 500 }
    );
  }
}

// ─── Helper: Credit tokens or VIP to user and log transaction ───
async function creditUser(userId: string, packageId: string, transactionId: string) {
  if (!adminDb) {
    throw new Error("Admin DB is not initialized inside creditUser function.");
  }

  console.log(`[Polar Webhook] ---> Starting creditUser logic for User: ${userId}, Package: ${packageId}, TxID: ${transactionId}`);
  
  const db = adminDb;
  const paymentRef = db.collection("processed_payments").doc(transactionId);
  const userRef = db.collection("users").doc(userId);

  try {
    if (!TOKEN_AMOUNTS[packageId] && !VIP_DURATIONS[packageId]) {
      throw new Error(`[Polar Webhook] Unrecognized packageId: ${packageId}. It does not exist in TOKEN_AMOUNTS or VIP_DURATIONS.`);
    }

    const result = await db.runTransaction(async (tx) => {
      // 1. Atomic Idempotency Check
      const paymentDoc = await tx.get(paymentRef);
      if (paymentDoc.exists) {
        return { alreadyProcessed: true, packageType: "", tokensAdded: 0, vipDaysAdded: 0, newExpiryIso: "" };
      }

      const userDoc = await tx.get(userRef);
      const userData = userDoc.exists ? userDoc.data() : undefined;

      let packageType = "";
      let tokensAdded = 0;
      let vipDaysAdded = 0;
      let newExpiryIso = "";

      if (TOKEN_AMOUNTS[packageId]) {
        packageType = "token";
        const currentBalance = typeof userData?.token_balance === "number" ? userData.token_balance : 0;

        if (packageId === "token_welcome") {
          tokensAdded = userData?.welcomeOfferClaimed === true
            ? TOKEN_AMOUNTS.token_rookie
            : TOKEN_AMOUNTS.token_welcome;

          tx.set(
            userRef,
            {
              token_balance: currentBalance + tokensAdded,
              welcomeOfferClaimed: true,
            },
            { merge: true }
          );
        } else {
          tokensAdded = TOKEN_AMOUNTS[packageId];

          tx.set(
            userRef,
            { token_balance: currentBalance + tokensAdded },
            { merge: true }
          );
        }
      } else if (VIP_DURATIONS[packageId]) {
        packageType = "vip";
        vipDaysAdded = VIP_DURATIONS[packageId];
        const now = new Date();
        let currentExpiry = now;

        if (userData?.vipExpiry) {
          const existingDate = typeof userData.vipExpiry.toDate === "function"
            ? userData.vipExpiry.toDate()
            : new Date(userData.vipExpiry);
          if (existingDate > now) {
            currentExpiry = existingDate;
          }
        }

        const newExpiry = new Date(currentExpiry.getTime() + vipDaysAdded * 24 * 60 * 60 * 1000);
        newExpiryIso = newExpiry.toISOString();

        tx.set(
          userRef,
          { vipExpiry: newExpiryIso },
          { merge: true }
        );
      }

      // 3. Atomic Receipt Write
      tx.set(paymentRef, {
        firebaseUid: userId,
        fulfilledAt: new Date().toISOString(),
        packageId: packageId,
        metadata: {
          firebaseUid: userId,
          packageId: packageId,
          packageType: packageType,
          tokens: tokensAdded,
          vipDays: vipDaysAdded,
        },
      });

      return { alreadyProcessed: false, packageType, tokensAdded, vipDaysAdded, newExpiryIso };
    });

    if (result.alreadyProcessed) {
      console.log(`[Polar Webhook] ⚠️ Transaction ${transactionId} has already been processed. Skipping.`);
      return;
    }

    if (result.packageType === "token") {
      console.log(`[Polar Webhook] ✅ SUCCESS: Credited ${result.tokensAdded} tokens to user ${userId}`);
    } else {
      console.log(`[Polar Webhook] ✅ SUCCESS: VIP activated for user ${userId} until ${result.newExpiryIso}`);
    }
    console.log(`[Polar Webhook] ✅ Receipt saved atomically.`);

  } catch (err: any) {
    console.error(`[Polar Webhook] ❌ FIREBASE WRITE FAILED for transaction ${transactionId}:`, err);
    throw err; // Re-throw to ensure the main webhook handler catches it and returns a 500
  }
}
