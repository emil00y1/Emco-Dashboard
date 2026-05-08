import { NextResponse } from "next/server";
import { getClients, getWorkspace } from "@/lib/clockify";

export async function GET() {
  try {
    const { workspaceId } = await getWorkspace();
    const clients = await getClients(workspaceId);
    return NextResponse.json(clients);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch clients" },
      { status: 500 }
    );
  }
}
