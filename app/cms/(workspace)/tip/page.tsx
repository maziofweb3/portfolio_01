'use client';

/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
    Coins,
    CreditCard,
    ExternalLink,
    FileText,
    Plus,
    QrCode,
    ReceiptText,
    Wallet,
    X,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { CmsEditorSkeleton } from '@/components/loading/skeletons';
import {
    CmsField,
    CmsImageField,
    CmsPageHeader,
    CmsPreviewPanel,
    CmsSaveStatus,
    CmsSectionCard,
    cmsInputClass,
    useObjectUrl,
} from '@/components/cms/cms-ui';
import { useCmsSection } from '@/components/cms/use-cms-section';
import { useUnsavedChanges } from '@/components/cms/use-unsaved-changes';
import type { TipContent } from '@/lib/validation/content';

type TipFormState = {
    title: string;
    description: string;
    cardTitle: string;
    cardDescription: string;
    walletAddress: string;
    acceptedTokens: string[];
    note: string;
    nestugeEnabled: boolean;
    nestugeUrl: string;
    nestugeTitle: string;
    nestugeDescription: string;
    nestugeButtonText: string;
    nestugeAmountsText: string;
    showCrypto: boolean;
};

function formFromContent(content: TipContent): TipFormState {
    return {
        title: content.title || '',
        description: content.description || '',
        cardTitle: content.cardTitle || '',
        cardDescription: content.cardDescription || '',
        walletAddress: content.walletAddress || '',
        acceptedTokens:
            content.acceptedTokens?.length > 0
                ? [...content.acceptedTokens]
                : ['ETH'],
        note: content.note || '',
        nestugeEnabled: Boolean(content.nestugeEnabled),
        nestugeUrl: content.nestugeUrl || '',
        nestugeTitle: content.nestugeTitle || 'Tip with Nestuge',
        nestugeDescription:
            content.nestugeDescription ||
            'Pay securely with card, bank transfer or mobile money via Nestuge.',
        nestugeButtonText:
            content.nestugeButtonText || 'Continue to Nestuge',
        nestugeAmountsText: (content.nestugeAmounts || []).join(', '),
        showCrypto: content.showCrypto !== false,
    };
}

