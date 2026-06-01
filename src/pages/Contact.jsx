import React, { useState } from "react";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import { base44 } from "@/api/base44Client";

const W = { maxWidth: 760, margin: "0 auto", padding: "0 30px" };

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
    width: "100%", padding: "13px 16px", fontFamily: "'Outfit', sans-serif",
    fontSize: "0.97rem", fontWeight: 300, color: "#0a0a0b",
    background: "#ece8dc", border: "1.5px solid #d8d0b8",
    borderRadius: 2, outline: "none", boxSizing: "border-box",
    transition: "border-color 0.15s",
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f4f0e8", fontFamily: "'Outfit', sans-serif", color: "#0a0a0b", overflowX: "hidden" }}>
      <Navbar />
      <section style={{ padding: "96px 0 80px" }}>
        <div style={W}>
          <span style={{
            fontFamily: "'JetBrains Mono', monospace", textTransform: "uppercase",
            letterSpacing: "0.22em", fontSize: "0.68rem", color: "#7a6520",
            display: "inline-block", marginBottom: 20,
          }}>Contact</span>

          <h1 style={{
            fontFamily: "'Fraunces', serif",
            fontSize: "clamp(2.2rem, 5vw, 3.6rem)", fontWeight: 600,
            letterSpacing: "-0.02em", lineHeight: 1.07,
            color: "#0a0a0b", marginBottom: 16,
          }}>
            We read everything.{" "}
            <em style={{ color: "#c8442f", fontStyle: "italic" }}>Everything.</em>
          </h1>

          <p style={{
            fontFamily: "'Outfit', sans-serif", fontSize: "1.08rem",
            color: "#3a3a3c", fontWeight: 300, lineHeight: 1.7, marginBottom: 48,
          }}>
            Got a question, bug report, feature idea, or just want to say something? Drop us a message below or email us directly. We're a small team and we reply personally.
          </p>

          {/* Direct email */}
          <div style={{
            display: "flex", alignItems: "center", gap: 14,
            background: "#0a0a0b", padding: "18px 24px", marginBottom: 40,
            border: "1px solid #1e1e20",
          }}>
            <span style={{ color: "#c9a227", fontSize: "1.1rem" }}>♟</span>
            <div>
              <div style={{
                fontFamily: "'JetBrains Mono', monospace", fontSize: "0.6rem",
                letterSpacing: "0.14em", textTransform: "uppercase", color: "#4a4a4e", marginBottom: 4,
              }}>Direct email</div>
              <a href="mailto:hello@term1nus.com" style={{
                fontFamily: "'Outfit', sans-serif", fontSize: "1.05rem",
                color: "#f4f0e8", fontWeight: 500, textDecoration: "none",
              }}>hello@term1nus.com</a>
            </div>
          </div>

          {/* Contact form */}
          {status === "sent" ? (
            <div style={{
              padding: "32px", background: "rgba(160,84,39,0.08)",
              border: "1px solid rgba(200,68,47,0.3)", textAlign: "center",
            }}>
              <div style={{ fontFamily: "'Fraunces', serif", fontSize: "1.4rem", color: "#0a0a0b", marginBottom: 8 }}>
                Message sent ♞
              </div>
              <p style={{ color: "#5a5a5e", fontWeight: 300, margin: 0 }}>
                We'll get back to you shortly.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }} className="t-contact-grid">
                <div>
                  <label style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.6rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "#6b6b70", display: "block", marginBottom: 8 }}>Name</label>
                  <input required style={inputStyle} value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    placeholder="Your name"
                    onFocus={e => e.target.style.borderColor = "#c8442f"}
                    onBlur={e => e.target.style.borderColor = "#d8d0b8"} />
                </div>
                <div>
                  <label style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.6rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "#6b6b70", display: "block", marginBottom: 8 }}>Email</label>
                  <input required type="email" style={inputStyle} value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    onFocus={e => e.target.style.borderColor = "#c8442f"}
                    onBlur={e => e.target.style.borderColor = "#d8d0b8"} />
                </div>
              </div>
              <div>
                <label style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.6rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "#6b6b70", display: "block", marginBottom: 8 }}>Message</label>
                <textarea required rows={6} style={{ ...inputStyle, resize: "vertical" }} value={form.message}
                  onChange={e => setForm({ ...form, message: e.target.value })}
                  placeholder="What's on your mind?"
                  onFocus={e => e.target.style.borderColor = "#c8442f"}
                  onBlur={e => e.target.style.borderColor = "#d8d0b8"} />
              </div>
              <div>
                <button type="submit" disabled={status === "sending"}
                  style={{
                    display: "inline-flex", alignItems: "center", justifyContent: "center",
                    padding: "14px 32px", fontSize: "1rem", fontWeight: 600,
                    fontFamily: "'Outfit', sans-serif", cursor: "pointer", borderRadius: 2,
                    border: "2px solid #a8381f", background: "#c8442f", color: "#fff",
                    transition: "all 0.18s", boxShadow: "4px 4px 0 #a8381f",
                    opacity: status === "sending" ? 0.7 : 1,
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translate(-2px,-2px)"; e.currentTarget.style.boxShadow = "6px 6px 0 #a8381f"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "4px 4px 0 #a8381f"; }}>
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