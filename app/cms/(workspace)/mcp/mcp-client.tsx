'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
    Activity,
    AlertTriangle,
    ArrowLeft,
    Bot,
    BookOpen,
    Check,
    Clock,
    Copy,
    KeyRound,
    Loader2,
    Plus,
    RefreshCw,
    ShieldCheck,
    Terminal,
    Trash2,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CmsEditorSkeleton } from '@/components/loading/skeletons';
import {
    CmsField,
    CmsSectionCard,
    cmsInputClass,
} from '@/components/cms/cms-ui';
import { useUiTheme } from '@/components/ui-theme-provider';
import type { McpScope } from '@/lib/mcp/catalog';

type McpTokenRecord = {
    id: string;
    name: string;
    token_prefix: string;
    scopes: McpScope[];
    created_by: string | null;
    created_at: string;
    last_used_at: string | null;
    revoked_at: string | null;
};

type McpAuditEntry = {
    id: number;
    token_id: string | null;
    token_name: string | null;
    tool_name: string;
    status: 'ok' | 'error';
    duration_ms: number | null;
    error: string | null;
    args: Record<string, unknown> | null;
    created_at: string;
};

type McpScopeInfo = {
    id: McpScope;
    label: string;
    description: string;
};

type McpToolInfo = {
    name: string;
    title: string;
    description: string;
    category: 'discovery' | 'blog' | 'cms';
    requiredScopes: McpScope[];
};

type McpConfigResponse = {
    configured: boolean;
    envTokenConfigured: boolean;
    endpoint: string;
    tokens: McpTokenRecord[];
    audit: McpAuditEntry[];
    scopes: McpScopeInfo[];
    tools: McpToolInfo[];
};

type CreatedToken = {
    token: string;
    record: McpTokenRecord;
};

const SCOPE_PRESETS: { label: string; scopes: McpScope[] }[] = [
    {
        label: 'Blog writer',
        scopes: ['blog:read', 'blog:write', 'cms:read'],
    },
    {
        label: 'Full CMS',
        scopes: ['blog:read', 'blog:write', 'cms:read', 'cms:write'],
    },
    {
        label: 'Read only',
        scopes: ['blog:read', 'cms:read'],
    },
];

