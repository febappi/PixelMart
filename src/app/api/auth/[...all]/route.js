import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";
import { ensureConnected } from "@/lib/db";

const handler = toNextJsHandler(auth);

export const GET = async (request) => {
  await ensureConnected();
  return handler.GET(request);
};

export const POST = async (request) => {
  await ensureConnected();
  return handler.POST(request);
};
