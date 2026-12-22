const { initializeApp, cert, getApps } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const secret = process.env.ADMIN_SETUP_SECRET;
  const supplied = req.headers["x-setup-secret"];

  if (!secret || supplied !== secret) {
    return res.status(403).json({ error: "Unauthorized" });
  }

  try {
    const serviceAccount = JSON.parse(
      process.env.FIREBASE_SERVICE_ACCOUNT
    );

    const app = getApps().length
      ? getApps()[0]
      : initializeApp({ credential: cert(serviceAccount) });

    const auth = getAuth(app);

    const user = await auth.getUserByEmail(
      "thesciencecatalyst2026@gmail.com"
    );

    await auth.setCustomUserClaims(user.uid, { admin: true });

    return res.status(200).json({
      success: true,
      message: "Administrator claim assigned."
    });
  } catch (error) {
    return res.status(500).json({ error: "Setup failed." });
  }
};
