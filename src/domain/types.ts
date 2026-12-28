import { z } from "zod";

export const stageSchema = z.enum([
  "SAVED",
  "APPLIED",
  "REVIEW",
  "ASSESSMENT",
  "INTERVIEW",
  "OFFER",
  "HIRED",
  "REJECTED",
  "OFFER_DECLINED",
  "WITHDRAWN",
]);

const identifier = z.string().min(1);
export const timestampSchema = z.iso.datetime().refine((value) => {
  const date = new Date(value);
  return Number.isFinite(date.getTime());
});

export const eventSchema = z.strictObject({
  id: identifier,
  applicationId: identifier,
  from: stageSchema.optional(),
  to: stageSchema,
  occurredAt: timestampSchema,
  source: z.enum(["system", "simulated_employer", "self_reported"]),
  round: z.number().int().positive().optional(),
  note: z.string().optional(),
  scenarioKey: identifier.optional(),
});

export const actionSchema = z.strictObject({
  id: identifier,
  applicationId: identifier,
  relatedEventId: identifier,
  kind: z.enum(["assessment", "interview", "offer", "follow_up"]),
  title: z.string().min(1),
  dueAt: timestampSchema.optional(),
  state: z.enum(["open", "completed", "cancelled"]),
  source: eventSchema.shape.source,
  completedAt: timestampSchema.optional(),
});

const applicationSchema = z.strictObject({
  id: identifier,
  employerId: identifier,
  role: z.string().min(1),
  location: z.string().min(1),
  createdAt: timestampSchema,
  events: z.array(eventSchema).nonempty(),
  actions: z.array(actionSchema),
  reminder: z
    .strictObject({
      id: identifier,
      applicationId: identifier,
      dueAt: timestampSchema,
      state: z.enum(["scheduled", "dismissed", "completed"]),
      createdAt: timestampSchema,
      firedAt: timestampSchema.optional(),
      source: z.literal("self_reported"),
    })
    .optional(),
});

const employerSchema = z.strictObject({
  id: identifier,
  displayName: z.string().min(1),
  initials: z.string().min(1),
  colorToken: z.string().min(1),
});

const notificationSchema = z.strictObject({
  id: identifier,
  applicationId: identifier,
  eventId: identifier,
  category: z.literal("application"),
  title: z.string().min(1),
  detail: z.string().min(1),
  createdAt: timestampSchema,
  readAt: timestampSchema.optional(),
});

export const snapshotSchema = z.strictObject({
  schemaVersion: z.literal(1),
  applications: z.array(applicationSchema),
  employers: z.array(employerSchema),
  notifications: z.array(notificationSchema),
  processedScenarioKeys: z.array(identifier),
  demoClock: timestampSchema,
});

export type Stage = z.infer<typeof stageSchema>;
export type StageEvent = z.infer<typeof eventSchema>;
export type Application = z.infer<typeof applicationSchema>;
export type ApplicationAction = z.infer<typeof actionSchema>;
export type Employer = z.infer<typeof employerSchema>;
export type Notification = z.infer<typeof notificationSchema>;
export type Snapshot = z.infer<typeof snapshotSchema>;
