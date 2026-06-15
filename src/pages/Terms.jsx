import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function Terms() {
  const navigate = useNavigate();

  return (
    <div className="min-h-dvh bg-slate-950 text-white">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur border-b border-white/10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <button onClick={() => navigate("/")} className="text-white/50 hover:text-white transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="font-semibold">Terms of Service</span>
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-3xl mx-auto px-4 py-12 space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Terms of Service</h1>
          <p className="text-white/40 text-sm">Last updated: June 15, 2026</p>
        </div>

        <section className="space-y-6 text-white/70 leading-relaxed">
          <div>
            <h2 className="text-xl font-semibold text-white mb-3">1. Agreement to Terms</h2>
            <p>By accessing or using Term1nus, you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using or accessing this site.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-3">2. Use License</h2>
            <p>Permission is granted to temporarily download one copy of the materials on Term1nus for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title, and under this license you may not: modify or copy the materials; use the materials for any commercial purpose or for any public display; attempt to decompile or reverse engineer any software contained on Term1nus; or remove any copyright or other proprietary notations from the materials.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-3">3. Scope of Service</h2>
            <p>Term1nus provides scope creep protection tools for freelancers, including Scope Snapshot™, change order generation, and revision tracking. Term1nus does not provide legal advice. The documents and templates generated are for informational purposes and should be reviewed by qualified legal counsel for your specific situation.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-3">4. Disclaimer</h2>
            <p>The materials on Term1nus are provided on an 'as is' basis. Term1nus makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-3">5. Limitations</h2>
            <p>In no event shall Term1nus or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on Term1nus, even if Term1nus or an authorized representative has been notified orally or in writing of the possibility of such damage.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-3">6. Subscription Terms</h2>
            <p>Term1nus offers subscription plans (Pawn, Knight, Queen) with 14-day free trials. After the trial period, your chosen plan will be billed monthly or annually according to your selection. You may cancel at any time. Cancellations take effect at the end of the current billing period.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-3">7. Modifications</h2>
            <p>Term1nus may revise these terms of service at any time without notice. By using this website you are agreeing to be bound by the then current version of these terms of service.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-3">8. Governing Law</h2>
            <p>These terms and conditions are governed by and construed in accordance with the laws of the United States and you irrevocably submit to the exclusive jurisdiction of the courts in that location.</p>
          </div>
        </section>

        <div className="pt-8 border-t border-white/10">
          <p className="text-white/30 text-sm">
            Questions? Contact us at <a href="/contact" className="text-emerald-400 hover:underline">support@term1nus.com</a>
          </p>
        </div>
      </main>
    </div>
  );
}