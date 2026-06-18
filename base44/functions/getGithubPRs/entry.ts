import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { accessToken } = await base44.asServiceRole.connectors.getConnection('github');

    const res = await fetch('https://api.github.com/repos/KaiStats/Term1nus/pulls?state=open&per_page=20', {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Accept': 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
      },
    });

    if (!res.ok) throw new Error(`GitHub API error: ${res.status} ${await res.text()}`);

    const prs = await res.json();

    const simplified = prs.map(pr => ({
      id: pr.number,
      title: pr.title,
      author: pr.user?.login,
      author_avatar: pr.user?.avatar_url,
      url: pr.html_url,
      created_at: pr.created_at,
      updated_at: pr.updated_at,
      draft: pr.draft,
      labels: pr.labels?.map(l => ({ name: l.name, color: l.color })) || [],
      branch: pr.head?.ref,
      reviewers: pr.requested_reviewers?.map(r => r.login) || [],
    }));

    return Response.json({ pull_requests: simplified });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});