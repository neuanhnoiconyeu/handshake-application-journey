import type {
  Application,
  ApplicationAction,
  Employer,
  Snapshot,
  Stage,
} from "../domain/types";

export const DEMO_CLOCK = "2027-01-05T15:00:00Z";

type Fixture = {
  id: string;
  company: string;
  initials: string;
  role: string;
  location: string;
  milestones: Stage[];
  task?: Pick<ApplicationAction, "kind" | "title" | "dueAt">;
};

const fixtures: Fixture[] = [
  {
    id: "A1",
    company: "Northstar Labs",
    initials: "NL",
    role: "Software Intern",
    location: "Boston, MA",
    milestones: ["APPLIED", "REVIEW"],
  },
  {
    id: "A2",
    company: "Juniper Forge",
    initials: "JF",
    role: "Platform Intern",
    location: "Remote",
    milestones: ["APPLIED", "ASSESSMENT"],
    task: {
      kind: "assessment",
      title: "Complete online assessment",
      dueAt: "2027-01-07T17:00:00Z",
    },
  },
  {
    id: "A3",
    company: "Lumen Grove",
    initials: "LG",
    role: "Security Intern",
    location: "Chicago, IL",
    milestones: ["APPLIED", "INTERVIEW", "INTERVIEW"],
    task: {
      kind: "interview",
      title: "Prepare for round 2 interview",
      dueAt: "2027-01-09T16:00:00Z",
    },
  },
  {
    id: "A4",
    company: "Parcel Finch",
    initials: "PF",
    role: "Data Intern",
    location: "Austin, TX",
    milestones: ["APPLIED", "OFFER"],
    task: {
      kind: "offer",
      title: "Respond to offer",
      dueAt: "2027-01-12T17:00:00Z",
    },
  },
  {
    id: "A5",
    company: "Cedar Circuit",
    initials: "CC",
    role: "Software Intern",
    location: "Remote",
    milestones: ["APPLIED"],
  },
  {
    id: "A6",
    company: "Meadow Signal",
    initials: "MS",
    role: "QA Intern",
    location: "Raleigh, NC",
    milestones: ["APPLIED", "REJECTED"],
  },
  {
    id: "A7",
    company: "Cloudberry Studio",
    initials: "CS",
    role: "UX Engineering Intern",
    location: "Seattle, WA",
    milestones: ["SAVED"],
  },
  {
    id: "A8",
    company: "Ember Ridge",
    initials: "ER",
    role: "Infrastructure Intern",
    location: "Denver, CO",
    milestones: ["APPLIED", "OFFER", "HIRED"],
  },
];

export function createSeed(): Snapshot {
  const employers: Employer[] = fixtures.map(({ id, company, initials }) => ({
    id: `employer-${id}`,
    displayName: company,
    initials,
    colorToken: "employer-neutral",
  }));

  const applications = fixtures.map<Application>((fixture) => {
    const createdAt = "2027-01-02T15:00:00Z";
    let round = 0;
    const events = fixture.milestones.map<Application["events"][number]>(
      (to, index) => ({
        id: `seed-event-${fixture.id}-${index}`,
        applicationId: fixture.id,
        from: fixture.milestones[index - 1],
        to,
        occurredAt: `2027-01-0${2 + index}T15:00:00Z`,
        source: index === 0 ? "system" : "simulated_employer",
        round: to === "INTERVIEW" ? ++round : undefined,
      }),
    );
    const lastEvent = events.at(-1);
    const actions: ApplicationAction[] =
      fixture.task && lastEvent
        ? [
            {
              ...fixture.task,
              id: `seed-action-${fixture.id}`,
              applicationId: fixture.id,
              relatedEventId: lastEvent.id,
              state: "open",
              source: lastEvent.source,
            },
          ]
        : [];

    return {
      id: fixture.id,
      employerId: `employer-${fixture.id}`,
      role: fixture.role,
      location: fixture.location,
      createdAt,
      events,
      actions,
    };
  });

  return {
    schemaVersion: 1,
    applications,
    employers,
    notifications: [],
    processedScenarioKeys: [],
    demoClock: DEMO_CLOCK,
  };
}
