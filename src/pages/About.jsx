import React from "react";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";

const W = { maxWidth: 760, margin: "0 auto", padding: "0 30px" };
const FF = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

export default function About() {
  return (
    <div style={{ minHeight: "100vh", background: "#0f1117", fontFamily: FF, color: "#e0e6ed", overflowX: "hidden" }}>
      <Navbar />
      <section style={{ padding: "96px 0 80px" }}>
        <div style={W}>
          <span style={{
            fontFamily: FF, textTransform: "uppercase",
            letterSpacing: "0.22em", fontSize: "0.68rem", color: "#6ba39e",
            display: "inline-block", marginBottom: 20, fontWeight: 700,
          }}>About</span>

          <h1 style={{
            fontFamily: FF,
            fontSize: "clamp(2.2rem, 5vw, 3.6rem)", fontWeight: 900,
            letterSpacing: "-0.04em", lineHeight: 1.07,
            color: "#e0e6ed", marginBottom: 32,
          }}>
            Built for freelancers who are tired of working for{" "}
            <em style={{ color: "#d4af37", fontStyle: "italic" }}>free.</em>
          </h1>

          <div style={{
            fontFamily: FF, fontSize: "1.08rem",
            color: "#a0aec0", fontWeight: 300, lineHeight: 1.75,
            display: "flex", flexDirection: "column", gap: 24,
          }}>
            <p>
              Term1nus is a scope-protection tool built specifically for independent freelancers — designers, developers, writers, consultants, and anyone else who works on projects with clients. If you've ever finished a project and realized you delivered twice what was agreed, or found yourself doing "just one small thing" for free because you didn't want the awkward conversation, Term1nus was built for you.
            </p>
            <p>
              The core idea is simple: most freelancers already have contracts. The problem is that clients skim them, forget them, and then ask for extras anyway. A contract lives in a PDF no one re-reads. Term1nus replaces that with a living Scope Snapshot — a short, plain-English record of exactly what's included and what isn't, sent to the client for a digital signature before work begins.
            </p>
            <p>
              When a new request comes in, you paste it into Term1nus and the AI checks it against your signed snapshot in seconds. It tells you whether the request is in scope, out of scope, or needs review — with reasoning you can share directly with your client. If it's out of scope, you can generate a professional change order with one click, complete with line items, pricing, and a follow-up sequence if the client goes quiet.
            </p>
            <p>
              Term1nus is built and maintained by a small team that has been on the freelance side of this problem. We didn't want a weapon to use on clients — we wanted clarity, leverage, and a way to have fewer uncomfortable conversations. That's what we built. We read every piece of feedback and ship updates constantly. If something feels broken or missing, tell us.
            </p>
          </div>

          <div style={{
            marginTop: 48, padding: "28px 32px",
            background: "rgba(26,29,41,0.8)", border: "1px solid rgba(107,163,158,0.2)",
            borderLeft: "3px solid #d4af37", borderRadius: 4,
          }}>
            <p style={{
              fontFamily: FF, fontSize: "1.2rem",
              fontStyle: "italic", color: "#e0e6ed", margin: 0, lineHeight: 1.5,
            }}>
              "One recovered change order usually covers the whole year. The math is pretty simple."
            </p>
            <p style={{
              fontFamily: FF, fontSize: "0.65rem",
              letterSpacing: "0.12em", textTransform: "uppercase",
              color: "#4a5568", marginTop: 14, marginBottom: 0, fontWeight: 700,
            }}>— Founder, Term1nus</p>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}