import { Schema, model, InferSchemaType } from 'mongoose';
export const RUN_STATUSES = ['queued'
,
'in_progress'
,
'success'
,
'failure'
,
'cancelled'] as const;
export type RunStatus = (typeof RUN_STATUSES)[number];
const runSchema = new Schema(
{
project: { type: Schema.Types.ObjectId, ref: 'Project'
, required: true },
runNumber: { type: Number, required: true },
workflowName: { type: String, required: true, trim: true },
branch: { type: String, required: true, trim: true },
commitSha: { type: String, required: true, minlength: 7, maxlength: 40 },
commitMessage: { type: String, default: '' },
actor: { type: String, default: 'unknown' },
status: { type: String, enum: RUN_STATUSES, required: true, default:
'queued' },
startedAt: { type: Date, required: true },
completedAt: { type: Date },
durationMs: { type: Number, min: 0 },
// Fields that come from GitHub
githubRunId: { type: Number },
runAttempt: { type: Number, default: 1 },
htmlUrl: { type: String },
githubUpdatedAt: { type: Date },
},
{ timestamps: true },
);
// "This project's runs, newest first"
runSchema.index({ project: 1, startedAt: -1 });
// One run per GitHub run id inside a project. The partial filter lets the older
// seeded runs (which have no githubRunId) coexist without clashing.
runSchema.index(
{ project: 1, githubRunId: 1 },
{ unique: true, partialFilterExpression: { githubRunId: { $type: 'number' }
} },
);
export type RunDoc = InferSchemaType<typeof runSchema>;
export const Run = model('Run'
, runSchema);