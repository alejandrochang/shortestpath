import nodemailer, { type SendMailOptions } from "nodemailer";

type Mail = Pick<SendMailOptions, "to" | "subject" | "text" | "html" | "attachments">;

/** Throws when sending fails, so a failed send is never reported as a success. */
export async function sendMail(mail: Mail) {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: { name: "Shortest Path Consulting", address: process.env.GMAIL_USER ?? "" },
    ...mail,
  });
}
