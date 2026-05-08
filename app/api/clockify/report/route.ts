import { NextRequest, NextResponse } from "next/server";
import {
  getWorkspace,
  getProjects,
  getTimeEntries,
  parseDuration,
  type ClockifyProject,
} from "@/lib/clockify";
import { DEFAULT_RATE } from "@/lib/config";

export interface TaskRow {
  description: string;
  totalSeconds: number;
}

export interface ProjectReport {
  projectId: string;
  projectName: string;
  tasks: TaskRow[];
  totalSeconds: number;
}

export interface WeekReport {
  projects: ProjectReport[];
  totalSeconds: number;
  totalCost: number;
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const start = searchParams.get("start");
  const end = searchParams.get("end");
  const clientId = searchParams.get("clientId") || undefined;

  if (!start || !end) {
    return NextResponse.json({ error: "start and end are required" }, { status: 400 });
  }

  try {
    const { workspaceId, userId } = await getWorkspace();

    // Fetch projects (filtered by client if provided)
    const allProjects = await getProjects(workspaceId, clientId);
    const projectMap = new Map<string, ClockifyProject>(
      allProjects.map((p) => [p.id, p])
    );

    // Fetch time entries for the week
    const entries = await getTimeEntries(workspaceId, userId, start, end);

    // Filter to only entries belonging to projects of selected client
    const relevantProjectIds = new Set(allProjects.map((p) => p.id));
    const filtered = clientId
      ? entries.filter((e) => e.projectId && relevantProjectIds.has(e.projectId))
      : entries;

    // Group by project, then by description
    const projectData = new Map<
      string,
      { project: ClockifyProject; tasks: Map<string, number> }
    >();

    for (const entry of filtered) {
      if (!entry.projectId || !entry.timeInterval?.duration) continue;
      const project = projectMap.get(entry.projectId);
      if (!project) continue;

      const seconds = parseDuration(entry.timeInterval.duration);
      if (seconds <= 0) continue;

      const desc = entry.description?.trim() || "No description";

      if (!projectData.has(entry.projectId)) {
        projectData.set(entry.projectId, { project, tasks: new Map() });
      }
      const pd = projectData.get(entry.projectId)!;
      pd.tasks.set(desc, (pd.tasks.get(desc) || 0) + seconds);
    }

    // Build report
    const projects: ProjectReport[] = [];
    let totalSeconds = 0;

    for (const [, { project, tasks }] of projectData) {
      const taskRows: TaskRow[] = [];
      let projectTotal = 0;

      for (const [description, secs] of tasks) {
        taskRows.push({ description, totalSeconds: secs });
        projectTotal += secs;
      }

      // Sort tasks by most time first
      taskRows.sort((a, b) => b.totalSeconds - a.totalSeconds);

      projects.push({
        projectId: project.id,
        projectName: project.name,
        tasks: taskRows,
        totalSeconds: projectTotal,
      });
      totalSeconds += projectTotal;
    }

    // Sort projects by most time first
    projects.sort((a, b) => b.totalSeconds - a.totalSeconds);

    const totalCost = Math.round((totalSeconds / 3600) * DEFAULT_RATE);

    return NextResponse.json({ projects, totalSeconds, totalCost } satisfies WeekReport);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch report" },
      { status: 500 }
    );
  }
}
