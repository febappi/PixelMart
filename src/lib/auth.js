import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { jwt } from "better-auth/plugins";
import { db, mongoClient } from "./db";
import { passwordError } from "./password";

const appURL = (process.env.BETTER_AUTH_URL || "http://localhost:3000").replace(/\/$/, "");
const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

export const auth = betterAuth({
  baseURL: appURL,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [appURL],
  database: mongodbAdapter(db, { client: mongoClient }),
  user: {
    modelName: "users",
    additionalFields: {
      // input: false means these can never be set from sign up or profile requests
      role: { type: "string", defaultValue: "buyer", input: false },
      isBlocked: { type: "boolean", defaultValue: false, input: false },
    },
  },
  emailAndPassword: { enabled: true, minPasswordLength: 6, maxPasswordLength: 64, autoSignIn: true },
  socialProviders: googleEnabled
    ? { google: { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET } }
    : {},
  account: {
    // No email verification in this app (per the brief), so verification never blocks Google joining an account
    accountLinking: { enabled: true, trustedProviders: ["google"], requireLocalEmailVerified: false },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  hooks: {
    // The brief's password strength rule, enforced on the server as well as in the form
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-up/email") {
        const error = passwordError(ctx.body?.password || "");
        if (error) throw new APIError("BAD_REQUEST", { message: error });
      }
    }),
  },
  databaseHooks: {
    user: {
      create: {
        // Every new account is a buyer, by email or Google. Seller comes only from an approved
        // application and admin only from the create-admin script.
        before: async (user) => ({ data: { ...user, emailVerified: true, role: "buyer", isBlocked: false } }),
      },
    },
    session: {
      create: {
        // Blocked users cannot start a new session
        before: async (session, ctx) => {
          const user = await ctx?.context.internalAdapter.findUserById(session.userId);
          if (user?.isBlocked) {
            throw new APIError("FORBIDDEN", { message: "Your account has been blocked. Please contact support." });
          }
        },
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        issuer: appURL,
        audience: appURL,
        expirationTime: "15m",
        definePayload: ({ user }) => ({ name: user.name, email: user.email, role: user.role }),
      },
    }),
  ],
});

export const isGoogleEnabled = googleEnabled;
