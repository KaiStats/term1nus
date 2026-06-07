import React, { useEffect } from "react";
import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import ProblemSection from "@/components/landing/ProblemSection";
import Stats from "@/components/landing/Stats";
import Compare from "@/components/landing/Compare";
import Scenarios from "@/components/landing/Scenarios";
import SolutionSection from "@/components/landing/SolutionSection";
import Quote from "@/components/landing/Quote";
import Pricing from "@/components/landing/Pricing";
import FAQ from "@/components/landing/FAQ";
import FinalCTA from "@/components/landing/FinalCTA";
import Footer from "@/components/landing/Footer";

export default function Landing() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
          }
        });
      },
      { threshold: 0.1, rootMargin: "-50px" }
    );

    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-[#05060d] text-[#eaeefb] font-sans overflow-x-hidden relative" id="top">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap');
        
        :root {
          --ink: #05060d; --ink2: #0a0c18; --panel: #0d1020; --panel2: #10142a;
          --line: rgba(120,150,210,0.13);
          --cyan: #2bd6ff; --cyan-deep: #1f7bff; --fire: #ff7a18; --gold: #ffc24d; --rose: #ff5470;
          --text: #eaeefb; --muted: #8b93b3; --dim: #5a6285;
          --disp: 'Inter', sans-serif; --body: 'Inter', sans-serif; --mono: 'JetBrains Mono', monospace;
        }
        
        * { margin: 0; padding: 0; box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body { font-family: var(--body); background: var(--ink); color: var(--text); overflow-x: hidden; line-height: 1.55; -webkit-font-smoothing: antialiased; }
        
        body::before {
          content: ''; position: fixed; inset: 0; z-index: -2;
          background:
            radial-gradient(800px 500px at 12% 0%, rgba(31,123,255,0.16), transparent 60%),
            radial-gradient(820px 520px at 92% 8%, rgba(255,122,24,0.14), transparent 60%),
            radial-gradient(900px 700px at 50% 110%, rgba(43,214,255,0.07), transparent 60%),
            var(--ink);
        }
        
        body::after {
          content: ''; position: fixed; inset: 0; z-index: 1; pointer-events: none; opacity: 0.05; mix-blend-mode: overlay;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
        }
        
        img { max-width: 100%; display: block; }
        a { color: inherit; text-decoration: none; }
        .wrap { max-width: 1180px; margin: 0 auto; padding: 0 26px; position: relative; z-index: 2; }
        
        .eyebrow { font-family: var(--body); font-size: 12px; letter-spacing: 0.18em; text-transform: uppercase; color: var(--cyan); display: inline-flex; align-items: center; gap: 9px; font-weight: 600; }
        .eyebrow.fire { color: var(--gold); }
        .eyebrow::before { content: ''; width: 22px; height: 1px; background: linear-gradient(90deg, var(--cyan), transparent); }
        .eyebrow.fire::before { background: linear-gradient(90deg, var(--gold), transparent); }
        
        h1, h2, h3 { font-family: var(--disp); font-weight: 700; line-height: 1.1; letter-spacing: -0.02em; }
        .grad { background: linear-gradient(100deg, var(--cyan) 0%, #8fd0ff 30%, #ffd089 62%, var(--fire) 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
        .fire-grad { background: linear-gradient(100deg, var(--gold), var(--fire)); -webkit-background-clip: text; background-clip: text; color: transparent; }
        
        .btn { font-family: var(--body); font-weight: 600; font-size: 15px; letter-spacing: 0.01em; border: none; cursor: pointer; padding: 15px 26px; border-radius: 13px; display: inline-flex; align-items: center; gap: 10px; transition: 0.25s ease; position: relative; }
        .btn-primary { color: #04111f; background: linear-gradient(100deg, var(--cyan), #7fe0ff 45%, var(--gold) 100%); box-shadow: 0 0 0 1px rgba(255,255,255,0.2), 0 14px 40px -10px rgba(43,214,255,0.55), 0 14px 40px -14px rgba(255,122,24,0.45); }
        .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 0 0 1px rgba(255,255,255,0.3), 0 20px 55px -10px rgba(43,214,255,0.7), 0 20px 55px -14px rgba(255,122,24,0.6); }
        .btn-ghost { color: var(--text); background: rgba(255,255,255,0.04); border: 1px solid var(--line); }
        .btn-ghost:hover { border-color: rgba(43,214,255,0.5); background: rgba(43,214,255,0.07); }
        .btn-sm { padding: 10px 18px; font-size: 14px; border-radius: 10px; }
        
        section { position: relative; padding: 96px 0; }
        .sec-head { max-width: 680px; margin-bottom: 48px; }
        .sec-head.center { margin: 0 auto 50px; text-align: center; }
        .sec-head h2 { font-size: clamp(28px, 3.8vw, 44px); margin: 16px 0 14px; }
        .sec-head p { font-size: 17px; color: var(--muted); }
        .sec-head p b { color: var(--text); }
        
        .reveal { opacity: 0; transform: translateY(26px); transition: opacity 0.7s ease, transform 0.7s cubic-bezier(0.2, 0.7, 0.2, 1); }
        .reveal.in { opacity: 1; transform: none; }
        [data-d="1"] { transition-delay: 0.08s; }
        [data-d="2"] { transition-delay: 0.16s; }
        [data-d="3"] { transition-delay: 0.24s; }
        
        nav { position: sticky; top: 0; z-index: 100; background: rgba(5,6,13,0.8); backdrop-filter: blur(12px); border-bottom: 1px solid var(--line); }
        nav .nav-in { display: flex; align-items: center; justify-content: space-between; max-width: 1180px; margin: 0 auto; padding: 16px 26px; gap: 40px; }
        nav .brand { font-size: 22px; font-weight: 800; letter-spacing: -0.01em; }
        nav .brand span { color: var(--cyan); }
        .nav-links { display: none; align-items: center; gap: 40px; font-size: 15px; color: var(--muted); font-weight: 500; flex: 1; justify-content: center; }
        .nav-links a { transition: 0.2s; position: relative; }
        .nav-links a::after { content: ''; position: absolute; bottom: -4px; left: 0; width: 0; height: 1px; background: var(--cyan); transition: width 0.3s; }
        .nav-links a:hover { color: var(--text); }
        .nav-links a:hover::after { width: 100%; }
        .nav-cta { display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
        
        .hero { position: relative; padding: 78px 0 70px; overflow: hidden; }
        .board-floor { position: absolute; left: 50%; bottom: -6%; width: 170%; height: 62%; transform: translateX(-50%) perspective(620px) rotateX(64deg); background-image: linear-gradient(rgba(43,214,255,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(43,214,255,0.10) 1px, transparent 1px); background-size: 62px 62px; mask-image: radial-gradient(60% 80% at 50% 0%, #000 10%, transparent 75%); opacity: 0.7; z-index: 0; }
        .board-floor::after { content: ''; position: absolute; inset: 0; background-image: linear-gradient(rgba(255,122,24,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,122,24,0.08) 1px, transparent 1px); background-size: 62px 62px; background-position: 31px 31px; }
        .seam { position: absolute; top: 0; left: 50%; width: 1px; height: 100%; background: linear-gradient(180deg, transparent, rgba(43,214,255,0.4), rgba(255,122,24,0.4), transparent); z-index: 0; opacity: 0.5; }
        .hero-grid { display: grid; grid-template-columns: 1.08fr 0.92fr; gap: 54px; align-items: center; position: relative; z-index: 2; }
        .hero h1 { font-size: clamp(40px, 5.4vw, 67px); margin: 20px 0 22px; }
        .hero .lede { font-size: 18.5px; color: var(--muted); max-width: 520px; margin-bottom: 30px; }
        .hero .lede b { color: var(--text); font-weight: 600; }
        .hero-cta { display: flex; gap: 14px; flex-wrap: wrap; margin-bottom: 26px; }
        .pills { display: flex; flex-wrap: wrap; gap: 10px 20px; font-size: 13.5px; color: var(--muted); }
        .pill { display: flex; align-items: center; gap: 8px; }
        .pill .pc { color: var(--gold); font-size: 15px; }
        .hero-logo { position: absolute; top: -30px; right: -20px; width: 150px; opacity: 0.9; filter: drop-shadow(0 0 40px rgba(43,214,255,0.4)) drop-shadow(0 0 60px rgba(255,122,24,0.3)); animation: float 6s ease-in-out infinite; }
        @keyframes float { 50% { transform: translateY(-12px); } }
        
        .demo { position: relative; border-radius: 20px; padding: 1px; background: linear-gradient(145deg, rgba(43,214,255,0.5), rgba(255,122,24,0.4) 80%); box-shadow: 0 40px 90px -30px rgba(0,0,0,0.8), 0 0 60px -20px rgba(43,214,255,0.4); }
        .demo-in { background: linear-gradient(165deg, #0b0f20, #080a14); border-radius: 19px; padding: 22px 22px 20px; position: relative; overflow: hidden; }
        .demo-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
        .demo-tag { font-family: var(--body); font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--cyan); display: flex; align-items: center; gap: 8px; font-weight: 600; }
        .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--cyan); box-shadow: 0 0 12px var(--cyan); animation: pulse 1.6s infinite; }
        @keyframes pulse { 50% { opacity: 0.35; } }
        .req-chips { display: flex; flex-wrap: wrap; gap: 7px; margin-bottom: 16px; }
        .chip { font-size: 13px; font-family: var(--body); color: var(--muted); border: 1px solid var(--line); padding: 7px 13px; border-radius: 8px; cursor: pointer; transition: 0.2s; white-space: nowrap; font-weight: 500; }
        .chip:hover { color: var(--text); border-color: rgba(43,214,255,0.4); }
        .chip.active { color: #04111f; background: linear-gradient(100deg, var(--cyan), #8fd0ff); border-color: transparent; font-weight: 700; }
        .msg { background: rgba(255,255,255,0.03); border: 1px solid var(--line); border-radius: 12px; padding: 14px 15px; position: relative; overflow: hidden; }
        .msg .who { font-family: var(--body); font-size: 11px; color: var(--dim); letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 7px; font-weight: 600; }
        .msg .txt { font-size: 15.5px; color: var(--text); line-height: 1.45; }
        .scanline { position: absolute; left: 0; top: 0; width: 100%; height: 2px; background: linear-gradient(90deg, transparent, var(--cyan), transparent); box-shadow: 0 0 14px var(--cyan); opacity: 0; }
        .scanning .scanline { animation: scan 1s ease-in-out; }
        @keyframes scan { 0% { opacity: 1; top: 0; } 100% { opacity: 1; top: 100%; } }
        .verdict { margin-top: 14px; border-radius: 12px; padding: 14px 15px; opacity: 0; transform: translateY(6px); transition: 0.4s; }
        .verdict.show { opacity: 1; transform: none; }
        .verdict.out { background: linear-gradient(120deg, rgba(255,122,24,0.13), rgba(255,84,112,0.08)); border: 1px solid rgba(255,122,24,0.4); }
        .verdict.in { background: linear-gradient(120deg, rgba(43,214,255,0.13), rgba(31,123,255,0.08)); border: 1px solid rgba(43,214,255,0.4); }
        .v-head { display: flex; align-items: center; gap: 9px; font-family: var(--disp); font-weight: 700; font-size: 15px; margin-bottom: 6px; letter-spacing: -0.01em; }
        .v-head .ic { font-size: 16px; }
        .verdict.out .v-head { color: var(--gold); }
        .verdict.in .v-head { color: var(--cyan); }
        .v-sub { font-size: 13.5px; color: var(--muted); margin-bottom: 12px; }
        .v-sub b { color: var(--text); font-weight: 600; }
        .v-act { display: flex; gap: 9px; }
        .v-btn { font-family: var(--body); font-weight: 600; font-size: 13px; padding: 9px 15px; border-radius: 9px; cursor: pointer; border: none; transition: 0.2s; }
        .v-btn.go { color: #04111f; background: linear-gradient(100deg, var(--gold), var(--fire)); box-shadow: 0 8px 24px -8px rgba(255,122,24,0.6); }
        .v-btn.go:hover { transform: translateY(-1px); }
        .v-btn.slide { color: var(--muted); background: transparent; border: 1px solid var(--line); }
        .v-btn.slide:hover { color: var(--text); }
        .v-btn.confirm { color: #04111f; background: linear-gradient(100deg, var(--cyan), #8fd0ff); }
        
        .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px; }
        .stat { border: 1px solid var(--line); border-radius: 18px; padding: 30px 26px; background: linear-gradient(165deg, rgba(255,255,255,0.03), rgba(255,255,255,0.01)); position: relative; overflow: hidden; }
        .stat::before { content: ''; position: absolute; top: 0; left: 0; width: 100%; height: 2px; background: linear-gradient(90deg, var(--cyan), var(--fire)); }
        .stat .num { font-family: var(--disp); font-weight: 700; font-size: 46px; line-height: 1; margin-bottom: 6px; }
        .stat:nth-child(1) .num { color: var(--gold); }
        .stat:nth-child(2) .num { color: var(--cyan); }
        .stat:nth-child(3) .num { background: linear-gradient(100deg, var(--cyan), var(--gold)); -webkit-background-clip: text; background-clip: text; color: transparent; }
        .stat .lab { font-size: 14.5px; color: var(--muted); margin-bottom: 14px; min-height: 42px; }
        .stat .meta { font-family: var(--body); font-size: 11px; letter-spacing: 0.1em; color: var(--dim); text-transform: uppercase; font-weight: 600; }
        
        .compare { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; }
        .col { border-radius: 20px; padding: 30px 28px; position: relative; }
        .col.bad { border: 1px solid rgba(255,84,112,0.18); background: linear-gradient(165deg, rgba(255,84,112,0.05), rgba(255,255,255,0.01)); opacity: 0.92; }
        .col.good { border: 1px solid rgba(43,214,255,0.3); background: linear-gradient(165deg, rgba(43,214,255,0.07), rgba(255,122,24,0.04)); box-shadow: 0 30px 80px -40px rgba(43,214,255,0.5); }
        .col .tag { font-family: var(--body); font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; margin-bottom: 8px; font-weight: 600; }
        .col.bad .tag { color: var(--rose); }
        .col.good .tag { color: var(--cyan); }
        .col h3 { font-size: 23px; margin-bottom: 22px; }
        .col.bad h3 { color: #cdd3e6; }
        .col ul { list-style: none; display: flex; flex-direction: column; gap: 14px; }
        .col li { display: flex; gap: 12px; font-size: 15px; color: var(--muted); line-height: 1.4; }
        .col.good li { color: #d5dcf0; }
        .col li .m { flex: none; width: 22px; height: 22px; border-radius: 6px; display: grid; place-items: center; font-size: 12px; margin-top: 1px; }
        .col.bad li .m { color: var(--rose); background: rgba(255,84,112,0.12); }
        .col.good li .m { color: var(--gold); background: rgba(255,122,24,0.14); }
        
        .scen { display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px; }
        .scard { border: 1px solid var(--line); border-radius: 18px; padding: 28px 26px; background: linear-gradient(165deg, rgba(255,255,255,0.03), rgba(255,255,255,0.005)); transition: 0.3s; }
        .scard:hover { transform: translateY(-4px); border-color: rgba(255,122,24,0.35); box-shadow: 0 30px 60px -30px rgba(255,122,24,0.4); }
        .scard .ctx { font-family: var(--body); font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--gold); margin-bottom: 14px; font-weight: 600; }
        .scard h3 { font-size: 20px; margin-bottom: 11px; color: var(--text); }
        .scard p { font-size: 14.5px; color: var(--muted); }
        
        .steps { display: flex; flex-direction: column; gap: 18px; }
        .step { display: grid; grid-template-columns: auto 1fr; gap: 28px; align-items: start; border: 1px solid var(--line); border-radius: 20px; padding: 30px 32px; background: linear-gradient(120deg, rgba(255,255,255,0.03), transparent); transition: 0.3s; }
        .step:hover { border-color: rgba(43,214,255,0.3); background: linear-gradient(120deg, rgba(43,214,255,0.06), transparent); }
        .step .n { font-family: var(--disp); font-weight: 800; font-size: 54px; line-height: 1; background: linear-gradient(150deg, var(--cyan), var(--fire)); -webkit-background-clip: text; background-clip: text; color: transparent; min-width: 72px; letter-spacing: -0.02em; }
        .step .meta { font-family: var(--body); font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--cyan); margin-bottom: 8px; font-weight: 600; }
        .step h3 { font-size: 23px; margin-bottom: 10px; }
        .step p { font-size: 15.5px; color: var(--muted); max-width: 680px; }
        
        .quote { border: 1px solid var(--line); border-radius: 24px; padding: 54px 56px; position: relative; overflow: hidden; background: radial-gradient(120% 140% at 0% 0%, rgba(43,214,255,0.08), transparent 55%), radial-gradient(120% 140% at 100% 100%, rgba(255,122,24,0.08), transparent 55%), var(--panel); }
        .quote .knight { position: absolute; top: -30px; right: 30px; font-size: 200px; line-height: 1; opacity: 0.06; font-family: var(--disp); }
        .quote p { font-size: clamp(20px, 2.4vw, 27px); font-family: var(--disp); font-weight: 500; line-height: 1.4; color: #dfe5f5; max-width: 880px; position: relative; }
        .quote .sig { margin-top: 24px; font-family: var(--body); font-size: 12px; letter-spacing: 0.08em; color: var(--cyan); text-transform: uppercase; font-weight: 600; }
        
        .toggle { display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--line); border-radius: 12px; padding: 5px; margin: 0 auto 14px; background: rgba(255,255,255,0.03); }
        .toggle button { font-family: var(--body); font-weight: 600; font-size: 14px; border: none; background: transparent; color: var(--muted); padding: 9px 18px; border-radius: 8px; cursor: pointer; transition: 0.2s; }
        .toggle button.on { color: #04111f; background: linear-gradient(100deg, var(--cyan), #8fd0ff); }
        .save-tag { display: block; text-align: center; font-family: var(--body); font-size: 12px; letter-spacing: 0.08em; color: var(--gold); text-transform: uppercase; margin-bottom: 42px; font-weight: 600; }
        .tiers { display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px; align-items: stretch; }
        .tier { border: 1px solid var(--line); border-radius: 22px; padding: 32px 28px; background: linear-gradient(170deg, rgba(255,255,255,0.03), rgba(255,255,255,0.005)); display: flex; flex-direction: column; position: relative; transition: 0.3s; }
        .tier:hover { transform: translateY(-5px); }
        .tier.pop { border-color: transparent; background: linear-gradient(170deg, rgba(43,214,255,0.1), rgba(255,122,24,0.06)); box-shadow: 0 0 0 1px rgba(255,194,77,0.5), 0 40px 90px -40px rgba(255,122,24,0.55), 0 0 70px -30px rgba(43,214,255,0.5); transform: translateY(-12px); }
        .tier.pop:hover { transform: translateY(-16px); }
        .popular { position: absolute; top: -13px; left: 50%; transform: translateX(-50%); font-family: var(--body); font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: #04111f; background: linear-gradient(100deg, var(--gold), var(--fire)); padding: 6px 16px; border-radius: 20px; font-weight: 700; white-space: nowrap; }
        .tier .piece { font-size: 40px; line-height: 1; margin-bottom: 14px; }
        .tier:nth-child(1) .piece { color: var(--cyan); }
        .tier:nth-child(2) .piece { color: #9fb4e0; }
        .tier.pop .piece { background: linear-gradient(120deg, var(--cyan), var(--gold)); -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 0 18px rgba(255,194,77,0.5)); }
        .tier .tname { font-family: var(--disp); font-weight: 700; font-size: 24px; margin-bottom: 4px; }
        .tier .tdesc { font-size: 13.5px; color: var(--muted); margin-bottom: 20px; }
        .tier .price { font-family: var(--disp); font-weight: 700; font-size: 42px; line-height: 1; margin-bottom: 2px; }
        .tier .price small { font-size: 15px; color: var(--muted); font-weight: 500; }
        .tier .per { font-family: var(--body); font-size: 12px; color: var(--dim); letter-spacing: 0.05em; margin-bottom: 24px; min-height: 16px; font-weight: 500; }
        .tier ul { list-style: none; display: flex; flex-direction: column; gap: 11px; margin-bottom: 26px; flex: 1; }
        .tier li { display: flex; gap: 10px; font-size: 14px; color: var(--muted); }
        .tier li .pc { flex: none; color: var(--gold); font-size: 13px; margin-top: 2px; }
        .tier.pop li { color: #d8dff2; }
        .tier.pop li .pc { color: var(--gold); }
        .tier .btn { width: 100%; justify-content: center; }
        
        .pricing-cta { text-align: center; margin-top: 42px; padding: 28px 40px; border-radius: 16px; background: linear-gradient(170deg, rgba(43,214,255,0.08), rgba(255,122,24,0.06)); border: 1px solid rgba(43,214,255,0.2); }
        .pricing-cta p { font-family: var(--body); font-size: 16px; color: var(--text); font-weight: 500; margin: 0; line-height: 1.5; }
        
        .faq { max-width: 780px; margin: 0 auto; display: flex; flex-direction: column; gap: 12px; }
        .fitem { border: 1px solid var(--line); border-radius: 14px; background: rgba(255,255,255,0.025); overflow: hidden; transition: 0.25s; }
        .fitem.open { border-color: rgba(43,214,255,0.35); background: rgba(43,214,255,0.04); }
        .fq { display: flex; align-items: center; justify-content: space-between; gap: 18px; padding: 20px 24px; cursor: pointer; font-family: var(--body); font-weight: 600; font-size: 16px; }
        .fq .ind { font-size: 22px; color: var(--cyan); transition: 0.3s; flex: none; }
        .fitem.open .ind { transform: rotate(45deg); }
        .fa { max-height: 0; overflow: hidden; transition: max-height 0.35s ease; color: var(--muted); font-size: 15px; }
        .fitem.open .fa { max-height: 500px; }
        .fa div { padding: 0 24px 22px; line-height: 1.6; }
        
        .final { text-align: center; border-radius: 28px; padding: 80px 40px; position: relative; overflow: hidden; background: radial-gradient(90% 120% at 50% 0%, rgba(43,214,255,0.14), transparent 60%), radial-gradient(90% 120% at 50% 120%, rgba(255,122,24,0.16), transparent 60%), var(--panel); }
        .final .board-floor { height: 48%; opacity: 0.5; }
        .final h2 { font-size: clamp(30px, 4.4vw, 52px); margin: 18px 0 16px; position: relative; }
        .final p { font-size: 18px; color: var(--muted); max-width: 560px; margin: 0 auto 30px; position: relative; }
        
        footer { border-top: 1px solid var(--line); padding: 60px 0 40px; margin-top: 30px; }
        .foot-grid { display: grid; grid-template-columns: 1.6fr 1fr 1fr; gap: 40px; margin-bottom: 42px; }
        .foot-grid .brand { margin-bottom: 16px; }
        .foot-grid p { font-size: 14px; color: var(--muted); max-width: 340px; margin-bottom: 14px; }
        .foot-grid .punch { color: var(--text); font-family: var(--body); font-weight: 600; font-size: 15px; }
        .fcol h4 { font-family: var(--body); font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--dim); margin-bottom: 16px; font-weight: 700; }
        .fcol a { display: block; font-size: 14.5px; color: var(--muted); margin-bottom: 11px; transition: 0.2s; }
        .fcol a:hover { color: var(--cyan); }
        .foot-bot { border-top: 1px solid var(--line); padding-top: 26px; font-size: 13px; color: var(--dim); font-family: var(--body); letter-spacing: 0.02em; }
        
        @media (max-width: 900px) {
          .nav-links { display: none !important; }
          .hero-grid, .compare, .foot-grid { grid-template-columns: 1fr !important; }
          .stats, .scen, .tiers { grid-template-columns: 1fr !important; }
          .hero-logo { display: none !important; }
          .tier.pop { transform: none !important; }
          .tier.pop:hover { transform: translateY(-5px) !important; }
          .quote { padding: 38px 28px !important; }
          section { padding: 70px 0 !important; }
          .step { grid-template-columns: 1fr !important; gap: 8px !important; }
        }
      `}</style>

      <Navbar />
      <Hero />
      <ProblemSection />
      <Stats />
      <Compare />
      <Scenarios />
      <SolutionSection />
      <Quote />
      <Pricing />
      <FAQ />
      <FinalCTA />
      <Footer />
    </div>
  );
}