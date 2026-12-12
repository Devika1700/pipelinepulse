import { useState } from "react";
import type { ReactNode } from "react";
import { Pagination } from "../components/Pagination";
import { NewProjectForm } from "../features/projects/NewProjectForm";
import type { Project } from "../features/projects/types";
import { useProjects } from "../features/projects/useProjects";
import { WebhookInfo } from "../features/projects/WebhookInfo";
import { RunsTable } from "../features/runs/RunsTable";
import type { RunStatus } from "../features/runs/types";
import { useRuns } from "../features/runs/useRuns";
import { StatsPanel } from '../features/stats/StatsPanel';
const PAGE_SIZE = 10;
const SELECT = "rounded-md border border-slate-300 bg-white px-2 py-1.5 textsm";
const BUTTON =
  "rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm fontmedium hover:bg-slate-50";
function Message({
  children,
  error = false,
}: {
  children: ReactNode;
  error?: boolean;
}) {
  return (
    <p
      className={`px-4 py-10 text-center text-sm ${
        error ? "text-red-600" : "text-slate-500"
      }`}
    >
      {children}
    </p>
  );
}
export default function RunsPage() {
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    null,
  );
  const [status, setStatus] = useState<RunStatus | "">("");
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [showWebhook, setShowWebhook] = useState(false);
  const projects = useProjects();
  const projectId = selectedProjectId ?? projects.data?.[0]?._id;
  const currentProject = projects.data?.find(
    (project) => project._id === projectId,
  );
  const runs = useRuns(projectId, {
    page,
    limit: PAGE_SIZE,
    status: status || undefined,
  });
  const runList = runs.data?.data ?? [];
  const pagination = runs.data?.pagination;
  function handleCreated(project: Project) {
    setSelectedProjectId(project._id);
    setStatus("");
    setPage(1);
    setShowForm(false);
    setShowWebhook(true);
  }
  let content: ReactNode;
  if (projects.isLoading || runs.isLoading) {
    content = <Message>Loading runs…</Message>;
  } else if (projects.isError || runs.isError) {
    content = (
      <Message error>Couldn't load data. Is the server running?</Message>
    );
  } else if (!projects.data?.length) {
    content = (
      <Message>No projects yet. Click Connect repository to add one.</Message>
    );
  } else if (runList.length === 0) {
    content = (
      <Message>
        No runs yet. Push to your repository to see runs appear here.
      </Message>
    );
  } else {
    content = (
      <>
        <RunsTable runs={runList} />
        {pagination && (
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            isFetching={runs.isFetching}
            onPageChange={setPage}
          />
        )}
      </>
    );
  }
  return (
    <div className="space-y-6">
<StatsPanel projectId={projectId} />
    <section className="rounded-xl border border-slate-200 bg-white shadowsm">
      <div
        className="flex flex-wrap items-center justify-between gap-3
border-b border-slate-200 px-4 py-3"
      >
        <div>
          <h1 className="text-base font-semibold">Pipeline runs</h1>
          <p className="text-xs text-slate-500">
            {currentProject?.repoFullName}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {projects.data && projects.data.length > 1 && (
            <select
              className={SELECT}
              value={projectId ?? ""}
              onChange={(event) => {
                setSelectedProjectId(event.target.value);
                setShowWebhook(false);
                setPage(1);
              }}
            >
              {projects.data.map((project) => (
                <option key={project._id} value={project._id}>
                  {project.name}
                </option>
              ))}
            </select>
          )}
          <select
            className={SELECT}
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as RunStatus | "");
              setPage(1);
            }}
          >
            <option value="">All statuses</option>
            <option value="success">Success</option>
            <option value="failure">Failed</option>
            <option value="in_progress">Running</option>
            <option value="queued">Queued</option>
            <option value="cancelled">Cancelled</option>
          </select>
          {projectId && (
            <button
              className={BUTTON}
              onClick={() => setShowWebhook((open) => !open)}
            >
              Webhook settings
            </button>
          )}
          <button
            className={BUTTON}
            onClick={() => setShowForm((open) => !open)}
          >
            Connect repository
          </button>
        </div>
      </div>
      {showForm && (
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-4">
          <NewProjectForm
            onCreated={handleCreated}
            onCancel={() => setShowForm(false)}
          />
        </div>
      )}
      {showWebhook && projectId && (
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-4">
          <WebhookInfo key={projectId} projectId={projectId} />
        </div>
      )}
      {content}
    </section>
    </div>
  );
}
