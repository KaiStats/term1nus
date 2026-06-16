import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

function useReveal(threshold = 0.12) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); io.disconnect(); } },
      { threshold }
    );
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, visible];
}

function Reveal({ children, style = {} }) {
  const [ref, visible] = useReveal();
  return (
    <div ref={ref} style={{
      opacity: visible ? 1 : 0,
      transform: visible ? "none" : "translateY(24px)",
      transition: "opacity .8s ease, transform .8s ease",
      ...style
    }}>
      {children}
    </div>
  );
}

const S = {
  bg:        "#0e1216",
  bg2:       "#121821",
  panel:     "#161d27",
  panel2:    "#1b2430",
  ivory:     "#f2ede1",
  muted:     "#8b96a5",
  muted2:    "#aab4c0",
  gold:      "#c9a55c",
  goldSoft:  "#e0c489",
  ember:     "#c0492f",
  line:      "#26303d",
  lineSoft:  "#1e2731",
};

const btn = {
  base: { display:"inline-flex", alignItems:"center", justifyContent:"center", gap:9, fontFamily:"Outfit,sans-serif", fontWeight:500, cursor:"pointer", borderRadius:2, transition:"all .2s ease", border:"1px solid transparent", textDecoration:"none" },
  sm:   { padding:"10px 20px", fontSize:"0.9rem" },
  lg:   { padding:"17px 34px", fontSize:"1.03rem" },
  gold: { background:`linear-gradient(180deg,${S.goldSoft},${S.gold})`, color:"#1a140a", borderColor:S.gold },
  ghost:{ background:"transparent", borderColor:S.line, color:S.ivory },
};

function BtnGold({ href, onClick, size = "lg", children }) {
  const style = { ...btn.base, ...(size==="lg"?btn.lg:btn.sm), ...btn.gold };
  if (href) return <a href={href} style={style}
    onMouseEnter={e => { e.currentTarget.style.boxShadow="0 8px 30px rgba(201,165,92,.3)"; e.currentTarget.style.transform="translateY(-2px)"; }}
    onMouseLeave={e => { e.currentTarget.style.boxShadow=""; e.currentTarget.style.transform=""; }}>{children}</a>;
  return <button onClick={onClick} style={style}
    onMouseEnter={e => { e.currentTarget.style.boxShadow="0 8px 30px rgba(201,165,92,.3)"; e.currentTarget.style.transform="translateY(-2px)"; }}
    onMouseLeave={e => { e.currentTarget.style.boxShadow=""; e.currentTarget.style.transform=""; }}>{children}</button>;
}

function BtnGhost({ href, onClick, size = "lg", children }) {
  const style = { ...btn.base, ...(size==="lg"?btn.lg:btn.sm), ...btn.ghost };
  if (href) return <a href={href} style={style}
    onMouseEnter={e => { e.currentTarget.style.borderColor=S.gold; e.currentTarget.style.color=S.goldSoft; }}
    onMouseLeave={e => { e.currentTarget.style.borderColor=S.line; e.currentTarget.style.color=S.ivory; }}>{children}</a>;
  return <button onClick={onClick} style={style}
    onMouseEnter={e => { e.currentTarget.style.borderColor=S.gold; e.currentTarget.style.color=S.goldSoft; }}
    onMouseLeave={e => { e.currentTarget.style.borderColor=S.line; e.currentTarget.style.color=S.ivory; }}>{children}</button>;
}

