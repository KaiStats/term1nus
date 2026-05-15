import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { raw_text, project_id } = await req.json();
    if (!raw_text) return Response.json({ error: 'raw_text is required' }, { status: 400 });

    // Fetch project context
    let projectContext = "";
    let deliverables = [];
    if (project_id) {
      const projects = await base44.entities.Project.filter({ id: project_id });
      const project = projects[0];
      if (project) {
        projectContext = `
Project name: ${project.name}
Project description / defined scope: ${project.description || "No description provided"}
Contract amount: $${project.contract_amount || 0}
        `.trim();
        deliverables = await base44.entities.Deliverable.filter({ project_id });
      }
    }

    const deliverablesText = deliverables.length > 0
      ? deliverables.map(d => `- ${d.name}: ${d.description || ""}`).join("\n")
      : "No deliverables defined.";

    const hourlyRate = user.hourly_rate || 100;

    const prompt = `You are an expert in freelance project management and scope management. Given a client request and the project's defined scope, classify the request.

PROJECT CONTEXT:
${projectContext || "No project context provided."}

DELIVERABLES:
${deliverablesText}

FREELANCER'S HOURLY RATE: $${hourlyRate}/hr

CLIENT REQUEST:
"${raw_text}"

Classify the request as exactly one of:
- in_scope: clearly part of the original deliverables
- out_of_scope: clearly NOT part of the original deliverables; should be billed extra
- needs_review: ambiguous; user should make the call
- minor_revision: a small change that's reasonable to include in the scope

For out_of_scope and needs_review, also estimate:
- estimated_hours: how long this would realistically take (be realistic, 0.5 to 40 hours)
- estimated_value: estimated_hours × ${hourlyRate} (the hourly rate)

Return ONLY valid JSON with no explanation outside the JSON.`;

    const result = await base44.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: {
          classification: {
            type: "string",
            enum: ["in_scope", "out_of_scope", "needs_review", "minor_revision"]
          },
          confidence: { type: "number" },
          reasoning: { type: "string" },
          estimated_hours: { type: "number" },
          estimated_value: { type: "number" }
        },
        required: ["classification", "confidence", "reasoning"]
      }
    });

    return Response.json({
      classification: result.classification || "needs_review",
      confidence: result.confidence || 0.5,
      reasoning: result.reasoning || "Could not auto-classify this request.",
      estimated_hours: result.estimated_hours || 0,
      estimated_value: result.estimated_value || 0,
    });

  } catch (error) {
    console.error("classifyRequest error:", error);
    return Response.json({
      classification: "needs_review",
      confidence: 0.5,
      reasoning: "We couldn't auto-classify this — your call.",
      estimated_hours: 0,
      estimated_value: 0,
      error: error.message
    });
  }
});