export default function TipCMSEditor() {
    const { fetching, saving, savedAt, clearSaved, load, save } =
        useCmsSection<TipContent>('/api/cms/tip');

    const [form, setForm] = useState<TipFormState | null>(null);
    const [savedContent, setSavedContent] = useState<TipContent | null>(null);
    const [qrUrl, setQrUrl] = useState('');
    const [qrFile, setQrFile] = useState<File | null>(null);
    const [removeQr, setRemoveQr] = useState(false);
    const [tokenInput, setTokenInput] = useState('');
    const [baseline, setBaseline] = useState<string | null>(null);

    const qrPreviewUrl = useObjectUrl(qrFile);

    const applyContent = useCallback((content: TipContent) => {
        const next = formFromContent(content);
        setForm(next);
        setSavedContent(content);
        setQrUrl(content.qrImage?.url || '');
        setQrFile(null);
        setRemoveQr(false);
        setBaseline(JSON.stringify({ form: next, qr: 'KEEP' }));
    }, []);

    useEffect(() => {
        let cancelled = false;
        load()
            .then((content) => {
                if (!cancelled) applyContent(content);
            })
            .catch((error: unknown) => {
                if (!cancelled) {
                    toast.error('Failed to load tip content', {
                        description:
                            error instanceof Error ? error.message : undefined,
                    });
                }
            });
        return () => {
            cancelled = true;
        };
    }, [load, applyContent]);

    const update = <K extends keyof TipFormState>(
        key: K,
        value: TipFormState[K]
    ) => {
        clearSaved();
        setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
    };

    const snapshot = JSON.stringify({
        form,
        qr: qrFile
            ? `FILE:${qrFile.name}:${qrFile.size}`
            : removeQr
            ? 'REMOVE'
            : 'KEEP',
    });
    const dirty = baseline !== null && snapshot !== baseline;
    useUnsavedChanges(dirty);

    if (fetching || !form) {
        return <CmsEditorSkeleton title="Loading tip editor..." />;
    }

    const reset = () => {
        if (savedContent) applyContent(savedContent);
        setTokenInput('');
    };

    const addToken = () => {
        const value = tokenInput.trim().toUpperCase();
        if (!value) return;
        if (form.acceptedTokens.includes(value)) {
            toast.error(`${value} is already in the list`);
            return;
        }
        update('acceptedTokens', [...form.acceptedTokens, value]);
        setTokenInput('');
    };

    const removeToken = (token: string) => {
        update(
            'acceptedTokens',
            form.acceptedTokens.filter((item) => item !== token)
        );
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        const formData = new FormData();
        formData.append('title', form.title);
        formData.append('description', form.description);
        formData.append('cardTitle', form.cardTitle);
        formData.append('cardDescription', form.cardDescription);
        formData.append('walletAddress', form.walletAddress);
        formData.append(
            'acceptedTokens',
            JSON.stringify(form.acceptedTokens.filter((token) => token.trim()))
        );
        formData.append('note', form.note);
        formData.append('nestugeEnabled', String(form.nestugeEnabled));
        formData.append('nestugeUrl', form.nestugeUrl);
        formData.append('nestugeTitle', form.nestugeTitle);
        formData.append('nestugeDescription', form.nestugeDescription);
        formData.append('nestugeButtonText', form.nestugeButtonText);
        formData.append(
            'nestugeAmounts',
            JSON.stringify(
                form.nestugeAmountsText
                    .split(/[\n,]+/)
                    .map((amount) => amount.trim())
                    .filter(Boolean)
            )
        );
        formData.append('showCrypto', String(form.showCrypto));

        if (qrFile) {
            formData.append('qrImage', qrFile);
        } else if (removeQr) {
            formData.append('remove_qr_image', 'true');
        }

        try {
            const saved = await save(formData);
            applyContent(saved);
            toast.success('Tip page updated successfully');
        } catch (error) {
            toast.error('Failed to update tip page', {
                description: error instanceof Error ? error.message : undefined,
            });
        }
    };

    const previewQr = removeQr ? '' : qrPreviewUrl || qrUrl;

    return (
        <div className="flex min-h-full flex-col">
            <CmsPageHeader
                eyebrow="Tip page"
                title="Tip Page"
                description="Heading, copy, Nestuge checkout settings, wallet address, accepted tokens, QR image and note for /tip_me."
                publicHref="/tip_me"
                publicLabel="View tip page"
                formId="tip-form"
                loading={saving}
                saveLabel="Save Tip Page"
                dirty={dirty}
                onReset={reset}
            />

            <form
                id="tip-form"
                onSubmit={handleSubmit}
                aria-busy={saving}
                className="grid flex-1 gap-6 p-4 lg:p-6 xl:grid-cols-[minmax(0,1fr)_420px]"
            >
                <div className="min-w-0 space-y-5">
                    <CmsSectionCard
                        title="Page copy"
                        description="The heading, intro and card labels on /tip_me."
                        icon={FileText}
                    >
                        <div className="grid gap-4 md:grid-cols-2">
                            <CmsField
                                label="Page title"
                                htmlFor="tip-title"
                                required
                            >
                                <Input
                                    id="tip-title"
                                    value={form.title}
                                    onChange={(e) =>
                                        update('title', e.target.value)
                                    }
                                    className={cmsInputClass}
                                    placeholder="Support My Work with a Tip"
                                    required
                                />
                            </CmsField>
                            <CmsField
                                label="Card title"
                                htmlFor="tip-card-title"
                            >
                                <Input
                                    id="tip-card-title"
                                    value={form.cardTitle}
                                    onChange={(e) =>
                                        update('cardTitle', e.target.value)
                                    }
                                    className={cmsInputClass}
                                    placeholder="Send a Crypto Tip"
                                />
                            </CmsField>
                        </div>
                        <CmsField
                            label="Page description"
                            htmlFor="tip-description"
                        >
                            <Textarea
                                id="tip-description"
                                value={form.description}
                                onChange={(e) =>
                                    update('description', e.target.value)
                                }
                                rows={2}
                                className={cmsInputClass}
                                placeholder="Intro copy shown under the tip heading"
                            />
                        </CmsField>
                        <CmsField
                            label="Card description"
                            htmlFor="tip-card-description"
                        >
                            <Textarea
                                id="tip-card-description"
                                value={form.cardDescription}
                                onChange={(e) =>
                                    update('cardDescription', e.target.value)
                                }
                                rows={2}
                                className={cmsInputClass}
                                placeholder="Short copy shown inside the tip card"
                            />
                        </CmsField>
                    </CmsSectionCard>

                    <CmsSectionCard
                        title="Wallet & tokens"
                        description="Destination address and accepted token badges."
                        icon={Wallet}
                    >
                        <CmsField
                            label="Wallet address"
                            htmlFor="tip-wallet-address"
                            hint="Visitors send tips directly to this address."
                        >
                            <Input
                                id="tip-wallet-address"
                                value={form.walletAddress}
                                onChange={(e) =>
                                    update('walletAddress', e.target.value)
                                }
                                className={`${cmsInputClass} font-mono text-sm`}
                                placeholder="0x..."
                            />
                        </CmsField>

                        <div className="space-y-2">
                            <p className="text-sm font-medium text-foreground/85">
                                Accepted tokens
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {form.acceptedTokens.length === 0 && (
                                    <span className="text-xs text-muted-foreground">
                                        No tokens yet. Add ETH, USDC, etc.
                                    </span>
                                )}
                                {form.acceptedTokens.map((token) => (
                                    <span
                                        key={token}
                                        className="inline-flex items-center gap-1.5 rounded border border-primary/30 bg-primary/10 px-2 py-1 font-mono text-xs text-primary"
                                    >
                                        {token}
                                        <button
                                            type="button"
                                            onClick={() => removeToken(token)}
                                            className="text-primary transition hover:text-foreground"
                                            aria-label={`Remove ${token}`}
                                        >
                                            <X className="h-3 w-3" />
                                        </button>
                                    </span>
                                ))}
                            </div>
                            <div className="flex gap-2">
                                <Input
                                    id="tip-token-input"
                                    value={tokenInput}
                                    onChange={(e) =>
                                        setTokenInput(e.target.value)
                                    }
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault();
                                            addToken();
                                        }
                                    }}
                                    className={cmsInputClass}
                                    placeholder="Add a token symbol (e.g. USDC)"
                                />
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={addToken}
                                    className="h-10 shrink-0 bg-primary text-primary-foreground hover:bg-primary/90"
                                >
                                    <Plus className="h-3.5 w-3.5" />
                                    Add token
                                </Button>
                            </div>
                        </div>
                    </CmsSectionCard>

                    <CmsSectionCard
                        title="QR image"
                        description="Optional QR code shown beside the wallet address."
                        icon={QrCode}
                    >
                        <CmsImageField
                            id="tip-qr-image"
                            label="Tip QR image"
                            currentUrl={qrUrl}
                            alt="Tip QR code"
                            file={qrFile}
                            onFileChange={(file) => {
                                clearSaved();
                                setQrFile(file);
                                if (file) setRemoveQr(false);
                            }}
                            remove={removeQr}
                            onRemove={() => {
                                clearSaved();
                                setRemoveQr(true);
                                setQrFile(null);
                            }}
                            onUndoRemove={() => {
                                clearSaved();
                                setRemoveQr(false);
                            }}
                            removeLabel="Remove QR"
                            hint="PNG or SVG QR codes work best."
                        />
                    </CmsSectionCard>

                    <CmsSectionCard
                        title="Nestuge checkout (ready to enable)"
                        description="Prepared for Nestuge. Paste a hosted checkout link when your Nestuge account is ready; until then the public page shows a coming-soon state."
                        icon={CreditCard}
                    >
                        <label className="flex cursor-pointer items-start gap-3 rounded-md border border-border bg-secondary/30 p-3">
                            <input
                                type="checkbox"
                                checked={form.nestugeEnabled}
                                onChange={(e) =>
                                    update(
                                        'nestugeEnabled',
                                        e.target.checked
                                    )
                                }
                                className="mt-0.5 h-4 w-4 accent-primary"
                            />
                            <span>
                                <span className="block text-sm font-medium text-foreground/90">
                                    Show the Nestuge tip panel
                                </span>
                                <span className="block text-xs text-muted-foreground">
                                    Display a card, bank transfer and mobile
                                    money option alongside crypto tips.
                                </span>
                            </span>
                        </label>

                        <CmsField
                            label="Nestuge hosted checkout URL"
                            htmlFor="tip-nestuge-url"
                            hint="Paste the payment link from Nestuge when available. Leave empty to show 'coming soon' instead of a dead button."
                        >
                            <Input
                                id="tip-nestuge-url"
                                type="url"
                                value={form.nestugeUrl}
                                onChange={(e) =>
                                    update('nestugeUrl', e.target.value)
                                }
                                className={`${cmsInputClass} font-mono text-xs`}
                                placeholder="https://nestuge.com/pay/..."
                            />
                        </CmsField>

                        <div className="grid gap-4 md:grid-cols-2">
                            <CmsField
                                label="Panel title"
                                htmlFor="tip-nestuge-title"
                            >
                                <Input
                                    id="tip-nestuge-title"
                                    value={form.nestugeTitle}
                                    onChange={(e) =>
                                        update('nestugeTitle', e.target.value)
                                    }
                                    className={cmsInputClass}
                                    placeholder="Tip with Nestuge"
                                />
                            </CmsField>
                            <CmsField
                                label="Button text"
                                htmlFor="tip-nestuge-button"
                            >
                                <Input
                                    id="tip-nestuge-button"
                                    value={form.nestugeButtonText}
                                    onChange={(e) =>
                                        update(
                                            'nestugeButtonText',
                                            e.target.value
                                        )
                                    }
                                    className={cmsInputClass}
                                    placeholder="Continue to Nestuge"
                                />
                            </CmsField>
                        </div>

                        <CmsField
                            label="Panel description"
                            htmlFor="tip-nestuge-description"
                        >
                            <Textarea
                                id="tip-nestuge-description"
                                value={form.nestugeDescription}
                                onChange={(e) =>
                                    update(
                                        'nestugeDescription',
                                        e.target.value
                                    )
                                }
                                rows={2}
                                className={cmsInputClass}
                                placeholder="Pay securely with card, bank transfer or mobile money."
                            />
                        </CmsField>

                        <CmsField
                            label="Suggested tip amounts"
                            htmlFor="tip-nestuge-amounts"
                            hint="Comma separated, shown as preset badges on the Nestuge panel."
                        >
                            <Input
                                id="tip-nestuge-amounts"
                                value={form.nestugeAmountsText}
                                onChange={(e) =>
                                    update(
                                        'nestugeAmountsText',
                                        e.target.value
                                    )
                                }
                                className={cmsInputClass}
                                placeholder="5, 10, 25, 50"
                            />
                        </CmsField>

                        <label className="flex cursor-pointer items-start gap-3 rounded-md border border-border bg-secondary/30 p-3">
                            <input
                                type="checkbox"
                                checked={form.showCrypto}
                                onChange={(e) =>
                                    update('showCrypto', e.target.checked)
                                }
                                className="mt-0.5 h-4 w-4 accent-primary"
                            />
                            <span>
                                <span className="block text-sm font-medium text-foreground/90">
                                    Show crypto tipping
                                </span>
                                <span className="block text-xs text-muted-foreground">
                                    Keep the wallet address, QR code and
                                    on-chain ETH tip form visible.
                                </span>
                            </span>
                        </label>
                    </CmsSectionCard>

                    <CmsSectionCard
                        title="Receipt note"
                        description="Footer note shown on the tip page and receipt."
                        icon={ReceiptText}
                    >
                        <CmsField label="Footer note" htmlFor="tip-note">
                            <Textarea
                                id="tip-note"
                                value={form.note}
                                onChange={(e) =>
                                    update('note', e.target.value)
                                }
                                rows={2}
                                className={cmsInputClass}
                                placeholder="Thank you for supporting my work."
                            />
                        </CmsField>
                    </CmsSectionCard>

                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
                        <CmsSaveStatus
                            saving={saving}
                            savedAt={savedAt}
                            dirty={dirty}
                        />
                        <p className="text-[11px] text-muted-foreground">
                            Changes appear on /tip_me after saving.
                        </p>
                    </div>
                </div>

                <aside className="min-w-0 xl:sticky xl:top-20 xl:self-start">
                    <CmsPreviewPanel
                        title="Live tip preview"
                        description="Approximation of the public tip card."
                    >
                        <div className="space-y-5 rounded-lg border border-border bg-secondary/40 p-4">
                            <div className="space-y-1 text-center">
                                <p className="text-xl font-bold text-foreground">
                                    {form.title || 'Support My Work with a Tip'}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {form.description ||
                                        'Tip page description appears here.'}
                                </p>
                            </div>

                            {form.nestugeEnabled && (
                                <div className="space-y-3 rounded-lg border border-sky-500/30 bg-sky-500/5 p-4">
                                    <div className="space-y-1">
                                        <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
                                            <CreditCard className="h-4 w-4 text-sky-700 dark:text-sky-300" />
                                            {form.nestugeTitle ||
                                                'Tip with Nestuge'}
                                        </p>
                                        <p className="text-[11px] text-muted-foreground">
                                            {form.nestugeDescription ||
                                                'Nestuge checkout description appears here.'}
                                        </p>
                                    </div>
                                    {form.nestugeAmountsText
                                        .split(/[\n,]+/)
                                        .map((value) => value.trim())
                                        .filter(Boolean).length > 0 && (
                                        <div className="flex flex-wrap gap-1.5">
                                            {form.nestugeAmountsText
                                                .split(/[\n,]+/)
                                                .map((value) => value.trim())
                                                .filter(Boolean)
                                                .map((value) => (
                                                    <span
                                                        key={value}
                                                        className="rounded-full border border-input bg-secondary/40 px-2 py-0.5 text-[10px] text-foreground/85"
                                                    >
                                                        ${value}
                                                    </span>
                                                ))}
                                        </div>
                                    )}
                                    <div
                                        className={`flex items-center justify-center gap-1.5 rounded-md border px-3 py-2 text-[11px] ${
                                            form.nestugeUrl
                                                ? 'border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-200'
                                                : 'border-border bg-secondary/40 text-muted-foreground'
                                        }`}
                                    >
                                        {form.nestugeUrl
                                            ? form.nestugeButtonText ||
                                              'Continue to Nestuge'
                                            : 'Nestuge checkout coming soon'}
                                        <ExternalLink className="h-3 w-3" />
                                    </div>
                                </div>
                            )}

                            {form.showCrypto ? (
                                <div className="space-y-4 rounded-lg border border-primary/30 bg-secondary/30 p-4">
                                    <div className="space-y-1">
                                        <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
                                            <Wallet className="h-4 w-4 text-primary" />
                                            {form.cardTitle ||
                                                'Send a Crypto Tip'}
                                        </p>
                                        <p className="text-[11px] text-muted-foreground">
                                            {form.cardDescription ||
                                                'Card description appears here.'}
                                        </p>
                                    </div>

                                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                                        <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-lg bg-white p-2">
                                            {previewQr ? (
                                                <img
                                                    src={previewQr}
                                                    alt="Tip QR code"
                                                    className="h-full w-full object-contain"
                                                />
                                            ) : (
                                                <QrCode className="h-16 w-16 text-black" />
                                            )}
                                        </div>
                                        <div className="min-w-0 flex-1 space-y-3">
                                            <div>
                                                <p className="text-[10px] font-medium text-muted-foreground">
                                                    Wallet Address:
                                                </p>
                                                <p className="break-all rounded bg-secondary/50 p-1.5 font-mono text-[10px] text-foreground/85">
                                                    {form.walletAddress ||
                                                        '0x...'}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="mb-1 text-[10px] font-medium text-muted-foreground">
                                                    Accepted Tokens:
                                                </p>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {(form.acceptedTokens
                                                        .length > 0
                                                        ? form.acceptedTokens
                                                        : ['ETH']
                                                    ).map((token) => (
                                                        <Badge
                                                            key={token}
                                                            variant="outline"
                                                            className="text-[10px]"
                                                        >
                                                            {token}
                                                        </Badge>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex justify-center">
                                        <span className="rounded border border-input bg-card px-3 py-1.5 text-[10px] text-foreground/85">
                                            Connect Wallet
                                        </span>
                                    </div>
                                    <div className="rounded border border-border bg-secondary/40 px-3 py-2 text-center text-[10px] text-muted-foreground">
                                        Amount input and Send Tip appear after
                                        connecting.
                                    </div>
                                </div>
                            ) : (
                                <div className="rounded-lg border border-dashed border-border bg-secondary/30 px-3 py-4 text-center text-[10px] text-muted-foreground">
                                    Crypto tipping card hidden.
                                </div>
                            )}

                            {form.note && (
                                <p className="flex items-center justify-center gap-1.5 text-center text-[10px] text-muted-foreground">
                                    <Coins className="h-3 w-3" />
                                    {form.note}
                                </p>
                            )}
                        </div>
                    </CmsPreviewPanel>
                </aside>
            </form>
        </div>
    );
}
