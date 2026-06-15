import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function Privacy() {
  const navigate = useNavigate();

  return (
    <div className="min-h-dvh bg-slate-950 text-white">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur border-b border-white/10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <button onClick={() => navigate("/")} className="text-white/50 hover:text-white transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="font-semibold">Privacy Policy</span>
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-3xl mx-auto px-4 py-12 space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Privacy Policy</h1>
          <p className="text-white/40 text-sm">Last updated: June 15, 2026</p>
        </div>

        <section className="space-y-6 text-white/70 leading-relaxed">
          <div>
            <h2 className="text-xl font-semibold text-white mb-3">1. Information We Collect</h2>
            <p>We collect information you provide directly to us when you create an account, including your name, email address, and payment information. We also collect data you input into the platform (project details, scope snapshots, client requests, change orders).</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-3">2. How We Use Your Information</h2>
            <p>We use the information we collect to: provide, maintain, and improve our services; process your transactions; send you technical notices and support messages; communicate with you about products, services, and events; and comply with legal obligations.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-3">3. Data Storage and Security</h2>
            <p>Your data is stored on secure servers with industry-standard encryption (256-bit AES). We implement appropriate technical and organizational measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-3">4. Information Sharing</h2>
            <p>We do not sell your personal data. We may share your information with: service providers who perform services on our behalf (payment processing, hosting); in response to legal requests or to comply with applicable laws; or with your explicit consent.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-3">5. Your Rights</h2>
            <p>You have the right to: access your personal data; correct inaccurate data; delete your data (subject to legal obligations); export your data in a portable format; and opt out of marketing communications. To exercise these rights, contact us at privacy@term1nus.com.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-3">6. Cookies and Tracking</h2>
            <p>We use cookies and similar tracking technologies to collect information about your browsing activities. You can control cookies through your browser settings, but disabling cookies may limit your ability to use certain features of our service.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-3">7. Children's Privacy</h2>
            <p>Our service is not intended for children under 18 years of age. We do not knowingly collect personal information from children under 18. If we learn we have collected such information, we will delete it promptly.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-3">8. Changes to This Policy</h2>
            <p>We may update this privacy policy from time to time. We will notify you of any changes by posting the new policy on this page and updating the "Last updated" date.</p>
          </div>

          <div id="cookies">
            <h2 className="text-xl font-semibold text-white mb-3">6. Cookies and Tracking</h2>
            <p>We use cookies and similar tracking technologies to collect information about your browsing activities. You can control cookies through your browser settings, but disabling cookies may limit your ability to use certain features of our service.</p>
          </div>

          <div id="data-rights">
            <h2 className="text-xl font-semibold text-white mb-3">7. Your Rights (DPA)</h2>
            <p>You have the right to: access your personal data; correct inaccurate data; delete your data (subject to legal obligations); export your data in a portable format; and opt out of marketing communications. To exercise these rights, contact us at privacy@term1nus.com.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-3">8. Children's Privacy</h2>
            <p>Our service is not intended for children under 18 years of age. We do not knowingly collect personal information from children under 18. If we learn we have collected such information, we will delete it promptly.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-3">9. Changes to This Policy</h2>
            <p>We may update this privacy policy from time to time. We will notify you of any changes by posting the new policy on this page and updating the "Last updated" date.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-3">10. Contact Us</h2>
            <p>For questions about this privacy policy or our data practices, contact us at privacy@term1nus.com.</p>
          </div>
        </section>

        <div className="pt-8 border-t border-white/10">
          <p className="text-white/30 text-sm">
            Term1nus is committed to protecting your privacy and maintaining compliance with GDPR and applicable data protection regulations.
          </p>
        </div>
      </main>
    </div>
  );
}