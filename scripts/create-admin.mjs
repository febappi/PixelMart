// Creates the PixelMart admin account, or promotes an existing account with the same email to admin.
// Run with: npm run create-admin   (reads ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD from .env.local)
// There is no admin option on the website; this script is the only way to make one.
import { MongoClient } from "mongodb";
import { hashPassword } from "better-auth/crypto";

const { MONGODB_URI, DB_NAME = "pixelmart", ADMIN_NAME = "PixelMart Admin", ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

if (!MONGODB_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error("Set MONGODB_URI, ADMIN_EMAIL and ADMIN_PASSWORD in .env.local first.");
  process.exit(1);
}
if (ADMIN_PASSWORD.length < 6 || !/[A-Z]/.test(ADMIN_PASSWORD) || !/[a-z]/.test(ADMIN_PASSWORD)) {
  console.error("ADMIN_PASSWORD needs 6+ characters with an uppercase and a lowercase letter.");
  process.exit(1);
}

const client = new MongoClient(MONGODB_URI);
try {
  await client.connect();
  const db = client.db(DB_NAME);
  const users = db.collection("users");
  const accounts = db.collection("account");
  const email = ADMIN_EMAIL.trim().toLowerCase();
  const now = new Date();

  const existing = await users.findOne({ email });
  if (existing) {
    await users.updateOne({ _id: existing._id }, { $set: { role: "admin", isBlocked: false, emailVerified: true, updatedAt: now } });
    const hasPassword = await accounts.findOne({ userId: existing._id, providerId: "credential" });
    if (!hasPassword) {
      await accounts.insertOne({ accountId: String(existing._id), providerId: "credential", userId: existing._id, password: await hashPassword(ADMIN_PASSWORD), createdAt: now, updatedAt: now });
      console.log(`${email} is now an admin and can log in with ADMIN_PASSWORD.`);
    } else {
      console.log(`${email} is now an admin. Its existing password was not changed.`);
    }
  } else {
    const { insertedId } = await users.insertOne({
      name: ADMIN_NAME,
      email,
      emailVerified: true,
      image: null,
      role: "admin",
      isBlocked: false,
      createdAt: now,
      updatedAt: now,
    });
    await accounts.insertOne({ accountId: String(insertedId), providerId: "credential", userId: insertedId, password: await hashPassword(ADMIN_PASSWORD), createdAt: now, updatedAt: now });
    console.log(`Admin account created for ${email}.`);
  }
} catch (error) {
  console.error("Could not create the admin:", error.message);
  process.exitCode = 1;
} finally {
  await client.close();
}
