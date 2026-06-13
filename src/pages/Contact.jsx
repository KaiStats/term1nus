import React, { useState } from "react";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import { base44 } from "@/api/base44Client";

const W = { maxWidth: 760, margin: "0 auto", padding: "0 30px" };
const FF = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    await base44.integrations.Core.SendEmail({
      to: "hello@term1nus.com",
      subject: `Contact form: ${form.name}`,
      body: `From: ${form.name} <${form.email}>\n\n${form.message}`,
    });
    setStatus("sent");
    setForm({ name: "", email: "", message: "" });
  };

  const inputStyle = {
    width: "100%", padding: "13px 16px", fontFamily: FF,
    fontSize: "0.97rem", fontWeight: 300, color: "#e0e6ed",
    background: "rgba(26,29,41,0.8)", border: "1.5px solid rgba(74,85,104,0.5)",
    borderRadius: 8, outline: "none", boxSizing: "border-box",
    transition: "border-color 0.15s",
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0f1117", fontFamily: FF, color: "#e0e6ed", overflowX: "hidden" }}>
      <Navbar />
      <section style={{ padding: "96px 0 80px" }}>
        <div style={W}>
          <span style={{
            fontFamily: FF, textTransform: "uppercase",
            letterSpacing: "0.22em", fontSize: "0.68rem", color: "#6ba39e",
            display: "inline-block", marginBottom: 20, fontWeight: 700,
          }}>Contact</span>

          <h1 style={{
            fontFamily: FF,
            fontSize: "clamp(2.2rem, 5vw, 3.6rem)", fontWeight: 900,
            letterSpacing: "-0.04em", lineHeight: 1.07,
            color: "#e0e6ed", marginBottom: 16,
          }}>
            We read everything.{" "}
            <em style={{ color: "#d4af37", fontStyle: "italic" }}>Everything.</em>
          </h1>

          <p style={{
            fontFamily: FF, fontSize: "1.08rem",
            color: "#a0aec0", fontWeight: 300, lineHeight: 1.7, marginBottom: 48,
          }}>
            Got a question, bug report, feature idea, or just want to say something? Drop us a message below or email us directly. We're a small team and we reply personally.
          </p>

          {/* Direct email */}
          <div style={{
            display: "flex", alignItems: "center", gap: 14,
            background: "rgba(26,29,41,0.8)", padding: "18px 24px", marginBottom: 40,
            border: "1px solid rgba(107,163,158,0.2)", borderRadius: 8,
          }}>
            <span style={{ color: "#d4af37", fontSize: "1.1rem" }}>♟</span>
            <div>
              <div style={{
                fontFamily: FF, fontSize: "0.6rem",
                letterSpacing: "0.14em", textTransform: "uppercase", color: "#4a5568", marginBottom: 4, fontWeight: 700,
              }}>Direct email</div>
              <a href="mailto:hello@term1nus.com" style={{
                fontFamily: FF, fontSize: "1.05rem",
                color: "#6ba39e", fontWeight: 500, textDecoration: "none",
              }}>hello@term1nus.com</a>
            </div>
          </div>

          {/* Contact form */}
          {status === "sent" ? (
            <div style={{
              padding: "32px", background: "rgba(107,163,158,0.08)",
              border: "1px solid rgba(107,163,158,0.3)", textAlign: "center", borderRadius: 8,
            }}>
              <div style={{ fontFamily: FF, fontSize: "1.4rem", color: "#e0e6ed", marginBottom: 8, fontWeight: 800 }}>
                Message sent ♞
              </div>
              <p style={{ color: "#a0aec0", fontWeight: 300, margin: 0 }}>
                We'll get back to you shortly.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }} className="t-contact-grid">
                <div>
                  <label style={{ fontFamily: FF, fontSize: "0.6rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "#4a5568", display: "block", marginBottom: 8, fontWeight: 700 }}>Name</label>
                  <input required style={inputStyle} value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    placeholder="Your name"
                    onFocus={e => e.target.style.borderColor = "#6ba39e"}
                    onBlur={e => e.target.style.borderColor = "rgba(74,85,104,0.5)"} />
                </div>
                <div>
                  <label style={{ fontFamily: FF, fontSize: "0.6rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "#4a5568", display: "block", marginBottom: 8, fontWeight: 700 }}>Email</label>
                  <input required type="email" style={inputStyle} value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    onFocus={e => e.target.style.borderColor = "#6ba39e"}
                    onBlur={e => e.target.style.borderColor = "rgba(74,85,104,0.5)"} />
                </div>
              </div>
              <div>
                <label style={{ fontFamily: FF, fontSize: "0.6rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "#4a5568", display: "block", marginBottom: 8, fontWeight: 700 }}>Message</label>
                <textarea required rows={6} style={{ ...inputStyle, resize: "vertical" }} value={form.message}
                  onChange={e => setForm({ ...form, message: e.target.value })}
                  placeholder="What's on your mind?"
                  onFocus={e => e.target.style.borderColor = "#6ba39e"}
                  onBlur={e => e.target.style.borderColor = "rgba(74,85,104,0.5)"} />
              </div>
              <div>
                <button type="submit" disabled={status === "sending"}
                  style={{
                    display: "inline-flex", alignItems: "center", justifyContent: "center",
                    padding: "14px 32px", fontSize: "1rem", fontWeight: 700,
                    fontFamily: FF, cursor: "pointer", borderRadius: 8,
                    border: "none", background: "#6ba39e", color: "#0f1117",
                    transition: "all 0.18s",
                    opacity: status === "sending" ? 0.7 : 1,
                  }}
                  onMouseEnter={e => { e.currentTarget.style.opacity = "0.9"; e.currentTarget.style.transform = "scale(1.02)"; }}
                  onMouseLeave={e => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.transform = ""; }}>
                  {status === "sending" ? "Sending…" : "Send message →"}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
      <Footer />
      <style>{`@media(max-width:580px){.t-contact-grid{grid-template-columns:1fr !important}}`}</style>
    </div>
  );
}