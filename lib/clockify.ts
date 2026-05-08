const BASE_URL = "https://api.clockify.me/api/v1";

async function clockifyFetch<T>(path: string): Promise<T> {
  const apiKey = process.env.CLOCKIFY_API_KEY;
  if (!apiKey) {
    throw new Error("CLOCKIFY_API_KEY is not set");
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    headers: {
      "X-Api-Key": apiKey,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Clockify API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

export interface ClockifyUser {
  id: string;
  name: string;
  email: string;
  defaultWorkspace: string;
}

export interface ClockifyWorkspace {
  id: string;
  name: string;
}

export interface ClockifyClient {
  id: string;
  name: string;
  workspaceId: string;
}

export interface ClockifyProject {
  id: string;
  name: string;
  clientId: string;
  clientName?: string;
  workspaceId: string;
  hourlyRate?: {
    amount: number;
    currency: string;
  };
}

export interface ClockifyTimeInterval {
  start: string;
  end: string;
  duration: string;
}

export interface ClockifyTimeEntry {
  id: string;
  description: string;
  projectId: string;
  timeInterval: ClockifyTimeInterval;
  workspaceId: string;
}

export async function getUser(): Promise<ClockifyUser> {
  return clockifyFetch<ClockifyUser>("/user");
}

export async function getWorkspace(): Promise<{ workspaceId: string; userId: string }> {
  const user = await getUser();
  return {
    workspaceId: user.defaultWorkspace,
    userId: user.id,
  };
}

export async function getClients(workspaceId: string): Promise<ClockifyClient[]> {
  return clockifyFetch<ClockifyClient[]>(`/workspaces/${workspaceId}/clients`);
}

export async function getProjects(
  workspaceId: string,
  clientId?: string
): Promise<ClockifyProject[]> {
  const params = clientId ? `?clientId=${clientId}` : "";
  return clockifyFetch<ClockifyProject[]>(
    `/workspaces/${workspaceId}/projects${params}`
  );
}

export async function getTimeEntries(
  workspaceId: string,
  userId: string,
  start: string,
  end: string
): Promise<ClockifyTimeEntry[]> {
  const params = new URLSearchParams({
    start,
    end,
    "page-size": "500",
  });
  return clockifyFetch<ClockifyTimeEntry[]>(
    `/workspaces/${workspaceId}/user/${userId}/time-entries?${params}`
  );
}

// Parse ISO 8601 duration (PT1H30M) to seconds
export function parseDuration(duration: string): number {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  const hours = parseInt(match[1] || "0", 10);
  const minutes = parseInt(match[2] || "0", 10);
  const seconds = parseInt(match[3] || "0", 10);
  return hours * 3600 + minutes * 60 + seconds;
}

// Format seconds to Danish duration format: "2t 30m"
export function formatDuration(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}t`;
  return `${hours}t ${minutes}m`;
}
