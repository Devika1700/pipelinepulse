import { useState } from "react";
import type { FormEvent } from "react";
import { getErrorMessage } from "../../lib/errors";
import type { Project } from "./types";
import { useCreateProject } from "./useCreateProject";
const INPUT =
  "mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500";
type NewProjectFormProps = {
  onCreated: (project: Project) => void;
  onCancel: () => void;
};
export function NewProjectForm({ onCreated, onCancel }: NewProjectFormProps) {
  const [name, setName] = useState("");
  const [repo, setRepo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const createProject = useCreateProject();
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    try {
      const project = await createProject.mutateAsync({
        name,
        repoFullName: repo,
      });
      onCreated(project);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }
  return (
    <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
      <label className="block text-sm font-medium">
        Project name
        <input
          className={INPUT}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Pulse Playground"
          required
        />
      </label>
      <label className="block text-sm font-medium">
        GitHub repository (owner/repo)
        <input
          className={INPUT}
          value={repo}
          onChange={(event) => setRepo(event.target.value)}
          placeholder="your-username/pulse-playground"
          required
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-red-600 sm:col-span-2">
          {error}
        </p>
      )}
      <div className="flex gap-2 sm:col-span-2">
        <button
          type="submit"
          disabled={createProject.isPending}
          className="rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium
text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {createProject.isPending ? "Creating…" : "Create project"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-slate-300 bg-white px-3 py-1.5
text-sm font-medium hover:bg-slate-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
