import { render } from "@react-email/components";
import { WelcomeEmail } from "../../components/WelcomeEmail";
import React from "react";
import { EMAIL_LOGO } from "@/app/services/emailLogo";
import { sendMail } from "@/app/services/emailService";
import { PROBLEMS } from "@/app/site";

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
  const { name, email, company, teamSize, problem } = body;

  // The request only counts as received if this email goes out.
  try {
    await sendMail({
      to: BUSINESS_OWNER_EMAIL,
      subject: "Call request - Shortest Path",
      text: `Problem: ${problem}\nName: ${name}\nEmail: ${email}\nCompany: ${company}\nPeople working on this: ${teamSize}`,
    });
  } catch (error) {
    console.error("Error sending call request:", error);
    return Response.json({ message: "Error sending email" }, { status: 500 });
  }

  // A failed welcome email shouldn't make the visitor submit again.
  try {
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
  } catch (error) {
    console.error("Error sending welcome email:", error);
  }

  return Response.json({ message: "Email sent successfully" });
}
