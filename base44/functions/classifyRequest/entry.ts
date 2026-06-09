import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

// In-memory cache: key → { result, expiresAt }
// Scoped to the function instance; resets on cold start (acceptable for cost saving)
const classifyCache = new Map();
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

async function hashKey(text) {
  const encoder = new TextEncoder();
  const data = encoder.encode(text.toLowerCase().trim());
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { raw_text, project_id } = await req.json();
    if (!raw_text) return Response.json({ error: 'raw_text is required' }, { status: 400 });

    const hourlyRate = user.hourly_rate || 100;

    // --- Monthly AI classification limit enforcement ---
    // Plan limits: Pawn=5, Knight=50, Queen=Unlimited
    const PLAN_LIMITS = { pawn: 5, knight: 50, queen: Infinity, free: 5 };
    const rawPlan = user.plan_tier || 'free';
    const limit = PLAN_LIMITS[rawPlan] ?? 5;

    if (limit !== Infinity) {
      const today = new Date().toISOString().slice(0, 10);
      const resetDate = user.ai_classifications_reset_date;
      const usedCount = user.ai_classifications_this_month || 0;

      const needsReset = !resetDate || today.slice(0, 7) !== resetDate.slice(0, 7);
      const currentCount = needsReset ? 0 : usedCount;

      if (currentCount >= limit) {
        return Response.json({
          error: `You've used all ${limit} AI classifications for this month. Upgrade your plan to get more.`,
          limit_reached: true,
          plan: rawPlan,
          limit,
        }, { status: 429 });
      }

      await base44.auth.updateMe({
        ai_classifications_this_month: currentCount + 1,
        ai_classifications_reset_date: needsReset ? today : resetDate,
      });
    }

    // #13 — Check cache before running LLM (cache key = hash of raw_text + project_id)
    const cacheKey = await hashKey(`${raw_text}::${project_id || ''}`);
    const cached = classifyCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      console.log(`Cache hit for key ${cacheKey.slice(0, 8)}…`);
      return Response.json({ ...cached.result, cached: true });
    }

    // Fetch project context — wrapped in try/catch so invalid IDs don't crash
    let projectContext = "";
    let snapshotContext = "";
    let latestSnapshot = null;

    if (project_id) {
      let project = null;
      try {
        const projects = await base44.entities.Project.filter({ id: project_id });
        project = projects[0] || null;
      } catch (_) { /* skip — invalid or missing project_id */ }

      if (project) {
        projectContext = `Project name: ${project.name}\nProject description: ${project.description || "No description provided"}\nContract amount: $${project.contract_amount || 0}`;

        // Fetch the most recent scope snapshot for this project
        let snapshots = [];
        try { snapshots = await base44.entities.ScopeSnapshot.filter({ project_id }); } catch (_) {}

        if (snapshots.length > 0) {
          snapshots.sort((a, b) => new Date(b.created_date || 0) - new Date(a.created_date || 0));
          latestSnapshot = snapshots[0];

          let includedItems = [];
          let notIncludedItems = [];
          try { includedItems = JSON.parse(latestSnapshot.is_included_items || "[]"); } catch (_) {}
          try { notIncludedItems = JSON.parse(latestSnapshot.is_not_included_items || "[]"); } catch (_) {}

          snapshotContext = `
SCOPE SNAPSHOT (sent to client):
IS INCLUDED in scope:
${includedItems.length > 0 ? includedItems.map(i => `  - ${typeof i === 'string' ? i : i.text || i.label || JSON.stringify(i)}`).join("\n") : "  (none defined)"}

NOT INCLUDED in scope:
${notIncludedItems.length > 0 ? notIncludedItems.map(i => `  - ${typeof i === 'string' ? i : i.text || i.label || JSON.stringify(i)}`).join("\n") : "  (none defined)"}
          `.trim();
        }
      }
    }

    const prompt = `You are an expert scope analyst for freelancers. Given a client request and the project's scope snapshot, classify the request with MAXIMUM precision.

${projectContext ? `PROJECT CONTEXT:\n${projectContext}\n` : ""}
${snapshotContext ? `\n${snapshotContext}\n` : "No scope snapshot exists for this project.\n"}
FREELANCER'S HOURLY RATE: $${hourlyRate}/hr

CLIENT REQUEST:
"${raw_text}"

CLASSIFICATION RULES (in priority order):
1. EXACT MATCH with 'NOT INCLUDED' section → out_of_scope (confidence: 0.98-1.0)
   - Direct keyword match (e.g., client says "dark mode" and snapshot says "dark mode not included")
   - Semantic equivalence (e.g., client says "change the interface colors" and snapshot says "color theming excluded")
   - Superset match (e.g., client asks for "redesign" and snapshot excludes "design changes")

2. VAGUE LANGUAGE WITH ACTION VERBS → needs_review (confidence: 0.75-0.85)
   - CRITICAL: Phrases like "quick favor", "just quickly", "tweak", "minor change", "small adjustment" with action verbs
   - These sound small but often expand into scope creep
   - DO NOT classify as out_of_scope — the vagueness requires human judgment
   - Examples: "Quick favor - can you just quickly adjust...", "Minor change to...", "Can we tweak..."

3. EXACT MATCH with 'IS INCLUDED' section → in_scope (confidence: 0.95-1.0)
   - Clear alignment with included deliverables

4. CLEARLY OUTSIDE PROJECT SCOPE → out_of_scope (confidence: 0.90-0.97)
   - Unrelated to project domain entirely
   - Would require different skills/tools
   - Contradicts project objectives

5. AMBIGUOUS/UNCLEAR → needs_review (confidence: 0.50-0.85)
   - Could reasonably fit either way
   - Depends on interpretation
   - Requires freelancer judgment

CONFIDENCE LEVELS:
- 0.98-1.0: Unambiguous match with snapshot (either included or excluded)
- 0.90-0.97: Clear classification but minor interpretation needed
- 0.80-0.89: Strong evidence but some ambiguity remains
- 0.50-0.79: Genuine ambiguity — needs_review
- Below 0.50: Not applicable

CRITICAL RULES:
- If request matches 'NOT INCLUDED', MUST be out_of_scope with confidence >= 0.95
- If request matches 'IS INCLUDED', MUST be in_scope with confidence >= 0.95
- ONLY use needs_review if truly ambiguous
- Confidence MUST reflect certainty (not default to 0.5)

For out_of_scope and needs_review, estimate:
- estimated_hours: realistic hours needed (0.5 to 40)
- estimated_value: estimated_hours × ${hourlyRate}

FEW-SHOT EXAMPLES (use these to calibrate your reasoning):

EXAMPLE 1 — IN SCOPE:
Snapshot includes: "Homepage design with 5 sections", "Contact form", "Mobile responsive layout"
Snapshot excludes: "Blog", "E-commerce / shop", "Third-party integrations"
Client request: "Can you add a hover animation to the nav links?"
→ classification: "in_scope", confidence: 0.91, was_in_snapshot: "in_included"
→ reasoning: "Hover animations are a standard part of the homepage design already included in scope. This is a minor polish request within the agreed deliverable."

EXAMPLE 2 — OUT OF SCOPE:
Snapshot includes: "Brand identity kit (logo, colors, fonts)", "Style guide PDF"
Snapshot excludes: "Website design", "Social media graphics", "Print materials"
Client request: "While you're at it, can you design a banner for our Instagram launch?"
→ classification: "out_of_scope", confidence: 0.97, was_in_snapshot: "in_not_included"
→ reasoning: "Social media graphics are explicitly listed in the NOT INCLUDED section. This is a clear scope addition that warrants a change order."

EXAMPLE 3 — NEEDS REVIEW:
Snapshot includes: "SEO copywriting for 10 pages", "Keyword research"
Snapshot excludes: "Paid ad copy", "Email newsletter copy"
Client request: "Can you quickly tweak the copy on the About page? Just a minor adjustment."
→ classification: "needs_review", confidence: 0.72, was_in_snapshot: "not_in_snapshot"
→ reasoning: "The About page is in scope but 'tweak' is vague — it could mean fixing a typo (trivial) or a full rewrite (out of scope). Needs freelancer judgment on extent of work."

Return ONLY valid JSON, no text outside the JSON object.`;

    const result = await base44.integrations.Core.InvokeLLM({
      model: "claude_haiku_4_5",
      prompt,
      response_json_schema: {
        type: "object",
        properties: {
          classification: { type: "string", enum: ["in_scope", "out_of_scope", "needs_review"] },
          confidence: { type: "number" },
          reasoning: { type: "string" },
          estimated_hours: { type: "number" },
          estimated_value: { type: "number" },
          was_in_snapshot: { type: "string", enum: ["in_included", "in_not_included", "not_in_snapshot"] },
          snapshot_reference: { type: "string" }
        },
        required: ["classification", "confidence", "reasoning", "was_in_snapshot"]
      }
    });

    const classification = result.classification || "needs_review";
    const confidence = result.confidence || 0.5;

    const payload = {
      classification,
      confidence,
      reasoning: result.reasoning || "Could not auto-classify this request.",
      estimated_hours: result.estimated_hours || 0,
      estimated_value: result.estimated_value || 0,
      was_in_snapshot: result.was_in_snapshot || "not_in_snapshot",
      snapshot_reference: result.snapshot_reference || null,
      scope_snapshot_id: latestSnapshot?.id || null,
      scope_snapshot_title: latestSnapshot?.title || null,
      scope_snapshot_sent_at: latestSnapshot?.created_date || null,
    };

    // #13 — Store in cache with 7-day TTL
    classifyCache.set(cacheKey, { result: payload, expiresAt: Date.now() + CACHE_TTL_MS });

    return Response.json(payload);

  } catch (error) {
    console.error("classifyRequest error:", error);
    return Response.json({
      classification: "needs_review",
      confidence: 0.5,
      reasoning: "We couldn't auto-classify this — your call.",
      estimated_hours: 0,
      estimated_value: 0,
      was_in_snapshot: "not_in_snapshot",
    });
  }
});