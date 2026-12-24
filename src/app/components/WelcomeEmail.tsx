import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import * as React from "react";
import { SITE } from "../site";

interface WelcomeEmailProps {
  problem: string;
  /** Image address. The sent email uses the attached logo. */
  logoSrc: string;
}

const NEXT_STEPS = [
  { title: "We reply within 24 hours", text: "You'll get an email from us to set a time." },
  { title: "We talk for 30 minutes", text: "Walk us through the process that slows you down." },
  { title: "You get a straight answer", text: "We'll tell you what we would measure first, and whether it's worth fixing." },
];

const INK = "#141414";
const text: React.CSSProperties = { color: INK, fontSize: "16px", lineHeight: "25px", margin: "0 0 16px" };
const link: React.CSSProperties = { color: INK, fontWeight: 600, textDecoration: "underline" };

export function WelcomeEmail({ problem, logoSrc }: WelcomeEmailProps) {
  return (
    <Html lang="en">
      <Head />
      <Preview>We&apos;ll reply within 24 hours to set a time.</Preview>
      <Body style={{ backgroundColor: "#E6E8EA", fontFamily: "Arial, Helvetica, sans-serif", margin: 0, padding: "32px 12px" }}>
        <Container style={{ backgroundColor: "#FFFFFF", maxWidth: "560px" }}>
          <Section style={{ backgroundColor: INK, padding: "24px 32px" }}>
            <Img src={logoSrc} width="43" height="32" alt="Shortest Path" style={{ color: "#FFFFFF" }} />
          </Section>

          <Section style={{ padding: "32px" }}>
            <Heading as="h1" style={{ color: INK, fontSize: "28px", lineHeight: "34px", letterSpacing: "-0.5px", margin: "0 0 16px" }}>
              Thanks for reaching out
            </Heading>
            <Text style={text}>
              We received your request for a call. You told us the closest match
              is: <strong>{problem}</strong>.
            </Text>

            <Heading as="h2" style={{ color: INK, fontSize: "18px", lineHeight: "25px", margin: "28px 0 12px" }}>
              What happens next
            </Heading>
            {NEXT_STEPS.map((step) => (
              <Text key={step.title} style={{ ...text, borderLeft: "3px solid #FF4F00", paddingLeft: "14px" }}>
                <strong>{step.title}</strong>
                <br />
                {step.text}
              </Text>
            ))}

            <Text style={{ ...text, marginTop: "28px" }}>
              Before we talk, you can read{" "}
              <Link href="https://www.shortestpath.org/method" style={link}>
                how our method works
              </Link>
              . If it&apos;s urgent, reply to this email or call{" "}
              <Link href="tel:+16507168403" style={link}>
                650-716-8403
              </Link>
              .
            </Text>
            <Text style={{ ...text, margin: 0 }}>
              Talk soon,
              <br />
              {SITE.founderName}
              <br />
              Shortest Path Consulting
            </Text>
          </Section>

          <Section style={{ padding: "0 32px 24px" }}>
            <Hr style={{ borderColor: "#C3C7CB", margin: "0 0 16px" }} />
            <Text style={{ color: "#3A3A3A", fontSize: "13px", lineHeight: "20px", margin: 0 }}>
              Shortest Path Consulting, Silicon Valley, California
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