export default function Landing() {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [billingAnnual, setBillingAnnual] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <div style={{ background: S.bg, color: S.ivory, fontFamily: "Outfit, sans-serif", lineHeight: 1.6, fontWeight: 300, overflowX: "hidden", WebkitFontSmoothing: "antialiased" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;0,9..144,700;0,9..144,900;1,9..144,400;1,9..144,500&family=Outfit:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
        *{box-sizing:border-box}
        ::selection{background:${S.gold};color:${S.bg}}
        h1,h2,h3,h4{font-family:'Fraunces',serif;line-height:1.05;letter-spacing:-.015em;font-weight:500}
        .mono{font-family:'JetBrains Mono',monospace;text-transform:uppercase;letter-spacing:.18em;font-size:.72rem}
        body-atmos::before{content:"";position:fixed;inset:0;pointer-events:none;z-index:0;
          background:radial-gradient(900px 500px at 78% -5%,rgba(201,165,92,.10),transparent 60%),
          radial-gradient(700px 600px at 5% 100%,rgba(58,74,63,.22),transparent 55%);}
        .card-lift{transition:transform .2s ease,box-shadow .2s ease}
        .card-lift:hover{transform:translateY(-3px);box-shadow:0 12px 40px rgba(0,0,0,.5)}
        @keyframes ticker-scroll{to{transform:translateX(-50%)}}
        @keyframes hexPulse{0%,100%{opacity:.2}50%{opacity:.55}}
        details[open] .faq-ico{transform:rotate(45deg)}
        .faq-ico{transition:transform .25s;display:inline-block;line-height:1}
        details summary::-webkit-details-marker{display:none}
        details{border:1px solid ${S.line};background:${S.panel};margin-bottom:13px;border-radius:6px;transition:border-color .2s}
        details[open]{border-color:rgba(201,165,92,.4)}
        details summary{cursor:pointer;padding:22px 26px;font-family:'Fraunces',serif;font-weight:500;font-size:1.1rem;list-style:none;display:flex;justify-content:space-between;align-items:center;gap:16px;color:${S.ivory}}
        details .ans{padding:0 26px 24px;color:${S.muted2};font-size:.98rem;font-weight:300;line-height:1.65}
        details .ans b{color:${S.ivory};font-weight:500}
        .mode{display:flex;align-items:center;gap:11px;border:1px solid ${S.line};background:${S.panel};padding:14px 20px;border-radius:5px;font-weight:400;color:${S.muted2};transition:all .2s;cursor:default}
        .mode:hover{border-color:${S.gold};color:${S.ivory};transform:translateY(-2px)}
      `}</style>

      {/* Atmosphere overlay */}
      <div style={{ position:"fixed", inset:0, pointerEvents:"none", zIndex:0,
        background:`radial-gradient(900px 500px at 78% -5%,rgba(201,165,92,.10),transparent 60%),radial-gradient(700px 600px at 5% 100%,rgba(58,74,63,.22),transparent 55%)` }} />

      {/* ── NAV ─────────────────────────────────────────────────────────────── */}
      <nav style={{ position:"sticky", top:0, zIndex:100, background: scrolled ? "rgba(14,18,22,.95)" : "rgba(14,18,22,.82)", backdropFilter:"blur(14px)", borderBottom:`1px solid ${scrolled ? S.line : "transparent"}`, transition:"all .3s ease", position:"sticky" }}>
        <div style={{ maxWidth:1160, margin:"0 auto", padding:"0 30px", display:"flex", alignItems:"center", justifyContent:"space-between", height:72, position:"relative", zIndex:1 }}>
          <a href="/" style={{ fontFamily:"'Fraunces',serif", fontWeight:700, fontSize:"1.45rem", letterSpacing:"-.02em", display:"flex", alignItems:"center", gap:8, color:S.ivory, textDecoration:"none" }}>
            <span style={{ color:S.gold }}>♞</span>Term1nus
          </a>
          <div style={{ display:"flex", alignItems:"center", gap:34 }} className="hidden md:flex">
            {[["How it works","how"],["Pricing","pricing"],["FAQ","faq"]].map(([l,id]) => (
              <button key={id} onClick={() => scrollTo(id)} style={{ background:"none", border:"none", color:S.muted2, cursor:"pointer", fontSize:".93rem", fontFamily:"Outfit,sans-serif", fontWeight:400, transition:"color .2s" }}
                onMouseEnter={e=>e.target.style.color=S.ivory} onMouseLeave={e=>e.target.style.color=S.muted2}>{l}</button>
            ))}
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:16 }}>
            <a href="/login" style={{ fontSize:".93rem", color:S.muted2, textDecoration:"none", transition:"color .2s" }}
              onMouseEnter={e=>e.target.style.color=S.ivory} onMouseLeave={e=>e.target.style.color=S.muted2}>Sign in</a>
            <BtnGold href="/register" size="sm">Get started free</BtnGold>
          </div>
        </div>
      </nav>

      {/* ── HERO ────────────────────────────────────────────────────────────── */}
      <header style={{ padding:"96px 0 40px", overflow:"hidden", position:"relative", zIndex:1 }}>
        <div style={{ maxWidth:1160, margin:"0 auto", padding:"0 30px" }}>
          <div style={{ display:"grid", gridTemplateColumns:"1.08fr .92fr", gap:64, alignItems:"center" }} className="hero-grid">
            {/* Left */}
            <div>
              <div style={{ display:"inline-flex", alignItems:"center", gap:10, color:S.goldSoft, marginBottom:30, padding:"7px 16px", borderRadius:30, background:"rgba(201,165,92,.04)" }}>
                <span className="mono" style={{ fontSize:".68rem" }}>Scope protection</span>
              </div>
              <h1 style={{ fontSize:"clamp(2.7rem,5.6vw,4.7rem)", fontWeight:500, letterSpacing:"-.025em", marginBottom:0 }}>
                You fought for this client.<br />
                <span style={{ color:S.goldSoft, fontStyle:"italic", fontWeight:400 }}>Stop working for them free.</span>
              </h1>
              <p style={{ fontSize:"1.2rem", color:S.muted2, fontWeight:300, margin:"30px 0 36px", maxWidth:"40ch", lineHeight:1.65 }}>
                A hundred proposals to land the gig. A rate lower than you wanted. And now they want "just one small thing" — for free. <strong style={{ color:S.ivory, fontWeight:500 }}>Term1nus locks down what's included before you start,</strong> reads every new ask against it, and turns the extras into a change order instead of unpaid hours.
              </p>
              <div style={{ display:"flex", alignItems:"center", gap:16, flexWrap:"wrap" }}>
                <BtnGold href="/register">Start free — no card</BtnGold>
                <BtnGhost onClick={() => scrollTo("how")}>See how it works</BtnGhost>
              </div>
              <div style={{ display:"flex", gap:22, flexWrap:"wrap", marginTop:26, color:S.muted, fontSize:".86rem", fontFamily:"'JetBrains Mono',monospace", letterSpacing:".04em" }}>
                {["No credit card","Free forever plan","Cancel anytime"].map((t,i) => (
                  <span key={i} style={{ display:"flex", alignItems:"center", gap:8 }}>
                    <span style={{ width:5, height:5, background:S.gold, transform:"rotate(45deg)", display:"inline-block" }} />
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Board Card */}
            <div style={{ background:`linear-gradient(165deg,${S.panel},${S.bg2})`, border:`1px solid ${S.line}`, borderRadius:8, boxShadow:"0 40px 80px -20px rgba(0,0,0,.6)", overflow:"hidden" }} className="hidden md:block">
              <div style={{ display:"flex", alignItems:"center", gap:8, padding:"14px 18px", borderBottom:`1px solid ${S.line}`, background:"rgba(255,255,255,.015)" }}>
                <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:".64rem", letterSpacing:".16em", textTransform:"uppercase", color:S.muted }}>
                  Incoming request · <span style={{ color:S.goldSoft }}>checked against your scope</span>
                </span>
                <span style={{ marginLeft:"auto", fontFamily:"'JetBrains Mono',monospace", fontSize:".6rem", letterSpacing:".1em", textTransform:"uppercase", color:S.ember }}>out of scope</span>
              </div>
              <div style={{ padding:22 }}>
                <div style={{ background:S.bg, border:`1px solid ${S.line}`, borderLeft:`2px solid ${S.muted}`, borderRadius:"5px 5px 16px 16px", padding:"16px 18px", marginBottom:14 }}>
                  <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:".6rem", letterSpacing:".1em", textTransform:"uppercase", color:S.muted, display:"block", marginBottom:7 }}>Client · email</span>
                  <p style={{ fontSize:".96rem", color:S.muted2 }}>"Can you also redesign the mobile app while you're in there? Shouldn't take long."</p>
                </div>
                <div style={{ display:"flex", alignItems:"flex-start", gap:14, background:"linear-gradient(180deg,rgba(192,73,47,.12),rgba(192,73,47,.04))", border:"1px solid rgba(192,73,47,.4)", borderRadius:5, padding:16, marginBottom:16 }}>
                  <span style={{ fontSize:"1.7rem", lineHeight:1, color:S.ember }}>♟</span>
                  <div>
                    <div style={{ fontFamily:"'Fraunces',serif", fontWeight:600, fontSize:"1.05rem", color:S.ivory }}>Out of scope — not in what you signed</div>
                    <div style={{ fontSize:".85rem", color:S.muted2, marginTop:2 }}>This wasn't included. Worth a change order, not free hours.</div>
                  </div>
                </div>
                <div style={{ display:"flex", gap:10 }}>
                  {[["Let it slide", false],["Send change order →", true]].map(([label, active], i) => (
                    <div key={i} style={{ flex:1, textAlign:"center", fontFamily:"'JetBrains Mono',monospace", fontSize:".64rem", letterSpacing:".1em", textTransform:"uppercase", padding:11, border:`1px solid ${active ? S.gold : S.line}`, borderRadius:4, color: active ? "#1a140a" : S.muted2, background: active ? `linear-gradient(180deg,${S.goldSoft},${S.gold})` : "transparent", fontWeight: active ? 500 : 400 }}>
                      {label}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Ticker */}
        <div style={{ borderTop:`1px solid ${S.line}`, borderBottom:`1px solid ${S.line}`, background:S.bg2, overflow:"hidden", whiteSpace:"nowrap", marginTop:64 }}>
          <div style={{ display:"inline-block", padding:"13px 0", animation:"ticker-scroll 32s linear infinite" }}>
            {[...Array(2)].map((_,ri) => (
              <span key={ri}>
                {[["Agree it ","once"],["AI flags ","every extra"],["Don't argue — ","invoice"],["Signed before you start",""],["No more free ","small things"]].map(([a,b],i) => (
                  <React.Fragment key={i}>
                    <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:".72rem", letterSpacing:".16em", textTransform:"uppercase", color:S.muted, marginRight:18 }}>
                      {a}<strong style={{ color:S.goldSoft, fontWeight:400 }}>{b}</strong>
                    </span>
                    <span style={{ color:S.line, marginRight:18 }}>◆</span>
                  </React.Fragment>
                ))}
              </span>
            ))}
          </div>
        </div>
      </header>

      {/* ── THE AMBUSH (Problem) ─────────────────────────────────────────────── */}
      <section id="problem" style={{ padding:"108px 0", borderTop:`1px solid ${S.line}`, background:S.bg2, position:"relative", zIndex:1 }}>
        <div style={{ maxWidth:1160, margin:"0 auto", padding:"0 30px" }}>
          <Reveal><span className="mono" style={{ display:"inline-block", marginBottom:20, color:S.goldSoft }}>Sound familiar?</span></Reveal>
          <Reveal>
            <div style={{ maxWidth:760, marginBottom:56 }}>
              <p style={{ fontFamily:"'Fraunces',serif", fontSize:"clamp(1.7rem,3.4vw,2.5rem)", fontWeight:400, lineHeight:1.28, letterSpacing:"-.01em" }}>
                You don't have a backbone problem. You have a <em style={{ fontStyle:"italic", color:S.goldSoft }}>"sure, no problem!"</em> problem — and your client has learned to read it from the first email.
              </p>
            </div>
          </Reveal>

          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:1, background:S.line, border:`1px solid ${S.line}`, borderRadius:8, overflow:"hidden" }} className="ambush-grid">
            {[
              { note:"the quote said \"logo + brand kit\"", title:"\"Can you also just…\"", body:"\"Love it! Can you also do a few social templates? And maybe a quick one-pager? Shouldn't take long.\" It never takes long. Until it's six hours you didn't quote and won't get paid for." },
              { note:"you quoted two revision rounds", title:"Round five. Still going.", body:"\"Almost there — just a few more tweaks.\" It's the fifth round. You priced two. Saying no feels like risking the review you fought a hundred proposals to earn, so you open the file again. And again." },
              { note:"\"I thought that was included\"", title:"The straight-faced line.", body:"You finally try to charge for the extra work. \"Oh — I assumed that was part of it.\" Neither of you is lying, exactly. You just don't want a fight, so you eat it. Again." },
            ].map((c,i) => (
              <Reveal key={i}>
                <div style={{ background:S.panel, padding:"36px 32px", height:"100%" }}>
                  <div className="mono" style={{ color:S.muted, marginBottom:14 }}>{c.note}</div>
                  <h3 style={{ fontSize:"1.4rem", marginBottom:12, fontWeight:600 }}>{c.title}</h3>
                  <p style={{ color:S.muted2, fontSize:".98rem", fontWeight:300 }}>{c.body}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal>
            <div style={{ marginTop:1, background:S.panel2, border:`1px solid ${S.line}`, borderTop:"none", borderRadius:"0 0 8px 8px", padding:"30px 34px" }}>
              <p style={{ fontFamily:"'Fraunces',serif", fontSize:"1.4rem", fontWeight:500, lineHeight:1.3 }}>
                You bled through 100 proposals and a rate lower than you wanted to <em style={{ fontStyle:"italic", color:S.goldSoft }}>land</em> them — then gave free hours to <em style={{ fontStyle:"italic", color:S.goldSoft }}>keep</em> them.
              </p>
              <small style={{ display:"block", marginTop:8, color:S.muted, fontSize:"1rem", fontWeight:300 }}>Term1nus sets exactly what's in and what's out before the first file moves — so "just one small thing" has somewhere to land.</small>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── THREE MOVES (How it works) ───────────────────────────────────────── */}
      <section id="how" style={{ padding:"108px 0", position:"relative", zIndex:1 }}>
        <div style={{ maxWidth:1160, margin:"0 auto", padding:"0 30px" }}>
          <Reveal><span className="mono" style={{ display:"inline-block", marginBottom:20, color:S.goldSoft }}>How it works</span></Reveal>
          <Reveal><h2 style={{ fontSize:"clamp(2.1rem,4.4vw,3.4rem)", maxWidth:"20ch", marginBottom:20, fontWeight:500 }}>Set it once. <em style={{ fontStyle:"italic", color:S.goldSoft, fontWeight:400 }}>Never argue it again.</em></h2></Reveal>
          <Reveal><p style={{ fontSize:"1.14rem", color:S.muted2, maxWidth:"56ch", fontWeight:300, lineHeight:1.65, marginBottom:50 }}>Most tools help you react after the unpaid work is already done. Term1nus draws the line before the project starts — then holds it for you on every request that comes in.</p></Reveal>

          <div style={{ display:"grid", gap:1, background:S.line, border:`1px solid ${S.line}`, borderRadius:8, overflow:"hidden" }}>
            {[
              { num:"01", role:"You — once · 2 minutes", title:"Agree what's included", body:"A 2-minute checklist of exactly what's in the project and what isn't — \"3 concepts, 2 revision rounds, final files\" vs. \"social templates, extra pages, copywriting.\" Built from a designer template. Your client reads it, signs it, and now it's dated and on the record." },
              { num:"02", role:"AI — every request", title:"The AI flags the extras", body:"Every new ask a client sends gets checked against what you both signed — in seconds. You see <in scope> or <out of scope> before you reply, so you're not re-reading the agreement, not second-guessing, not feeling guilty for charging. You just know." },
              { num:"03", role:"One click · about a minute", title:"Send the change order", body:"One click turns the out-of-scope ask into a professional change order that points back to what you both signed — pre-written email included, automatic follow-ups if they go quiet. No awkward conversation. The extra work just becomes paid work." },
            ].map((row, i) => (
              <Reveal key={i}>
                <div style={{ display:"grid", gridTemplateColumns:"90px 1.1fr 1fr", gap:34, alignItems:"center", padding:"44px 38px", background:S.panel }}>
                  <div style={{ fontFamily:"'Fraunces',serif", fontWeight:900, fontSize:"2.4rem", color:S.gold, opacity:.35 }}>{row.num}</div>
                  <div>
                    <span className="mono" style={{ color:S.gold, display:"block", marginBottom:8 }}>{row.role}</span>
                    <h3 style={{ fontSize:"1.6rem", fontWeight:600 }}>{row.title}</h3>
                  </div>
                  <p style={{ color:S.muted2, fontSize:"1.04rem", fontWeight:300 }}>{row.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── ENGINE ──────────────────────────────────────────────────────────── */}
      <div style={{ background:S.bg2, borderTop:`1px solid ${S.line}`, borderBottom:`1px solid ${S.line}`, position:"relative", zIndex:1 }}>
        <section style={{ padding:"108px 0" }}>
          <div style={{ maxWidth:1160, margin:"0 auto", padding:"0 30px" }}>
            <Reveal><span className="mono" style={{ display:"inline-block", marginBottom:20, color:S.goldSoft }}>Under the hood</span></Reveal>
            <Reveal><h2 style={{ fontSize:"clamp(2.1rem,4.4vw,3.4rem)", maxWidth:"22ch", marginBottom:20, fontWeight:500 }}>You set the rules <em style={{ fontStyle:"italic", color:S.goldSoft, fontWeight:400 }}>once.</em> Term1nus enforces them on every request.</h2></Reveal>
            <Reveal><p style={{ fontSize:"1.14rem", color:S.muted2, maxWidth:"56ch", fontWeight:300, lineHeight:1.65, marginBottom:8 }}>Two parts: you define what's included when you start; the AI checks every incoming ask against it — so you never have to re-open the agreement yourself.</p></Reveal>

            <Reveal>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:22, marginTop:8 }} className="eng-grid">
                {[
                  { step:"Step 1", roleLabel:"You — once", roleType:"you", title:"You define what's included", items:[
                    { k:"in", t:"\"3 concepts\", \"2 revision rounds\", \"final files\"" },
                    { k:"out", t:"\"Social templates\", \"extra pages\", \"logo redesign\"" },
                  ]},
                  { step:"Step 2", roleLabel:"AI — every move", roleType:"ai", title:"AI checks every request", items:[
                    { k:"in",  t:"Covered by what you signed — do the work." },
                    { k:"out", t:"Outside scope — send a change order." },
                    { k:"rev", t:"Borderline — your call." },
                  ]},
                ].map((card, i) => (
                  <div key={i} style={{ border:`1px solid ${S.line}`, background:S.panel, padding:32, borderRadius:8 }}>
                    <div className="mono" style={{ color:S.muted, marginBottom:8 }}>{card.step}</div>
                    <span style={{ display:"inline-block", margin:"6px 0 16px", fontFamily:"'JetBrains Mono',monospace", fontSize:".62rem", letterSpacing:".12em", padding:"5px 12px", borderRadius:30, textTransform:"uppercase",
                      ...(card.roleType==="you" ? { background:"rgba(201,165,92,.14)", color:S.goldSoft, border:`1px solid rgba(201,165,92,.3)` } : { background:"rgba(192,73,47,.14)", color:"#e08b75", border:"1px solid rgba(192,73,47,.3)" })
                    }}>{card.roleLabel}</span>
                    <h4 style={{ fontSize:"1.35rem", fontWeight:600, marginBottom:16 }}>{card.title}</h4>
                    <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                      {card.items.map((pill,j) => {
                        const kStyle = pill.k==="in"
                          ? { background:"rgba(108,148,90,.16)", color:"#a8c98e", border:"1px solid rgba(108,148,90,.3)" }
                          : pill.k==="out"
                          ? { background:"rgba(192,73,47,.16)", color:"#e08b75", border:"1px solid rgba(192,73,47,.3)" }
                          : { background:"rgba(201,165,92,.16)", color:S.goldSoft, border:`1px solid rgba(201,165,92,.3)` };
                        return (
                          <div key={j} style={{ display:"flex", gap:12, alignItems:"flex-start", fontSize:".94rem", color:S.muted2, fontWeight:300 }}>
                            <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:".58rem", letterSpacing:".06em", padding:"4px 9px", borderRadius:4, flexShrink:0, marginTop:2, ...kStyle }}>{pill.k.toUpperCase()}</span>
                            <span>{pill.t}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal>
              <div style={{ marginTop:28, padding:"30px 34px", border:"1px solid rgba(201,165,92,.35)", borderRadius:8, background:"linear-gradient(165deg,rgba(201,165,92,.07),transparent)" }}>
                <strong style={{ fontFamily:"'Fraunces',serif", fontSize:"1.3rem", color:S.goldSoft, display:"block", marginBottom:8 }}>Set it once. AI checks every request against it — for the life of the project.</strong>
                <p style={{ color:S.muted2, fontSize:"1rem", fontWeight:300 }}>No more re-reading the agreement. No more "wait, was that included?" doubt. Term1nus tells you in seconds, with the reasoning attached — so the only thing left to decide is whether to charge for it.</p>
              </div>
            </Reveal>

            <Reveal style={{ marginTop:64 }}>
              <span className="mono" style={{ display:"block", color:S.goldSoft, marginBottom:10 }}>Every channel covered</span>
              <h3 style={{ fontSize:"1.7rem", fontWeight:600, marginBottom:8 }}>Scope creep arrives in every format.</h3>
              <p style={{ fontSize:"1.14rem", color:S.muted2, maxWidth:"56ch", fontWeight:300, lineHeight:1.65, marginBottom:22 }}>Clients don't send extra requests in one neat place. Paste, forward, speak, or screenshot — each one checked against what you signed.</p>
              <div style={{ display:"flex", flexWrap:"wrap", gap:13 }}>
                {[["📋","Paste text"],["✉️","Forward an email"],["🎙️","Drop a voice note"],["📸","Upload a screenshot"]].map(([icon, label], i) => (
                  <span key={i} className="mode"><span style={{ fontSize:"1.1rem" }}>{icon}</span>{label}</span>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      </div>

      {/* ── FOUNDER ─────────────────────────────────────────────────────────── */}
      <div style={{ background:S.panel, borderTop:`1px solid ${S.line}`, borderBottom:`1px solid ${S.line}`, position:"relative", zIndex:1 }}>
        <section style={{ padding:"80px 0" }}>
          <div style={{ maxWidth:1160, margin:"0 auto", padding:"0 30px" }}>
            <Reveal>
              <div style={{ maxWidth:860, margin:"0 auto", display:"grid", gridTemplateColumns:"auto 1fr", gap:38, alignItems:"start" }}>
                <div style={{ fontFamily:"'Fraunces',serif", fontSize:"5rem", color:S.gold, lineHeight:.6 }}>♞</div>
                <div>
                  <blockquote style={{ fontFamily:"'Fraunces',serif", fontSize:"1.6rem", fontWeight:400, lineHeight:1.34, letterSpacing:"-.01em", fontStyle:"italic", color:S.ivory }}>
                    I built Term1nus because I got tired of watching good freelancers — myself included — get taken advantage of for being accommodating. I didn't want a weapon to use on clients. <strong style={{ fontStyle:"normal", color:S.goldSoft, fontWeight:500 }}>I wanted leverage, so both sides finally play the same game.</strong> If that's you too: try it free, and tell me what breaks. I read everything.
                  </blockquote>
                  <div className="mono" style={{ marginTop:20, letterSpacing:".1em", color:S.muted }}>— Founder, Term1nus · early access</div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </div>

      {/* ── PRICING ─────────────────────────────────────────────────────────── */}
      <section id="pricing" style={{ padding:"108px 0", position:"relative", zIndex:1 }}>
        <div style={{ maxWidth:1160, margin:"0 auto", padding:"0 30px" }}>
          <Reveal><span className="mono" style={{ display:"inline-block", marginBottom:20, color:S.goldSoft }}>Pricing</span></Reveal>
          <Reveal><h2 style={{ fontSize:"clamp(2.1rem,4.4vw,3.4rem)", maxWidth:"20ch", marginBottom:20, fontWeight:500 }}>Start free. <em style={{ fontStyle:"italic", color:S.goldSoft, fontWeight:400 }}>Upgrade when it pays you back.</em></h2></Reveal>
          <Reveal><p style={{ fontSize:"1.14rem", color:S.muted2, maxWidth:"56ch", fontWeight:300, lineHeight:1.65, marginBottom:8 }}>One recovered change order at Knight tier usually covers two months. Start on Pawn — move up when Term1nus earns its keep.</p></Reveal>

          {/* Billing toggle */}
          <Reveal>
            <div style={{ display:"flex", alignItems:"center", gap:14, margin:"28px 0" }}>
              <span style={{ fontSize:14, color: billingAnnual ? S.muted : S.ivory, fontWeight:500, fontFamily:"Outfit,sans-serif" }}>Monthly</span>
              <button onClick={() => setBillingAnnual(!billingAnnual)}
                style={{ background: billingAnnual ? S.gold : S.line, borderRadius:100, width:52, height:28, cursor:"pointer", transition:"background .2s", border:"none", padding:4, position:"relative" }}>
                <div style={{ background:"#fff", borderRadius:"50%", width:20, height:20, transition:"transform .2s", transform: billingAnnual ? "translateX(24px)" : "translateX(0)" }} />
              </button>
              <span style={{ fontSize:14, color: billingAnnual ? S.ivory : S.muted, fontWeight:500, fontFamily:"Outfit,sans-serif" }}>
                Annual <span style={{ color:S.goldSoft, fontSize:12, fontFamily:"'JetBrains Mono',monospace", marginLeft:6 }}>(save 20%)</span>
              </span>
            </div>
          </Reveal>

          <Reveal>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:20, alignItems:"stretch" }}>
              {/* PAWN */}
              <div className="card-lift" style={{ border:`1px solid ${S.line}`, background:S.panel, padding:"34px 30px", borderRadius:8, display:"flex", flexDirection:"column", position:"relative" }}>
                <div className="mono" style={{ color:S.goldSoft, marginBottom:5 }}>♟ Pawn</div>
                <div style={{ color:S.muted, fontSize:".9rem", margin:"5px 0 20px", fontWeight:300 }}>For solo freelancers just starting out.</div>
                <div style={{ fontFamily:"'Fraunces',serif", fontWeight:700, fontSize:"2.9rem", lineHeight:1, color:S.ivory, marginBottom:26 }}>$0 <span style={{ fontFamily:"Outfit", fontWeight:300, fontSize:"1rem", color:S.muted }}>/&nbsp;forever</span></div>
                <ul style={{ listStyle:"none", margin:"0 0 26px", display:"flex", flexDirection:"column", gap:13, flex:1 }}>
                  {[
                    [true,  "1 active project"],
                    [true,  "Scope Snapshot™"],
                    [true,  "Basic revision log"],
                    [true,  "PDF export (watermarked)"],
                    [false, "Automated change orders"],
                    [false, "Client approval portal"],
                    [false, "Revenue dashboard"],
                    [false, "Legal templates"],
                  ].map(([yes, label], i) => (
                    <li key={i} style={{ fontSize:".93rem", display:"flex", gap:11, alignItems:"flex-start", color:S.muted2, fontWeight:300, opacity: yes ? 1 : .4 }}>
                      <span style={{ color: yes ? S.gold : S.muted, fontSize:".85rem", marginTop:1 }}>{yes ? "♟" : "✗"}</span>
                      {label}
                    </li>
                  ))}
                </ul>
                <BtnGhost href="/register">Start Free</BtnGhost>
                <p style={{ textAlign:"center", marginTop:12, fontSize:".8rem", color:S.muted, fontFamily:"'JetBrains Mono',monospace", letterSpacing:".04em" }}>No credit card · Free forever</p>
              </div>

              {/* KNIGHT */}
              <div className="card-lift" style={{ border:`2px solid ${S.gold}`, background:`linear-gradient(170deg,${S.panel2},${S.panel})`, boxShadow:`0 0 40px rgba(201,165,92,.25)`, padding:"34px 30px", borderRadius:8, display:"flex", flexDirection:"column", position:"relative" }}>
                <span style={{ position:"absolute", top:-12, left:30, background:`linear-gradient(180deg,${S.goldSoft},${S.gold})`, color:"#1a140a", fontFamily:"'JetBrains Mono',monospace", fontSize:".6rem", letterSpacing:".12em", textTransform:"uppercase", padding:"5px 13px", fontWeight:700, borderRadius:3 }}>Most Popular</span>
                <div className="mono" style={{ color:S.goldSoft, marginBottom:5 }}>♞ Knight</div>
                <div style={{ color:S.muted, fontSize:".9rem", margin:"5px 0 20px", fontWeight:300 }}>For freelancers running multiple clients.</div>
                <div style={{ fontFamily:"'Fraunces',serif", fontWeight:700, fontSize:"2.9rem", lineHeight:1, color:S.ivory, marginBottom: billingAnnual ? 4 : 26 }}>
                  ${billingAnnual ? "39" : "49"} <span style={{ fontFamily:"Outfit", fontWeight:300, fontSize:"1rem", color:S.muted }}>/&nbsp;month</span>
                </div>
                {billingAnnual && <p style={{ fontSize:".8rem", color:S.goldSoft, fontFamily:"'JetBrains Mono',monospace", marginBottom:16 }}>$470/year · save $118</p>}
                <ul style={{ listStyle:"none", margin:"0 0 26px", display:"flex", flexDirection:"column", gap:13, flex:1 }}>
                  {[
                    [true,  "Unlimited projects"],
                    [true,  "Scope Snapshot™"],
                    [true,  "Full revision registry"],
                    [true,  "Change order automation"],
                    [true,  "Client approval portal"],
                    [true,  "Revenue dashboard"],
                    [true,  "Clean PDF exports"],
                    [false, "Legal templates"],
                  ].map(([yes, label], i) => (
                    <li key={i} style={{ fontSize:".93rem", display:"flex", gap:11, alignItems:"flex-start", color:S.muted2, fontWeight:300, opacity: yes ? 1 : .4 }}>
                      <span style={{ color: yes ? S.gold : S.muted, fontSize:".85rem", marginTop:1 }}>{yes ? "♛" : "✗"}</span>
                      {label}
                    </li>
                  ))}
                </ul>
                <BtnGold href="/register?plan=knight">Start Knight Trial</BtnGold>
                <p style={{ textAlign:"center", marginTop:12, fontSize:".8rem", color:S.muted, fontFamily:"'JetBrains Mono',monospace", letterSpacing:".04em" }}>14-day free trial · Then ${billingAnnual ? "470/yr" : "49/mo"}</p>
              </div>

              {/* QUEEN */}
              <div className="card-lift" style={{ border:`1px solid ${S.line}`, background:S.panel, padding:"34px 30px", borderRadius:8, display:"flex", flexDirection:"column", position:"relative" }}>
                <span style={{ position:"absolute", top:-12, left:30, background:"linear-gradient(180deg,#9d7bbd,#7b5ea7)", color:"#fff", fontFamily:"'JetBrains Mono',monospace", fontSize:".6rem", letterSpacing:".12em", textTransform:"uppercase", padding:"5px 13px", fontWeight:700, borderRadius:3 }}>Most Powerful</span>
                <div className="mono" style={{ color:S.goldSoft, marginBottom:5 }}>♛ Queen</div>
                <div style={{ color:S.muted, fontSize:".9rem", margin:"5px 0 20px", fontWeight:300 }}>For serious freelancers and agencies.</div>
                <div style={{ fontFamily:"'Fraunces',serif", fontWeight:700, fontSize:"2.9rem", lineHeight:1, color:S.ivory, marginBottom: billingAnnual ? 4 : 26 }}>
                  ${billingAnnual ? "79" : "99"} <span style={{ fontFamily:"Outfit", fontWeight:300, fontSize:"1rem", color:S.muted }}>/&nbsp;month</span>
                </div>
                {billingAnnual && <p style={{ fontSize:".8rem", color:S.goldSoft, fontFamily:"'JetBrains Mono',monospace", marginBottom:16 }}>$950/year · save $238</p>}
                <ul style={{ listStyle:"none", margin:"0 0 26px", display:"flex", flexDirection:"column", gap:13, flex:1 }}>
                  {["Everything in Knight","Professionally drafted contract templates","White-label client portal","3 team seats","API access","Priority support (4hr response)","AuditLog export for legal","Custom branding"].map((label, i) => (
                    <li key={i} style={{ fontSize:".93rem", display:"flex", gap:11, alignItems:"flex-start", color:S.muted2, fontWeight:300 }}>
                      <span style={{ color:S.gold, fontSize:".85rem", marginTop:1 }}>♛</span>{label}
                    </li>
                  ))}
                </ul>
                <BtnGold href="/register?plan=queen">Go Queen</BtnGold>
                <p style={{ textAlign:"center", marginTop:12, fontSize:".8rem", color:S.muted, fontFamily:"'JetBrains Mono',monospace", letterSpacing:".04em" }}>14-day free trial · Then ${billingAnnual ? "950/yr" : "99/mo"}</p>
              </div>
            </div>
          </Reveal>

          <Reveal>
            <p style={{ textAlign:"center", marginTop:34, color:S.muted, fontSize:".92rem", fontWeight:300, fontFamily:"'JetBrains Mono',monospace", letterSpacing:".04em" }}>
              No card to start · Cancel anytime · Annual plan available
            </p>
          </Reveal>
        </div>
      </section>

      {/* ── FAQ ─────────────────────────────────────────────────────────────── */}
      <section id="faq" style={{ paddingTop:0, paddingBottom:"108px", position:"relative", zIndex:1 }}>
        <div style={{ maxWidth:1160, margin:"0 auto", padding:"0 30px" }}>
          <Reveal><span className="mono" style={{ display:"block", textAlign:"center", color:S.goldSoft, marginBottom:12 }}>FAQ</span></Reveal>
          <Reveal><h2 style={{ fontFamily:"'Fraunces',serif", fontSize:"clamp(2.1rem,4.4vw,3.4rem)", textAlign:"center", fontWeight:500, margin:"0 auto 48px", maxWidth:"none" }}>Your questions, answered.</h2></Reveal>
          <div style={{ maxWidth:780, margin:"0 auto" }}>
            {[
              { q:"What exactly is a Scope Snapshot?", a:<>It's what you both agree to before the project starts — a short, client-signed checklist of what IS and ISN'T included. You build it in about two minutes from a designer template, send it for a signature, and from then on every new request gets checked against it.</> },
              { q:"Is Term1nus a legal contract?", a:<>No. Term1nus creates a clear, client-acknowledged, timestamped record of what's agreed. That's powerful <b>leverage and documentation</b> for the conversation — it isn't legal advice or a replacement for a contract. Many users attach their snapshot to their existing agreement.</> },
              { q:"Will my client actually sign it?", a:"Most do. Framed as \"I want to make sure we're both on the same page,\" it reads as professionalism, not distrust — and it removes ambiguity for them too. The occasional client who refuses just told you something important before you've worked a single hour." },
              { q:"Doesn't this make me look combative to clients?", a:<>The opposite. The whole point is that <b>nobody has to be the bad guy.</b> When the scope is in writing, there's no ambush and no awkward argument later — just clarity both sides agreed to. Clients tend to respect the designer who's this organized.</> },
              { q:"How does the AI decide what's out of scope?", a:<>When a request comes in — pasted, forwarded, spoken, or screenshotted — the AI checks it against what you signed and returns one of three calls: <b>in scope</b>, <b>out of scope</b>, or <b>needs review</b>, with its reasoning attached. Borderline cases route to "needs review" so the final call is always yours.</> },
              { q:"How fast is the change-order generator?", a:"About a minute. One click turns a flagged request into a professional PDF that references your snapshot, with a pre-written email ready to send and optional follow-ups if the client goes quiet." },
              { q:"Is there really a free plan?", a:"Yes — free forever, no card required. One active project and the core AI classification tool — enough to protect a real project and see whether the system fits how you work." },
            ].map((item, i) => (
              <details key={i}>
                <summary>{item.q} <span className="faq-ico" style={{ color:S.gold, fontSize:"1.3rem" }}>+</span></summary>
                <div className="ans">{item.a}</div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ── BAND CTA ────────────────────────────────────────────────────────── */}
      <div style={{ textAlign:"center", borderTop:`1px solid ${S.line}`, background:`linear-gradient(180deg,${S.bg2},${S.bg})`, position:"relative", zIndex:1 }}>
        <section style={{ padding:"108px 0" }}>
          <div style={{ maxWidth:1160, margin:"0 auto", padding:"0 30px", position:"relative", zIndex:1 }}>
            <Reveal>
              <h2 style={{ fontFamily:"'Fraunces',serif", fontSize:"clamp(2.2rem,5vw,3.6rem)", marginBottom:16, fontWeight:500 }}>
                Stop giving your work away.<br /><em style={{ fontStyle:"italic", color:S.goldSoft, fontWeight:400 }}>Start charging for the extras.</em>
              </h2>
              <p style={{ color:S.muted2, fontSize:"1.16rem", marginBottom:34, fontWeight:300 }}>Agree the scope once. Let the AI flag every extra. Turn the free work into paid work.</p>
              <BtnGold href="/register">Get started free — no card</BtnGold>
            </Reveal>
          </div>
        </section>
      </div>

      {/* ── FOOTER ──────────────────────────────────────────────────────────── */}
      <footer style={{ background:S.bg2, color:S.muted, padding:"64px 0 40px", borderTop:`1px solid ${S.line}`, position:"relative", zIndex:1 }}>
        <div style={{ maxWidth:1160, margin:"0 auto", padding:"0 30px" }}>
          <div style={{ display:"grid", gridTemplateColumns:"1.7fr 1fr 1fr", gap:40, paddingBottom:44, borderBottom:`1px solid ${S.line}` }}>
            <div>
              <a href="/" style={{ fontFamily:"'Fraunces',serif", fontWeight:700, fontSize:"1.45rem", letterSpacing:"-.02em", display:"flex", alignItems:"center", gap:8, color:S.ivory, textDecoration:"none" }}>
                <span style={{ color:S.gold }}>♞</span> Term1nus
              </a>
              <p style={{ margin:"18px 0 12px", maxWidth:"36ch", fontSize:".92rem", fontWeight:300 }}>Scope protection for designers and freelancers. Client-signed scope, AI that flags every extra, zero awkward conversations.</p>
              <p style={{ fontFamily:"'Fraunces',serif", color:S.goldSoft, fontStyle:"italic", fontSize:"1.05rem" }}>You fought for this client. Stop working for them free.</p>
            </div>
            <div>
              <h5 className="mono" style={{ color:S.muted, marginBottom:18 }}>Product</h5>
              {[["How it works","how"],["Pricing","pricing"],["FAQ","faq"]].map(([l,id]) => (
                <button key={id} onClick={() => scrollTo(id)} style={{ display:"block", background:"none", border:"none", marginBottom:11, fontSize:".92rem", fontWeight:300, color:S.muted2, cursor:"pointer", fontFamily:"Outfit,sans-serif", textAlign:"left", transition:"color .2s" }}
                  onMouseEnter={e=>e.target.style.color=S.goldSoft} onMouseLeave={e=>e.target.style.color=S.muted2}>{l}</button>
              ))}
              <a href="/login" style={{ display:"block", marginBottom:11, fontSize:".92rem", fontWeight:300, color:S.muted2, textDecoration:"none" }}>Sign in</a>
              <a href="/register" style={{ display:"block", marginBottom:11, fontSize:".92rem", fontWeight:300, color:S.muted2, textDecoration:"none" }}>Sign up free</a>
            </div>
            <div>
              <h5 className="mono" style={{ color:S.muted, marginBottom:18 }}>Company</h5>
              {[["Terms","/terms"],["Privacy","/privacy"],["Cookie Policy","/privacy#cookies"],["DPA","/privacy#data-rights"],["Contact","/contact"]].map(([l,p]) => (
                <a key={l} href={p} style={{ display:"block", marginBottom:11, fontSize:".92rem", fontWeight:300, color:S.muted2, textDecoration:"none", transition:"color .2s" }}
                  onMouseEnter={e=>e.target.style.color=S.goldSoft} onMouseLeave={e=>e.target.style.color=S.muted2}>{l}</a>
              ))}
            </div>
          </div>
          <div style={{ paddingTop:26, fontSize:".82rem", fontWeight:300, fontFamily:"'JetBrains Mono',monospace", letterSpacing:".04em" }}>
            © 2026 Term1nus. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}