import { useQuery } from "@tanstack/react-query";
import { fetchWebhookConfig } from "./api";
export function useWebhookConfig(projectId: string) {
  return useQuery({
    queryKey: ["webhook-config", projectId],
    queryFn: () => fetchWebhookConfig(projectId),
  });
}
