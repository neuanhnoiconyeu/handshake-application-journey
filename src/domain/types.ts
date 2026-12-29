import * as z from "zod/mini";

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

const nonEmptyString = z.string().check(z.minLength(1));
export const timestampSchema = z.iso
  .datetime()
  .check(z.refine((value) => Number.isFinite(Date.parse(value))));

export const eventSchema = z.strictObject({
  id: nonEmptyString,
  applicationId: nonEmptyString,
  from: z.optional(stageSchema),
  to: stageSchema,
  occurredAt: timestampSchema,
  source: z.enum(["system", "simulated_employer", "self_reported"]),
  round: z.optional(z.int().check(z.positive())),
  note: z.optional(z.string()),
  scenarioKey: z.optional(nonEmptyString),
});

export const actionSchema = z.strictObject({
  id: nonEmptyString,
  applicationId: nonEmptyString,
  relatedEventId: nonEmptyString,
  kind: z.enum(["assessment", "interview", "offer", "follow_up"]),
  title: nonEmptyString,
  dueAt: z.optional(timestampSchema),
  state: z.enum(["open", "completed", "cancelled"]),
  source: eventSchema.shape.source,
  completedAt: z.optional(timestampSchema),
});

const applicationSchema = z.strictObject({
  id: nonEmptyString,
  employerId: nonEmptyString,
  role: nonEmptyString,
  location: nonEmptyString,
  createdAt: timestampSchema,
  events: z.array(eventSchema).check(z.minLength(1)),
  actions: z.array(actionSchema),
  reminder: z.optional(
    z.strictObject({
      id: nonEmptyString,
      applicationId: nonEmptyString,
      dueAt: timestampSchema,
      state: z.enum(["scheduled", "dismissed", "completed"]),
      createdAt: timestampSchema,
      firedAt: z.optional(timestampSchema),
      source: z.literal("self_reported"),
    }),
  ),
});

const employerSchema = z.strictObject({
  id: nonEmptyString,
  displayName: nonEmptyString,
  initials: nonEmptyString,
  colorToken: nonEmptyString,
});

const notificationSchema = z.strictObject({
  id: nonEmptyString,
  applicationId: nonEmptyString,
  eventId: nonEmptyString,
  category: z.literal("application"),
  title: nonEmptyString,
  detail: nonEmptyString,
  createdAt: timestampSchema,
  readAt: z.optional(timestampSchema),
});

export const snapshotSchema = z.strictObject({
  schemaVersion: z.literal(1),
  applications: z.array(applicationSchema),
  employers: z.array(employerSchema),
  notifications: z.array(notificationSchema),
  processedScenarioKeys: z.array(nonEmptyString),
  demoClock: timestampSchema,
});

export type Stage = z.infer<typeof stageSchema>;
export type StageEvent = z.infer<typeof eventSchema>;
export type Application = z.infer<typeof applicationSchema>;
export type ApplicationAction = z.infer<typeof actionSchema>;
export type Employer = z.infer<typeof employerSchema>;
export type Notification = z.infer<typeof notificationSchema>;
export type Snapshot = z.infer<typeof snapshotSchema>;
