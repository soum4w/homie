import { NextRequest, NextResponse } from "next/server";
import { cleanupExpiredMessages } from "@/lib/queries/user";

export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    return NextResponse.json(
      { error: "CRON_SECRET is not configured." },
      { status: 500 }
    );
  }

  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const deletedCount = await cleanupExpiredMessages();
    return NextResponse.json({ ok: true, deletedCount });
  } catch (err) {
    console.error("Message cleanup error:", err);
    return NextResponse.json(
      { error: "Failed to clean up expired messages." },
      { status: 500 }
    );
  }
}
