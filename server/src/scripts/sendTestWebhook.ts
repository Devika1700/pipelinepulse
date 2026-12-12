import crypto from "crypto";
const API_URL = process.env.API_URL ?? "http://localhost:5001";
const [projectId, secret, repo, scenario = "success", runIdArg] =
  process.argv.slice(2);
if (!projectId || !secret || !repo) {
  console.error(
    "Usage: npm run webhook:test -- <projectId> <secret><owner/repo> [scenario] [runId]",
  );
  console.error(
    "Scenarios: in_progress, success, failure, cancelled, badsignature",
  );
  process.exit(1);
}
const runId = runIdArg
  ? Number(runIdArg)
  : Math.floor(Math.random() * 1_000_000_000);
async function main() {
  const startedAt = new Date(Date.now() - 4 * 60 * 1000);
  const inProgress = scenario === "in_progress";
  const conclusion = inProgress
    ? null
    : scenario === "bad-signature"
      ? "success"
      : scenario;
  const payload = {
    action: inProgress ? "in_progress" : "completed",
    workflow_run: {
      id: runId,
      name: "CI",
      head_branch: "main",
      head_sha: crypto.createHash("sha1").update(String(runId)).digest("hex"),
      run_number: 1000 + (runId % 1000),
      run_attempt: 1,
      status: inProgress ? "in_progress" : "completed",
      conclusion,
      created_at: startedAt.toISOString(),
      run_started_at: startedAt.toISOString(),
      updated_at: (inProgress
        ? new Date(startedAt.getTime() + 30 * 1000)
        : new Date()
      ).toISOString(),
      html_url: `https://github.com/${repo}/actions/runs/${runId}`,
      head_commit: { message: "Simulated commit from the test script" },
      actor: { login: "test-script" },
    },
    repository: { full_name: repo },
  };
  const body = JSON.stringify(payload);
  const signingSecret =
    scenario === "bad-signature" ? "the-wrong-secret" : secret;
  const signature =
    "sha256=" +
    crypto.createHmac("sha256", signingSecret).update(body).digest("hex");
  const response = await fetch(`${API_URL}/api/webhooks/github/${projectId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-GitHub-Event": "workflow_run",
      "X-GitHub-Delivery": crypto.randomUUID(),
      "X-Hub-Signature-256": signature,
    },
    body,
  });
  console.log(
    `runId ${runId} -> HTTP ${response.status}`,
    await response.text(),
  );
}
main().catch((err) => {
  console.error(err);
  process.exit(1);
});
