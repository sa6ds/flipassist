import { NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase-admin";

// Proxies TinyURL so the API key stays on the server.
export async function POST(req: Request) {
  try {
    const { url, token } = await req.json();
    await adminAuth.verifyIdToken(token);

    if (typeof url !== "string" || !url.trim()) {
      return NextResponse.json({ error: "Missing url" }, { status: 400 });
    }

    const response = await fetch("https://api.tinyurl.com/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.TINY_URL_API_KEY}`,
      },
      body: JSON.stringify({ url, domain: "tinyurl.com" }),
    });

    const data = await response.json();
    const tinyUrl = data?.data?.tiny_url;
    if (!response.ok || !tinyUrl) {
      return NextResponse.json(
        { error: "Failed to shorten URL" },
        { status: 502 }
      );
    }

    return NextResponse.json({ url: tinyUrl });
  } catch (error) {
    console.error("Error shortening URL:", error);
    return NextResponse.json(
      { error: "Failed to shorten URL" },
      { status: 500 }
    );
  }
}
