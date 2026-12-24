import { render } from "@react-email/components";
import { WelcomeEmail } from "../../components/WelcomeEmail";
import React from "react";
import { EMAIL_LOGO } from "@/app/services/emailLogo";
import { sendMail } from "@/app/services/emailService";
import { PROBLEMS } from "@/app/site";
import { createWebsiteRequest, TooManyRequestsError } from "@/lib/requests";

const BUSINESS_OWNER_EMAIL = "shortestpathc@gmail.com";
const FIELDS = ["name", "email", "company", "teamSize", "problem"] as const;

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const isValid = FIELDS.every((field) => {
    const value = body?.[field];
    return typeof value === "string" && value.trim() !== "" && value.length <= 200;
  });
  // The problem is repeated in the welcome email, so only accept our own options.
  if (!isValid || !PROBLEMS.some(({ label }) => label === body.problem)) {
    return Response.json({ message: "Missing or invalid fields" }, { status: 400 });
  }
  // People never see this field, so only bots fill it in.
  if (body.leaveBlank) {
    console.warn("Ignored a booking that filled in the hidden field");
    return Response.json({ message: "Request received" });
  }
  const [name, email, company, teamSize, problem] = FIELDS.map((field): string => body[field].trim());
  if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)) {
    return Response.json({ message: "Missing or invalid fields" }, { status: 400 });
  }

  // Save first, so a failed email never loses a request.
  let number: number | undefined;
  try {
    number = await createWebsiteRequest({ name, email, company, teamSize, problem });
  } catch (error) {
    if (error instanceof TooManyRequestsError) {
      return Response.json({ message: "Too many requests" }, { status: 429 });
    }
    console.error("Error saving call request:", error);
  }

  const details = `Problem: ${problem}\nName: ${name}\nEmail: ${email}\nCompany: ${company}\nPeople working on this: ${teamSize}`;
  const notify = sendMail({
    to: BUSINESS_OWNER_EMAIL,
    subject: number ? `Call request SP-${number} - Shortest Path` : "Call request (NOT SAVED) - Shortest Path",
    text: number
      ? `${details}\n\nhttps://admin.shortestpath.org/requests/${number}`
      : `${details}\n\nThis request could not be saved to the request desk. Please add it there by hand.`,
  }).then(
    () => true,
    (error) => {
      console.error("Error sending call request:", error);
      return false;
    }
  );

  // The request counts as received if it was saved or emailed.
  if (!number && !(await notify)) {
    return Response.json({ message: "Error sending request" }, { status: 500 });
  }

  // A failed welcome email shouldn't make the visitor submit again.
  const welcome = sendWelcomeEmail(email, problem).catch((error) =>
    console.error("Error sending welcome email:", error)
  );
  await Promise.all([notify, welcome]);

  return Response.json({ message: "Request received" });
}

async function sendWelcomeEmail(email: string, problem: string) {
  const welcomeEmail = React.createElement(WelcomeEmail, {
    problem,
    logoSrc: `cid:${EMAIL_LOGO.cid}`,
  });
  await sendMail({
    to: email,
    subject: "We received your call request",
    text: await render(welcomeEmail, { plainText: true }),
    html: await render(welcomeEmail),
    attachments: [EMAIL_LOGO],
  });
}
