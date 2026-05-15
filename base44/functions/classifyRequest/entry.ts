import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { raw_text, project_id } = await req.json();
    if (!raw_text) return Response.json({ error: 'raw_text is required' }, { status: 400 });

    const hourlyRate = user.hourly_rate || 100;

    // Fetch project context
    let projectContext = "";
    let snapshotContext = "";
    let latestSnapshot = null;

    if (project_id) {
      const projects = await base44.entities.Project.filter({ id: project_id });
      const project = projects[0];
      if (project) {
        projectContext = `Project name: ${project.name}\nProject description: ${project.description || "No description provided"}\nContract amount: $${project.contract_amount || 0}`;
      }

      // Fetch the most recent scope snapshot for this project
      const snapshots = await base44.entities.ScopeSnapshot.filter({ project_id });
      if (snapshots.length > 0) {
        // Sort by created_date desc, pick latest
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

    const prompt = `You are an expert scope analyst for freelancers. Given a client request and the project's scope snapshot, classify the request.

${projectContext ? `PROJECT CONTEXT:\n${projectContext}\n` : ""}
${snapshotContext ? `\n${snapshotContext}\n` : "No scope snapshot exists for this project.\n"}
FREELANCER'S HOURLY RATE: $${hourlyRate}/hr

CLIENT REQUEST:
"${raw_text}"

Classify the request as EXACTLY one of:
- in_scope: clearly in the 'IS INCLUDED' section of the scope snapshot
- out_of_scope: clearly in the 'NOT INCLUDED' section OR clearly outside the project scope
- needs_review: ambiguous — the freelancer should decide

CRITICAL RULE: If the request matches something in the 'NOT INCLUDED' section of the scope snapshot, you MUST classify it as out_of_scope with confidence >= 0.95, and set was_in_snapshot to "in_not_included".

For out_of_scope and needs_review, estimate:
- estimated_hours: realistic hours needed (0.5 to 40)
- estimated_value: estimated_hours × ${hourlyRate}

Return ONLY valid JSON, no text outside the JSON object.`;

    const result = await base44.integrations.Core.InvokeLLM({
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

    return Response.json({
      classification: result.classification || "needs_review",
      confidence: result.confidence || 0.5,
      reasoning: result.reasoning || "Could not auto-classify this request.",
      estimated_hours: result.estimated_hours || 0,
      estimated_value: result.estimated_value || 0,
      was_in_snapshot: result.was_in_snapshot || "not_in_snapshot",
      snapshot_reference: result.snapshot_reference || null,
      scope_snapshot_id: latestSnapshot?.id || null,
      scope_snapshot_title: latestSnapshot?.title || null,
      scope_snapshot_sent_at: latestSnapshot?.created_date || null,
    });

  } catch (error) {
    console.error("classifyRequest error:", error);
    return Response.json({
      classification: "needs_review",
      confidence: 0.5,
      reasoning: "We couldn't auto-classify this — your call.",
      estimated_hours: 0,
      estimated_value: 0,
      was_in_snapshot: "not_in_snapshot",
      error: error.message
    });
  }
});