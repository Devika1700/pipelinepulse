export type Project = {
_id: string;
name: string;
repoFullName: string;
createdAt: string;
};
export type WebhookConfig = {
path: string;
secret: string;
events: string[];
contentType: string;
};