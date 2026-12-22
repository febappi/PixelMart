import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_SIZE = 5 * 1024 * 1024;

// Images (profile photos, thumbnails, previews) go to ImgBB through this route, so the key stays on the server
export const POST = async (request) => {
  // Signed-in users can upload; guests can upload only from our own register page (same origin)
  const user = await getSessionUser();
  const appOrigin = new URL(process.env.BETTER_AUTH_URL || request.url).origin;
  if (!user && request.headers.get("origin") !== appOrigin) {
    return NextResponse.json({ message: "Please log in to upload images." }, { status: 401 });
  }
  if (user?.isBlocked) return NextResponse.json({ message: "Your account has been blocked." }, { status: 403 });
  if (!process.env.IMGBB_API_KEY) return NextResponse.json({ message: "Image upload is not configured yet. Paste an image link instead." }, { status: 503 });

  const form = await request.formData().catch(() => null);
  const file = form?.get("image");
  if (!file || typeof file === "string") return NextResponse.json({ message: "Please choose an image." }, { status: 400 });
  if (!ALLOWED_TYPES.includes(file.type)) return NextResponse.json({ message: "Use a JPG, PNG, WebP or GIF image." }, { status: 400 });
  if (file.size > MAX_SIZE) return NextResponse.json({ message: "Images can be at most 5 MB." }, { status: 400 });

  const body = new FormData();
  body.append("image", file);
  try {
    const res = await fetch(`https://api.imgbb.com/1/upload?key=${process.env.IMGBB_API_KEY}`, { method: "POST", body });
    const data = await res.json();
    if (!res.ok || !data?.data?.url) throw new Error();
    return NextResponse.json({ url: data.data.display_url || data.data.url });
  } catch {
    return NextResponse.json({ message: "Image upload failed. Please try again." }, { status: 502 });
  }
};
