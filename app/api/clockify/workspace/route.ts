import { NextResponse } from "next/server";
import { getWorkspace } from "@/lib/clockify";

export async function GET() {
  try {
    const workspace = await getWorkspace();
    return NextResponse.json(workspace);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch workspace" },
      { status: 500 }
    );
  }
}
