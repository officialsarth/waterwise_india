import { NextResponse } from "next/server";

export const runtime = "nodejs";

function normalizeBaseUrl(raw: string | undefined): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  const withoutTrailingSlash = trimmed.replace(/\/+$/, "");
  if (!/^https?:\/\//i.test(withoutTrailingSlash)) return null;
  return withoutTrailingSlash;
}

export async function POST(req: Request) {
  let payload: unknown;

  try {
    payload = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const backendUrl =
    normalizeBaseUrl(process.env.BACKEND_URL) ??
    normalizeBaseUrl(process.env.NEXT_PUBLIC_API_URL);

  if (!backendUrl) {
    return NextResponse.json(
      {
        error:
          "Backend URL is not configured. Set BACKEND_URL in Vercel Environment Variables.",
      },
      { status: 503 }
    );
  }

  const targetUrl = `${backendUrl}/api/analyze`;

  try {
    const upstream = await fetch(targetUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    const contentType = upstream.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      const data = await upstream.json();
      return NextResponse.json(data, { status: upstream.status });
    }

    const text = await upstream.text();
    return new NextResponse(text, {
      status: upstream.status,
      headers: {
        "Content-Type": contentType || "text/plain; charset=utf-8",
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to reach backend service.";
    return NextResponse.json(
      { error: `Upstream analysis request failed: ${message}` },
      { status: 502 }
    );
  }
}
