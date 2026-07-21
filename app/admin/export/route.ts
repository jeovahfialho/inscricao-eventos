import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getGroupsWithParticipants, getItems } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { error: "Entre com o PIN do organizador para baixar o backup." },
      { status: 401 }
    );
  }

  const [groups, items] = await Promise.all([
    getGroupsWithParticipants(),
    getItems(),
  ]);

  const date = new Date().toISOString().slice(0, 10);
  const body = JSON.stringify(
    { exported_at: new Date().toISOString(), groups, items },
    null,
    2
  );

  return new NextResponse(body, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="festa-julina-backup-${date}.json"`,
    },
  });
}
