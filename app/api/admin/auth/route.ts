import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { passcode?: string };
    const expected = process.env.ADMIN_PASSCODE || "tapto2026";
    if (body.passcode && body.passcode === expected) {
      return NextResponse.json({ authenticated: true });
    }
    return NextResponse.json(
      { authenticated: false, error: "Invalid passcode." },
      { status: 401 }
    );
  } catch {
    return NextResponse.json(
      { authenticated: false, error: "Invalid request body." },
      { status: 400 }
    );
  }
}
