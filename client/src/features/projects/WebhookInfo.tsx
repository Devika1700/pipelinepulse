import { useEffect, useState } from "react";
import { useWebhookConfig } from "./useWebhookConfig";
function CopyField({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  // Reset the "Copied" label after 1.5 seconds. The cleanup stops the timer if we unmount first.
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(id);
  }, [copied]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      // Clipboard access can be blocked. The value is still visible to copy
      // by hand.
    }
  }
  return (
    <div>
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <div className="mt-1 flex gap-2">
        <input
          readOnly
          value={value}
          onFocus={(event) => event.target.select()}
          className="w-full rounded-md border border-slate-300 bg-white px-3
py-1.5 font-mono text-xs"
        />
        <button
          type="button"
          onClick={copy}
          className="rounded-md border border-slate-300 bg-white px-3 py-1.5
text-xs font-medium hover:bg-slate-50"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}
export function WebhookInfo({ projectId }: { projectId: string }) {
  const { data, isLoading, isError } = useWebhookConfig(projectId);
  if (isLoading) {
    return <p className="text-sm text-slate-500">Loading webhook settings…</p>;
  }
  if (isError || !data) {
    return (
      <p className="text-sm text-red-600">
        Couldn't load the webhook settings.
      </p>
    );
  }
  return (
    <div className="space-y-3 text-sm">
      <p className="font-medium">Connect GitHub to this project</p>
      <ol className="list-decimal space-y-1 pl-5 text-slate-600">
        <li>
          In your repository on GitHub, open{" "}
          <b>Settings, then Webhooks, then Add webhook</b>.
        </li>
        <li>
          Set <b>Payload URL</b> to your public address. While developing, that
          is your smee.io URL.
        </li>
        <li>
          Set <b>Content type</b> to <code>application/json</code> and paste the
          secret below.
        </li>
        <li>
          Choose <b>Let me select individual events</b> and tick only
          <b>Workflow runs</b>.
        </li>
      </ol>
      <CopyField label="Path your server listens on" value={data.path} />
      <CopyField label="Secret" value={data.secret} />
    </div>
  );
}
