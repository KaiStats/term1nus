import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

// Decode a Gmail message part body (base64url encoded)
function decodeBody(data) {
  if (!data) return "";
  const base64 = data.replace(/-/g, '+').replace(/_/g, '/');
  try {
    return atob(base64);
  } catch {
    return "";
  }
}

// Recursively extract plain text from Gmail message parts
function extractPlainText(payload) {
  if (!payload) return "";
  if (payload.mimeType === "text/plain" && payload.body?.data) {
    return decodeBody(payload.body.data);
  }
  if (payload.parts) {
    for (const part of payload.parts) {
      const text = extractPlainText(part);
      if (text) return text;
    }
  }
  return "";
}

// Get header value from Gmail message headers
function getHeader(headers, name) {
  return headers?.find(h => h.name.toLowerCase() === name.toLowerCase())?.value || "";
}

// Strip quoted reply text — keep only the forwarded/original part
function extractForwardedContent(body) {
  // Try to find forwarded message marker
  const forwardMarkers = [
    /[-–—]{3,}\s*Forwarded message\s*[-–—]{3,}/i,
    /Begin forwarded message/i,
    /---------- Forwarded message ----------/i,
  ];
  for (const marker of forwardMarkers) {
    const idx = body.search(marker);
    if (idx !== -1) {
      // Return everything after the forwarded marker
      const afterMarker = body.slice(idx);
      // Strip the marker line itself, keep the content
      const lines = afterMarker.split('\n');
      // Skip header lines (From:, Date:, Subject:, To:) and return the message body
      let contentStart = 0;
      for (let i = 0; i < lines.length; i++) {
        if (/^(from|date|subject|to|cc):/i.test(lines[i].trim())) continue;
        if (lines[i].trim() === '') continue;
        contentStart = i;
        break;
      }
      return lines.slice(contentStart).join('\n').trim();
    }
  }
  // No forwarded marker — treat entire body as the request (direct email)
  return body.trim();
}

Deno.serve(async (req) => {
  try {
    const body = await req.json();
    const base44 = createClientFromRequest(req);

    const messageIds = body.data?.new_message_ids ?? [];
    if (messageIds.length === 0) {
      return Response.json({ ok: true, processed: 0 });
    }

    const { accessToken } = await base44.asServiceRole.connectors.getConnection('gmail');
    const authHeader = { Authorization: `Bearer ${accessToken}` };

    // Get the connected user (app builder)
    const users = await base44.asServiceRole.entities.User.filter({ role: 'admin' });
    const owner = users[0];
    if (!owner) return Response.json({ error: 'No admin user found' }, { status: 500 });

    // Load all projects for this user to match by client email
    const projects = await base44.asServiceRole.entities.Project.filter({ user_id: owner.id });
    const clients = await base44.asServiceRole.entities.Client.list();
    const clientMap = {};
    clients.forEach(c => { clientMap[c.id] = c; });

    let processed = 0;

    for (const messageId of messageIds) {
      const res = await fetch(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${messageId}?format=full`,
        { headers: authHeader }
      );
      if (!res.ok) continue;
      const message = await res.json();

      const headers = message.payload?.headers || [];
      const subject = getHeader(headers, 'subject');
      const from = getHeader(headers, 'from');

      // Extract plain text body
      const rawBody = extractPlainText(message.payload);
      if (!rawBody) continue;

      const requestText = extractForwardedContent(rawBody);
      if (!requestText || requestText.length < 10) continue;

      // Try to match an existing project by looking for a client email in the From/forwarded headers
      // Extract email from "Name <email@domain.com>" format
      const emailMatch = rawBody.match(/from:\s*.*?([a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,})/i)
        || from.match(/([a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,})/);
      const senderEmail = emailMatch?.[1]?.toLowerCase();

      // Find a matching project via client email
      let matchedProjectId = null;
      if (senderEmail) {
        const matchedClient = clients.find(c => c.email?.toLowerCase() === senderEmail);
        if (matchedClient) {
          const clientProject = projects.find(p => p.client_id === matchedClient.id && p.status === 'active');
          if (clientProject) matchedProjectId = clientProject.id;
        }
      }

      // Create the Request record
      const newRequest = await base44.asServiceRole.entities.Request.create({
        raw_text: requestText,
        source: 'email_forward',
        project_id: matchedProjectId || null,
        ai_classification: 'needs_review',
        ai_confidence: 0,
        description: `From: ${from}\nSubject: ${subject}`,
      });

      console.log(`Created request ${newRequest.id} from email: ${subject}`);

      // Run AI classification via the classifyRequest function (as service role)
      try {
        const classifyRes = await base44.asServiceRole.functions.invoke('classifyRequest', {
          raw_text: requestText,
          project_id: matchedProjectId || null,
        });

        if (classifyRes?.classification) {
          await base44.asServiceRole.entities.Request.update(newRequest.id, {
            ai_classification: classifyRes.classification,
            ai_confidence: classifyRes.confidence || 0,
            ai_reasoning: classifyRes.reasoning || '',
            was_in_snapshot: classifyRes.was_in_snapshot || 'not_in_snapshot',
            estimated_hours: classifyRes.estimated_hours || 0,
            estimated_value: classifyRes.estimated_value || 0,
            scope_snapshot_id: classifyRes.scope_snapshot_id || null,
          });
          console.log(`Classified request ${newRequest.id} as ${classifyRes.classification}`);
        }
      } catch (classifyErr) {
        console.error(`Classification failed for request ${newRequest.id}:`, classifyErr.message);
      }

      processed++;
    }

    return Response.json({ ok: true, processed });
  } catch (error) {
    console.error('gmailInboxWatcher error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});