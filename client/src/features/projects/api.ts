import { api } from "../../lib/api";
import type { Project, WebhookConfig } from "./types";
export async function fetchProjects(): Promise<Project[]> {
  const { data } = await api.get<{ data: Project[] }>("/projects");
  return data.data;
}
export async function createProject(input: {
  name: string;
  repoFullName: string;
}): Promise<Project> {
  const { data } = await api.post<Project>("/projects", input);
  return data;
}
export async function fetchWebhookConfig(
  projectId: string,
): Promise<WebhookConfig> {
  const { data } = await api.get<WebhookConfig>(
    `/projects/${projectId}/webhook`,
  );
  return data;
}