function formatDate(value: string | null) {
    if (!value) return 'Never';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

function scopeTone(scope: string) {
    if (scope === 'blog:write' || scope === 'cms:write') {
        return 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300';
    }
    if (scope === 'mcp:admin') {
        return 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-200';
    }
    return 'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-200';
}

export default function McpCmsClient({ origin }: { origin: string }) {
    const { isEditorial, isPrint } = useUiTheme();
    const isSerif = isEditorial || isPrint;
    const [data, setData] = useState<McpConfigResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState('');

    const [name, setName] = useState('Blog writing agent');
    const [selectedScopes, setSelectedScopes] = useState<McpScope[]>([
        'blog:read',
        'blog:write',
        'cms:read',
    ]);
    const [creating, setCreating] = useState(false);
    const [createdToken, setCreatedToken] = useState<CreatedToken | null>(null);
    const [revokingId, setRevokingId] = useState<string | null>(null);
    const [copiedKey, setCopiedKey] = useState<string | null>(null);

    const loadConfig = useCallback(async (options?: { silent?: boolean }) => {
        if (options?.silent) setRefreshing(true);
        else setLoading(true);
        try {
            const response = await fetch('/api/cms/mcp', { cache: 'no-store' });
            const body = await response.json().catch(() => null);
            if (!response.ok) {
                throw new Error(body?.error || 'Failed to load MCP settings');
            }
            setData(body as McpConfigResponse);
            setError('');
        } catch (loadError) {
            setError(
                loadError instanceof Error
                    ? loadError.message
                    : 'Failed to load MCP settings'
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        let cancelled = false;
        const fetchConfig = async () => {
            try {
                const response = await fetch('/api/cms/mcp', {
                    cache: 'no-store',
                });
                const body = await response.json().catch(() => null);
                if (cancelled) return;
                if (!response.ok) {
                    throw new Error(body?.error || 'Failed to load MCP settings');
                }
                setData(body as McpConfigResponse);
                setError('');
            } catch (loadError) {
                if (cancelled) return;
                setError(
                    loadError instanceof Error
                        ? loadError.message
                        : 'Failed to load MCP settings'
                );
            } finally {
                if (!cancelled) setLoading(false);
            }
        };
        void fetchConfig();
        return () => {
            cancelled = true;
        };
    }, []);

    const endpoint = useMemo(() => {
        const path = data?.endpoint || '/api/mcp';
        return `${origin.replace(/\/+$/, '')}${path}`;
    }, [data?.endpoint, origin]);

    const copyText = async (value: string, key: string) => {
        try {
            await navigator.clipboard.writeText(value);
            setCopiedKey(key);
            toast.success('Copied to clipboard');
            window.setTimeout(() => {
                setCopiedKey((current) => (current === key ? null : current));
            }, 1800);
        } catch {
            toast.error('Could not copy. Select and copy manually.');
        }
    };

    const toggleScope = (scope: McpScope) => {
        setSelectedScopes((current) =>
            current.includes(scope)
                ? current.filter((entry) => entry !== scope)
                : [...current, scope]
        );
    };

    const applyPreset = (scopes: McpScope[]) => {
        setSelectedScopes(scopes);
    };

    const handleCreate = async (event: React.FormEvent) => {
        event.preventDefault();
        if (creating) return;
        if (!name.trim()) {
            toast.error('Give this token a name so you remember where it is used.');
            return;
        }
        if (selectedScopes.length === 0) {
            toast.error('Pick at least one scope');
            return;
        }
        setCreating(true);
        try {
            const response = await fetch('/api/cms/mcp/tokens', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: name.trim(),
                    scopes: selectedScopes,
                }),
            });
            const body = await response.json().catch(() => null);
            if (!response.ok) {
                throw new Error(body?.error || 'Failed to create MCP token');
            }
            setCreatedToken(body as CreatedToken);
            toast.success('MCP token created');
            await loadConfig({ silent: true });
        } catch (createError) {
            toast.error('Failed to create token', {
                description:
                    createError instanceof Error
                        ? createError.message
                        : undefined,
            });
        } finally {
            setCreating(false);
        }
    };

    const handleRevoke = async (token: McpTokenRecord) => {
        if (
            !window.confirm(
                `Revoke "${token.name}"? Any agent using this token will be disconnected immediately.`
            )
        ) {
            return;
        }
        setRevokingId(token.id);
        try {
            const response = await fetch(
                `/api/cms/mcp/tokens?id=${encodeURIComponent(token.id)}`,
                { method: 'DELETE' }
            );
            const body = await response.json().catch(() => null);
            if (!response.ok) {
                throw new Error(body?.error || 'Failed to revoke token');
            }
            toast.success('Token revoked');
            await loadConfig({ silent: true });
        } catch (revokeError) {
            toast.error('Failed to revoke token', {
                description:
                    revokeError instanceof Error
                        ? revokeError.message
                        : undefined,
            });
        } finally {
            setRevokingId(null);
        }
    };

    const categoryLabel: Record<McpToolInfo['category'], string> = {
        discovery: 'Discovery',
        blog: 'Blog',
        cms: 'CMS',
    };

    if (loading) {
        return <CmsEditorSkeleton title="Loading MCP settings..." />;
    }

    const tools = data?.tools || [];
    const activeTokens = (data?.tokens || []).filter((token) => !token.revoked_at);
    const revokedTokens = (data?.tokens || []).filter(
        (token) => token.revoked_at
    );

    const openCodeSnippet = `{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "servers": {
      "portfolio-cms": {
        "type": "remote",
        "url": "${endpoint}",
        "oauth": false,
        "protocol": "legacy",
        "headers": {
          "Authorization": "Bearer {env:PORTFOLIO_MCP_TOKEN}"
        }
      }
    }
  }
}`;

    const claudeCodeSnippet = `export PORTFOLIO_MCP_TOKEN="mz_mcp_..."
claude mcp add --transport http portfolio-cms ${endpoint} \\
  --header "Authorization: Bearer $PORTFOLIO_MCP_TOKEN"`;

    const genericSnippet = `{
  "mcpServers": {
    "portfolio-cms": {
      "type": "http",
      "url": "${endpoint}",
      "headers": {
        "Authorization": "Bearer YOUR_MCP_TOKEN"
      }
    }
  }
}`;

    const curlSnippet = `curl -s ${endpoint} \\
  -H "Authorization: Bearer YOUR_MCP_TOKEN" \\
  -H "Content-Type: application/json" \\
  -H "Accept: application/json, text/event-stream" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'`;

    const publicCurlSnippet = `curl -s ${endpoint} \\
  -H "Content-Type: application/json" \\
  -H "Accept: application/json, text/event-stream" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"list_blogs","arguments":{}}}'`;

    return (
        <div className="flex min-h-full flex-col">
            <header className="sticky top-0 z-30 shrink-0 border-b border-border bg-background/95 backdrop-blur-md">
                <div className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-6">
                    <div className="flex min-w-0 items-center gap-3">
                        <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="h-8 border-border bg-background text-muted-foreground hover:bg-secondary hover:text-foreground"
                        >
                            <Link href="/cms">
                                <ArrowLeft className="h-3.5 w-3.5" />
                                <span className="hidden sm:inline">Overview</span>
                            </Link>
                        </Button>
                        <div className="min-w-0">
                            <p className="text-[10px] font-semibold uppercase tracking-widest text-primary">
                                Agent infrastructure
                            </p>
                            <h1
                                className={
                                    isSerif
                                        ? 'flex items-center gap-2 truncate font-display text-xl font-medium tracking-tight text-foreground sm:text-2xl'
                                        : 'flex items-center gap-2 truncate text-lg font-bold text-foreground sm:text-xl'
                                }
                            >
                                <Bot className="h-4 w-4 text-primary" />
                                MCP & Agent Access
                            </h1>
                            <p className="hidden max-w-2xl truncate text-[11px] text-muted-foreground sm:block">
                                Connect any MCP-capable agent to write blogs and
                                manage the portfolio CMS.
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => void loadConfig({ silent: true })}
                            disabled={refreshing}
                            className="h-8 border-border bg-background text-muted-foreground hover:bg-secondary hover:text-foreground"
                        >
                            <RefreshCw
                                className={`h-3.5 w-3.5 ${
                                    refreshing ? 'animate-spin' : ''
                                }`}
                            />
                            Refresh
                        </Button>
                    </div>
                </div>
            </header>

            <div className="flex-1 space-y-5 p-4 pb-14 lg:p-6">
                {error && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-500/30 bg-rose-500/5 px-4 py-3 text-xs text-rose-700 dark:text-rose-200">
                        <span className="flex items-center gap-2">
                            <AlertTriangle className="h-4 w-4 shrink-0" />
                            {error}
                        </span>
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => void loadConfig()}
                            className="h-7 border-rose-500/30 bg-secondary/30 text-rose-800 dark:text-rose-100 hover:bg-rose-500/10"
                        >
                            Retry
                        </Button>
                    </div>
                )}

                {data && !data.configured && (
                    <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4 text-xs leading-relaxed text-amber-950 dark:text-amber-100">
                        <p className="flex items-center gap-2 font-semibold text-amber-700 dark:text-amber-300">
                            <AlertTriangle className="h-4 w-4 shrink-0" />
                            MCP token tables are not installed in Supabase yet.
                        </p>
                        <p className="mt-2 text-amber-900/80 dark:text-amber-950 dark:text-amber-100/80">
                            Apply{' '}
                            <code className="rounded bg-secondary/40 px-1.5 py-0.5 font-mono text-[11px] text-amber-700 dark:text-amber-300">
                                supabase/migrations/20261225000000_add_mcp_tables.sql
                            </code>{' '}
                            in the Supabase SQL editor, then refresh this page.
                            Until then, CMS-created tokens are disabled.
                            {data.envTokenConfigured
                                ? ' A static MCP_API_TOKEN environment variable is configured and can still connect.'
                                : ''}
                        </p>
                    </div>
                )}

                {createdToken && (
                    <div className="rounded-lg border-2 border-amber-500/40 bg-amber-500/10 p-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <p className="flex items-center gap-2 text-sm font-semibold text-amber-950 dark:text-amber-100">
                                    <KeyRound className="h-4 w-4" />
                                    Copy this token now — it is shown once
                                </p>
                                <p className="mt-1 text-xs text-amber-900/75 dark:text-amber-950 dark:text-amber-100/75">
                                    {createdToken.record.name} ·{' '}
                                    {createdToken.record.scopes.join(', ')}
                                </p>
                            </div>
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => setCreatedToken(null)}
                                className="h-7 border-amber-500/30 bg-secondary/30 text-amber-950 dark:text-amber-100 hover:bg-card"
                            >
                                Dismiss
                            </Button>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                            <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap rounded-md border border-amber-500/30 bg-card px-3 py-2 font-mono text-xs text-amber-950 dark:text-amber-100">
                                {createdToken.token}
                            </code>
                            <Button
                                type="button"
                                size="sm"
                                onClick={() =>
                                    void copyText(
                                        createdToken.token,
                                        'created-token'
                                    )
                                }
                                className="h-9 bg-amber-500 text-black hover:bg-amber-400"
                            >
                                {copiedKey === 'created-token' ? (
                                    <Check className="h-3.5 w-3.5" />
                                ) : (
                                    <Copy className="h-3.5 w-3.5" />
                                )}
                                Copy token
                            </Button>
                        </div>
                    </div>
                )}

                <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                    <div className="space-y-5">
                        <CmsSectionCard
                            title="Create an agent token"
                            description="Tokens are hashed in Supabase and can be revoked at any time. Pick the smallest set of scopes the agent needs."
                            icon={KeyRound}
                        >
                            <form
                                onSubmit={handleCreate}
                                aria-busy={creating}
                                className="space-y-4"
                            >
                                <CmsField
                                    label="Token name"
                                    htmlFor="mcp-token-name"
                                    hint="Use a name that identifies the agent, machine or workflow."
                                >
                                    <Input
                                        id="mcp-token-name"
                                        value={name}
                                        onChange={(event) =>
                                            setName(event.target.value)
                                        }
                                        className={cmsInputClass}
                                        placeholder="Blog writing agent"
                                        disabled={creating}
                                    />
                                </CmsField>

                                <div className="space-y-2">
                                    <p className="text-sm font-medium text-foreground/85">
                                        Quick presets
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        {SCOPE_PRESETS.map((preset) => (
                                            <button
                                                key={preset.label}
                                                type="button"
                                                onClick={() =>
                                                    applyPreset(preset.scopes)
                                                }
                                                className="rounded-full border border-border bg-secondary/40 px-3 py-1 text-xs text-foreground/85 transition hover:border-primary/60 hover:text-foreground"
                                            >
                                                {preset.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <p className="text-sm font-medium text-foreground/85">
                                        Scopes
                                    </p>
                                    <div className="space-y-2">
                                        {(data?.scopes || []).map((scope) => {
                                            const checked =
                                                selectedScopes.includes(
                                                    scope.id
                                                );
                                            return (
                                                <label
                                                    key={scope.id}
                                                    className={`flex cursor-pointer items-start gap-3 rounded-md border p-3 transition ${
                                                        checked
                                                            ? 'border-primary/50 bg-primary/10'
                                                            : 'border-border bg-secondary/30 hover:border-input'
                                                    }`}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={checked}
                                                        onChange={() =>
                                                            toggleScope(
                                                                scope.id
                                                            )
                                                        }
                                                        disabled={creating}
                                                        className="mt-0.5 h-4 w-4 accent-primary"
                                                    />
                                                    <span className="min-w-0">
                                                        <span className="flex flex-wrap items-center gap-2 text-sm font-medium text-foreground">
                                                            {scope.label}
                                                            <code
                                                                className={`rounded border px-1.5 py-0.5 font-mono text-[10px] ${scopeTone(
                                                                    scope.id
                                                                )}`}
                                                            >
                                                                {scope.id}
                                                            </code>
                                                        </span>
                                                        <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                                                            {scope.description}
                                                        </span>
                                                    </span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                </div>

                                <Button
                                    type="submit"
                                    disabled={
                                        creating || !data?.configured
                                    }
                                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                                >
                                    {creating ? (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    ) : (
                                        <Plus className="mr-2 h-4 w-4" />
                                    )}
                                    {creating
                                        ? 'Creating token...'
                                        : 'Create token'}
                                </Button>
                                {!data?.configured && (
                                    <p className="text-center text-[11px] text-muted-foreground">
                                        Token creation unlocks after the MCP
                                        migration is applied.
                                    </p>
                                )}
                            </form>
                        </CmsSectionCard>

                        <CmsSectionCard
                            title="Connection"
                            description="Streamable HTTP endpoint. Public pages and published posts can be read without a token; writing requires an Authorization: Bearer token."
                            icon={Terminal}
                        >
                            <div className="space-y-2">
                                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                    Endpoint
                                </p>
                                <div className="flex flex-wrap items-center gap-2">
                                    <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap rounded-md border border-border bg-card px-3 py-2 font-mono text-xs text-primary">
                                        {endpoint}
                                    </code>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                            void copyText(endpoint, 'endpoint')
                                        }
                                        className="h-9 border-border bg-background text-foreground hover:bg-secondary"
                                    >
                                        {copiedKey === 'endpoint' ? (
                                            <Check className="h-3.5 w-3.5" />
                                        ) : (
                                            <Copy className="h-3.5 w-3.5" />
                                        )}
                                        Copy
                                    </Button>
                                </div>
                                <ul className="grid gap-1.5 text-[11px] leading-relaxed text-muted-foreground sm:grid-cols-2">
                                    <li>
                                        Public reads: no token needed (published
                                        content only)
                                    </li>
                                    <li>Auth: Bearer token for writes (no OAuth)</li>
                                    <li>Transport: Streamable HTTP (POST JSON-RPC)</li>
                                    <li>
                                        Capabilities: tools, resources, prompts
                                    </li>
                                </ul>
                            </div>

                            {[
                                {
                                    key: 'public',
                                    title: 'Public read-only (no token)',
                                    hint: 'Any MCP client can connect with just the URL to read public pages and published blog posts. Drafts, trash and all write tools require a token.',
                                    snippet: publicCurlSnippet,
                                },
                                {
                                    key: 'opencode',
                                    title: 'OpenCode (opencode.json)',
                                    hint: 'Export PORTFOLIO_MCP_TOKEN with a token created above, then restart OpenCode.',
                                    snippet: openCodeSnippet,
                                },
                                {
                                    key: 'claude',
                                    title: 'Claude Code',
                                    hint: 'Adds a user-scoped remote MCP server with the bearer header.',
                                    snippet: claudeCodeSnippet,
                                },
                                {
                                    key: 'generic',
                                    title: 'Cursor / generic MCP client',
                                    hint: 'Use the same URL and Authorization header in any Streamable HTTP client.',
                                    snippet: genericSnippet,
                                },
                                {
                                    key: 'curl',
                                    title: 'Quick curl check',
                                    hint: 'Confirms the token works and lists the tools it can access.',
                                    snippet: curlSnippet,
                                },
                            ].map((entry) => (
                                <div
                                    key={entry.key}
                                    className="rounded-lg border border-border bg-secondary/30 p-3"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                        <div>
                                            <p className="text-xs font-semibold text-foreground/90">
                                                {entry.title}
                                            </p>
                                            <p className="mt-0.5 text-[11px] text-muted-foreground">
                                                {entry.hint}
                                            </p>
                                        </div>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() =>
                                                void copyText(
                                                    entry.snippet,
                                                    entry.key
                                                )
                                            }
                                            className="h-7 border-border bg-background px-2 text-[11px] text-muted-foreground hover:bg-secondary hover:text-foreground"
                                        >
                                            {copiedKey === entry.key ? (
                                                <Check className="h-3 w-3" />
                                            ) : (
                                                <Copy className="h-3 w-3" />
                                            )}
                                            Copy
                                        </Button>
                                    </div>
                                    <pre className="mt-2 overflow-x-auto rounded border border-border bg-card p-2.5 font-mono text-[11px] leading-relaxed text-foreground/85">
                                        {entry.snippet}
                                    </pre>
                                </div>
                            ))}
                        </CmsSectionCard>
                    </div>

                    <div className="space-y-5">
                        <CmsSectionCard
                            title="Active tokens"
                            description="Use one token per agent or machine. Revoking a token takes effect immediately."
                            icon={ShieldCheck}
                            actions={
                                data?.envTokenConfigured ? (
                                    <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                                        Env token active
                                    </span>
                                ) : undefined
                            }
                        >
                            <div className="grid gap-3 sm:grid-cols-3">
                                <div className="rounded-md border border-border bg-secondary/30 p-3">
                                    <p className="font-mono text-2xl font-bold text-foreground">
                                        {activeTokens.length}
                                    </p>
                                    <p className="text-[11px] text-muted-foreground">
                                        Active CMS tokens
                                    </p>
                                </div>
                                <div className="rounded-md border border-border bg-secondary/30 p-3">
                                    <p className="font-mono text-2xl font-bold text-foreground">
                                        {tools.length}
                                    </p>
                                    <p className="text-[11px] text-muted-foreground">
                                        Available tools
                                    </p>
                                </div>
                                <div className="rounded-md border border-border bg-secondary/30 p-3">
                                    <p className="font-mono text-2xl font-bold text-foreground">
                                        {data?.audit.length || 0}
                                    </p>
                                    <p className="text-[11px] text-muted-foreground">
                                        Recent tool calls
                                    </p>
                                </div>
                            </div>

                            {activeTokens.length === 0 && (
                                <p className="rounded border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
                                    No active tokens yet. Create one on the
                                    left to connect your first agent.
                                </p>
                            )}

                            <div className="space-y-2">
                                {activeTokens.map((token) => (
                                    <div
                                        key={token.id}
                                        className="rounded-lg border border-border bg-secondary/30 p-3"
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-2">
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-medium text-foreground">
                                                    {token.name}
                                                </p>
                                                <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                                                    mz_mcp_{token.token_prefix}…
                                                </p>
                                            </div>
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                onClick={() =>
                                                    void handleRevoke(token)
                                                }
                                                disabled={
                                                    revokingId === token.id
                                                }
                                                className="h-7 border-rose-500/30 bg-rose-500/5 px-2 text-[11px] text-rose-700 dark:text-rose-200 hover:bg-rose-500/15"
                                            >
                                                {revokingId === token.id ? (
                                                    <Loader2 className="h-3 w-3 animate-spin" />
                                                ) : (
                                                    <Trash2 className="h-3 w-3" />
                                                )}
                                                Revoke
                                            </Button>
                                        </div>
                                        <div className="mt-2 flex flex-wrap gap-1.5">
                                            {token.scopes.map((scope) => (
                                                <span
                                                    key={scope}
                                                    className={`rounded border px-1.5 py-0.5 font-mono text-[10px] ${scopeTone(
                                                        scope
                                                    )}`}
                                                >
                                                    {scope}
                                                </span>
                                            ))}
                                        </div>
                                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-muted-foreground">
                                            <span className="inline-flex items-center gap-1">
                                                <Clock className="h-3 w-3" />
                                                Created{' '}
                                                {formatDate(token.created_at)}
                                            </span>
                                            <span className="inline-flex items-center gap-1">
                                                <Activity className="h-3 w-3" />
                                                Last used{' '}
                                                {formatDate(
                                                    token.last_used_at
                                                )}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {revokedTokens.length > 0 && (
                                <details className="rounded-md border border-border bg-secondary/20 p-3">
                                    <summary className="cursor-pointer text-xs font-medium text-muted-foreground">
                                        Revoked tokens ({revokedTokens.length})
                                    </summary>
                                    <div className="mt-2 space-y-2">
                                        {revokedTokens.map((token) => (
                                            <div
                                                key={token.id}
                                                className="flex flex-wrap items-center justify-between gap-2 rounded border border-border bg-secondary/30 px-2.5 py-2 text-[11px] text-muted-foreground"
                                            >
                                                <span className="truncate">
                                                    {token.name}{' '}
                                                    <span className="font-mono">
                                                        mz_mcp_
                                                        {token.token_prefix}…
                                                    </span>
                                                </span>
                                                <span>
                                                    Revoked{' '}
                                                    {formatDate(
                                                        token.revoked_at
                                                    )}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </details>
                            )}
                        </CmsSectionCard>

                        <CmsSectionCard
                            title="Tool catalog"
                            description="Agents discover these tools automatically through tools/list. Scopes in brackets are required."
                            icon={BookOpen}
                        >
                            <div className="space-y-4">
                                {(
                                    ['discovery', 'blog', 'cms'] as const
                                ).map((category) => {
                                    const categoryTools = tools.filter(
                                        (tool) => tool.category === category
                                    );
                                    if (categoryTools.length === 0) return null;
                                    return (
                                        <div key={category} className="space-y-2">
                                            <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                                                {categoryLabel[category]} ·{' '}
                                                {categoryTools.length}
                                            </p>
                                            {categoryTools.map((tool) => (
                                                <div
                                                    key={tool.name}
                                                    className="rounded-md border border-border bg-secondary/30 p-3"
                                                >
                                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                                        <code className="font-mono text-xs font-semibold text-primary">
                                                            {tool.name}
                                                        </code>
                                                        <span className="font-mono text-[10px] text-muted-foreground">
                                                            [
                                                            {tool.requiredScopes
                                                                .map((scope) =>
                                                                    scope.replace(
                                                                        ':',
                                                                        ':'
                                                                    )
                                                                )
                                                                .join(' | ')}
                                                            ]
                                                        </span>
                                                    </div>
                                                    <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                                                        {tool.description}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    );
                                })}
                            </div>
                        </CmsSectionCard>
                    </div>
                </div>

                <CmsSectionCard
                    title="Audit log"
                    description="The most recent MCP tool calls. Argument previews are truncated; full article bodies are never stored in the log."
                    icon={Activity}
                    actions={
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => void loadConfig({ silent: true })}
                            disabled={refreshing}
                            className="h-7 border-border bg-secondary/40 text-[11px] text-foreground/85 hover:bg-secondary"
                        >
                            <RefreshCw
                                className={`h-3 w-3 ${
                                    refreshing ? 'animate-spin' : ''
                                }`}
                            />
                            Refresh
                        </Button>
                    }
                >
                    {(!data?.audit || data.audit.length === 0) && (
                        <p className="rounded border border-dashed border-border px-3 py-8 text-center text-xs text-muted-foreground">
                            No MCP calls logged yet. Connect an agent and run a
                            tool to see activity here.
                        </p>
                    )}

                    {data?.audit && data.audit.length > 0 && (
                        <div className="overflow-x-auto rounded-lg border border-border">
                            <table className="w-full min-w-[760px] text-left text-xs">
                                <thead className="border-b border-border bg-secondary/40 text-[10px] uppercase tracking-wider text-muted-foreground">
                                    <tr>
                                        <th className="px-3 py-2 font-medium">
                                            Time
                                        </th>
                                        <th className="px-3 py-2 font-medium">
                                            Token
                                        </th>
                                        <th className="px-3 py-2 font-medium">
                                            Tool
                                        </th>
                                        <th className="px-3 py-2 font-medium">
                                            Status
                                        </th>
                                        <th className="px-3 py-2 font-medium">
                                            Duration
                                        </th>
                                        <th className="px-3 py-2 font-medium">
                                            Details
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-800/80">
                                    {data.audit.map((entry) => (
                                        <tr
                                            key={entry.id}
                                            className="align-top text-foreground/85"
                                        >
                                            <td className="whitespace-nowrap px-3 py-2 text-[11px] text-muted-foreground">
                                                {formatDate(entry.created_at)}
                                            </td>
                                            <td className="px-3 py-2 text-[11px]">
                                                {entry.token_name ||
                                                    'Unknown token'}
                                            </td>
                                            <td className="px-3 py-2">
                                                <code className="font-mono text-[11px] text-primary">
                                                    {entry.tool_name}
                                                </code>
                                            </td>
                                            <td className="px-3 py-2">
                                                <span
                                                    className={`rounded border px-1.5 py-0.5 font-mono text-[10px] uppercase ${
                                                        entry.status === 'ok'
                                                            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                                            : 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                                                    }`}
                                                >
                                                    {entry.status}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-2 font-mono text-[11px] text-muted-foreground">
                                                {entry.duration_ms ?? 0} ms
                                            </td>
                                            <td className="max-w-[280px] px-3 py-2 text-[11px] text-muted-foreground">
                                                {entry.error ? (
                                                    <span className="text-rose-700 dark:text-rose-300">
                                                        {entry.error}
                                                    </span>
                                                ) : (
                                                    <code className="block truncate font-mono text-[10px] text-muted-foreground">
                                                        {JSON.stringify(
                                                            entry.args || {}
                                                        )}
                                                    </code>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </CmsSectionCard>
            </div>
        </div>
    );
}
