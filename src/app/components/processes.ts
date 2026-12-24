// Made-up numbers for the interactive example on the home page.
export type Tool = "Automation" | "AI pipeline" | "Person";

export interface Task {
  name: string;
  hours: number;
  hoursAfter: number;
  tool: Tool;
  rule: string;
}

export interface Process {
  tab: string;
  title: string;
  steps: { name: string; hours: number }[];
  /** Name of the slowest step. The task hours add up to its hours. */
  bottleneck: string;
  tasks: Task[];
}

export const PROCESSES: Process[] = [
  {
    tab: "Insurance claims",
    title: "Claims intake",
    steps: [
      { name: "Receive claims", hours: 12 },
      { name: "Set up the file", hours: 46 },
      { name: "Check coverage", hours: 18 },
      { name: "Assign an adjuster", hours: 9 },
      { name: "Reply to the customer", hours: 15 },
      { name: "Report to management", hours: 6 },
    ],
    bottleneck: "Set up the file",
    tasks: [
      { name: "Open emails and attachments", hours: 6, hoursAfter: 1, tool: "Automation", rule: "Every claim arrives in one inbox" },
      { name: "Retype the claim details", hours: 16, hoursAfter: 2, tool: "AI pipeline", rule: "The same 14 fields for every claim" },
      { name: "Match the policy", hours: 8, hoursAfter: 1, tool: "Automation", rule: "Policy number first, then name and date" },
      { name: "Ask for missing documents", hours: 9, hoursAfter: 2, tool: "AI pipeline", rule: "One checklist for each claim type" },
      { name: "Label and file documents", hours: 5, hoursAfter: 1, tool: "Automation", rule: "One naming format, one folder" },
      { name: "Settle unclear claim types", hours: 2, hoursAfter: 2, tool: "Person", rule: "A senior handler decides" },
    ],
  },
  {
    tab: "Shipment delays",
    title: "Dispatch desk",
    steps: [
      { name: "Take in orders", hours: 8 },
      { name: "Plan the loads", hours: 14 },
      { name: "Book carriers", hours: 11 },
      { name: "Chase late loads", hours: 38 },
      { name: "Update customers", hours: 16 },
      { name: "Report delays", hours: 7 },
    ],
    bottleneck: "Chase late loads",
    tasks: [
      { name: "Check carrier portals", hours: 12, hoursAfter: 1, tool: "Automation", rule: "Every load, every 30 minutes" },
      { name: "Ask drivers for updates", hours: 11, hoursAfter: 2, tool: "AI pipeline", rule: "Text first, call after 20 minutes" },
      { name: "Update the tracking sheet", hours: 6, hoursAfter: 1, tool: "Automation", rule: "One status list for all carriers" },
      { name: "Work out new arrival times", hours: 4, hoursAfter: 1, tool: "Automation", rule: "Last location plus drive time" },
      { name: "Rebook missed slots", hours: 3, hoursAfter: 1, tool: "AI pipeline", rule: "Next open slot within 24 hours" },
      { name: "Handle at-risk customers", hours: 2, hoursAfter: 2, tool: "Person", rule: "The account owner makes the call" },
    ],
  },
  {
    tab: "Software onboarding",
    title: "New customer setup",
    steps: [
      { name: "Hand over from sales", hours: 5 },
      { name: "Run the kickoff call", hours: 6 },
      { name: "Clean up customer data", hours: 32 },
      { name: "Configure the account", hours: 12 },
      { name: "Train the users", hours: 14 },
      { name: "Check in after launch", hours: 8 },
    ],
    bottleneck: "Clean up customer data",
    tasks: [
      { name: "Collect the exports", hours: 4, hoursAfter: 1, tool: "Automation", rule: "One upload page, three file types" },
      { name: "Match the columns", hours: 9, hoursAfter: 1, tool: "AI pipeline", rule: "One template with fixed names" },
      { name: "Fix dates and formats", hours: 8, hoursAfter: 1, tool: "Automation", rule: "One format for dates, phones and countries" },
      { name: "Remove duplicates", hours: 5, hoursAfter: 1, tool: "Automation", rule: "Same email means same person" },
      { name: "Load and check", hours: 4, hoursAfter: 1, tool: "Automation", rule: "Row counts must match the export" },
      { name: "Question odd records", hours: 2, hoursAfter: 2, tool: "Person", rule: "The customer confirms, we don't guess" },
    ],
  },
];
