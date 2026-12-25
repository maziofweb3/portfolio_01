-- MCP agent infrastructure
-- Stores hashed API tokens created from /cms/mcp and an audit trail of tool calls.
-- All access happens from Next.js route handlers with the service role key, so
-- RLS is enabled with no anon/authenticated policies (deny by default).

create table if not exists public.mcp_tokens (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  token_prefix text not null unique,
  token_hash text not null unique,
  scopes text[] not null default '{}'::text[],
  created_by text,
  created_at timestamptz not null default now(),
  last_used_at timestamptz,
  revoked_at timestamptz
);

create index if not exists mcp_tokens_prefix_active_idx
  on public.mcp_tokens (token_prefix)
  where revoked_at is null;

create table if not exists public.mcp_audit_log (
  id bigint generated always as identity primary key,
  token_id uuid references public.mcp_tokens(id) on delete set null,
  token_name text,
  tool_name text not null,
  status text not null check (status in ('ok', 'error')),
  duration_ms integer,
  error text,
  args jsonb,
  created_at timestamptz not null default now()
);

create index if not exists mcp_audit_log_created_at_idx
  on public.mcp_audit_log (created_at desc);

create index if not exists mcp_audit_log_token_id_idx
  on public.mcp_audit_log (token_id);

alter table public.mcp_tokens enable row level security;
alter table public.mcp_audit_log enable row level security;

revoke all on table public.mcp_tokens from anon, authenticated;
revoke all on table public.mcp_audit_log from anon, authenticated;
