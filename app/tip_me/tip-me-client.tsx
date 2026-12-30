"use client";

import React, { useEffect, useState } from "react";
import {
  useAccount,
  useBalance,
  useChainId,
  useConfig,
  useSendTransaction,
  useWaitForTransactionReceipt,
} from "wagmi";
import { parseEther } from "viem";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  ExternalLink,
  Wallet,
  QrCode,
  CreditCard,
} from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import confetti from "canvas-confetti";
import Image from "next/image";
import { Providers as WalletProviders } from "@/components/wallet-provider";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { TipContent } from "@/lib/validation/content";
import { useUiTheme } from "@/components/ui-theme-provider";
import {
  stripTerminalDecorators,
  trimShortPeriod,
} from "@/lib/ui-themes/registry";

const percentageOptions = [
  { label: "25%", value: 0.25 },
  { label: "50%", value: 0.5 },
  { label: "70%", value: 0.7 },
  { label: "80%", value: 0.8 },
  { label: "90%", value: 0.9 },
  { label: "100%", value: 1 },
  { label: "Clear", value: 0 },
];

function DollarEquivalent({
  ethAmount,
  editorial = false,
}: {
  ethAmount: string;
  editorial?: boolean;
}) {
  const [result, setResult] = useState<{
    amount: string;
    usd: string | null;
  } | null>(null);
  const validAmount =
    !!ethAmount && !isNaN(Number(ethAmount)) && Number(ethAmount) > 0;

  useEffect(() => {
    if (!validAmount) return;
    let cancelled = false;

    fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd"
    )
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        const ethPrice = data?.ethereum?.usd;
        setResult({
          amount: ethAmount,
          usd:
            ethPrice && !isNaN(Number(ethPrice))
              ? (Number(ethAmount) * ethPrice).toFixed(2)
              : null,
        });
      })
      .catch(() => {
        if (!cancelled) setResult({ amount: ethAmount, usd: null });
      });

    return () => {
      cancelled = true;
    };
  }, [ethAmount, validAmount]);

  if (!validAmount) return null;
  const gettingAmount = result?.amount !== ethAmount;
  const usd = gettingAmount ? null : (result?.usd ?? null);

  return (
    <div
      className={
        editorial
          ? "mt-1.5 font-mono text-xs tabular-nums text-[#16a34a] dark:text-[#4cc38a]"
          : "text-xs mt-1 text-green-500"
      }
    >
      {gettingAmount ? (
        <span className="inline-flex items-center gap-1.5" role="status">
          <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
          Fetching USD value...
        </span>
      ) : usd ? (
        <div>≈ ${usd} USD</div>
      ) : null}
    </div>
  );
}

function TipMeContent({ tip }: { tip: TipContent }) {
  const { isUnslopped } = useUiTheme();
  const chainId = useChainId();
  const { chains } = useConfig();
  const currentChain = chains.find((c) => c.id === chainId);

  const [amount, setAmount] = useState("");
  const { isConnected, address } = useAccount();
  const { data, sendTransaction, status } = useSendTransaction();
  const isSending = status === "pending";
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash: data,
  });
  const userBalance = useBalance({
    address: address,
  }).data?.formatted;

  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const lastTipRef = React.useRef<{ amount: string; address?: string }>({
    amount: "",
  });
  const receiptSentForRef = React.useRef<string | undefined>(undefined);

  React.useEffect(() => {
    if (!isSuccess || !data) return;
    if (receiptSentForRef.current === data) return;
    receiptSentForRef.current = data;

    toast.success(
      isUnslopped ? "Transaction confirmed" : "Transaction successful!",
      {
        description: isUnslopped
          ? "Thank you for your support."
          : "Thank you for your support!",
      }
    );
    setShowReceiptModal(true);
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    });

    const tipData = lastTipRef.current;
    if (!tipData.amount || !tipData.address) return;

    toast.loading("Sending receipt email...", { id: "receipt-email" });
    fetch("/api/generate-receipt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: tipData.amount,
        walletAddress: tipData.address,
        txHash: data,
      }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const body = await res.json().catch(() => null);
          throw new Error(body?.message || "Failed to send receipt");
        }
        toast.success("Receipt email sent", { id: "receipt-email" });
      })
      .catch((error: unknown) => {
        toast.error("Receipt email failed", {
          id: "receipt-email",
          description: error instanceof Error ? error.message : undefined,
        });
      });
  }, [isSuccess, data, isUnslopped]);

  const handleSendTip = () => {
    if (!amount || !address) return;

    try {
      lastTipRef.current = { amount, address };
      sendTransaction({
        to: tip.walletAddress as `0x${string}`,
        value: parseEther(amount),
      });
    } catch {
      toast.error("Error", {
        description: "Failed to send transaction",
      });
    }
  };

  const fillAmount = (percentage: number) => {
    setAmount(percentage === 0 ? "" : String(Number(userBalance) * percentage));
  };

  const isLoading = isSending || isConfirming;
  const nestugeAmounts = (tip.nestugeAmounts || [])
    .map((value) => value.trim())
    .filter(Boolean);
  const showCrypto = tip.showCrypto !== false;

  if (isUnslopped) {
    const cleanTitle = stripTerminalDecorators(tip.title) || "Support my work";
    const cleanDesc = trimShortPeriod(stripTerminalDecorators(tip.description));

    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="editorial-enter space-y-10">
          <header className="space-y-2">
            <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
              <span className="tabular-nums font-medium text-primary">01</span>
              <span>Support</span>
            </div>
            <h1 className="font-display text-4xl font-normal leading-[1.08] tracking-[-0.025em] text-foreground sm:text-5xl">
              {cleanTitle}
            </h1>
            {cleanDesc && (
              <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
                {cleanDesc}
              </p>
            )}
          </header>

          {tip.nestugeEnabled && (
            <section className="rounded-2xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(31,27,22,0.05)] dark:shadow-none space-y-5">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary/50 text-muted-foreground">
                  <CreditCard
                    className="h-4 w-4"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </span>
                <div>
                  <h2 className="text-lg font-medium text-foreground">
                    {tip.nestugeTitle || "Tip with Nestuge"}
                  </h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {tip.nestugeDescription ||
                      "Pay securely with card, bank transfer or mobile money via Nestuge."}
                  </p>
                </div>
              </div>

              {nestugeAmounts.length > 0 && (
                <div className="space-y-2">
                  <p className="font-mono text-xs text-muted-foreground">
                    Popular amounts
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {nestugeAmounts.map((value) => (
                      <span
                        key={value}
                        className="rounded-md border border-border bg-secondary/50 px-3 py-1 font-mono text-xs tabular-nums text-foreground"
                      >
                        ${value}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {tip.nestugeUrl ? (
                <Button asChild size="lg" className="w-full">
                  <a
                    href={tip.nestugeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {tip.nestugeButtonText || "Continue to Nestuge"}
                    <ExternalLink
                      className="h-4 w-4"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </a>
                </Button>
              ) : (
                <div className="space-y-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled
                    className="w-full"
                  >
                    <ExternalLink
                      className="h-4 w-4"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    Nestuge checkout coming soon
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    Card and mobile money tips will be available here soon.
                    {showCrypto
                      ? " You can still send a crypto tip below."
                      : ""}
                  </p>
                </div>
              )}
            </section>
          )}

          {showCrypto && (
            <section
              className="rounded-2xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(31,27,22,0.05)] dark:shadow-none space-y-6"
              aria-busy={isLoading}
            >
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary/50 text-muted-foreground">
                  <Wallet
                    className="h-4 w-4"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </span>
                <div>
                  <h2 className="text-lg font-medium text-foreground">
                    {tip.cardTitle}
                  </h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {tip.cardDescription}
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-center gap-6 rounded-xl border border-border bg-background/60 p-5 md:flex-row">
                <div className="rounded-lg border border-border bg-white p-3">
                  {tip.qrImage?.url ? (
                    <Image
                      src={tip.qrImage.url}
                      alt={tip.qrImage.alt || "Tip QR code"}
                      width={136}
                      height={136}
                      className="h-32 w-32 object-contain"
                    />
                  ) : (
                    <QrCode className="h-28 w-28 text-black" strokeWidth={1.5} />
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-4">
                  {tip.walletAddress && (
                    <div>
                      <p className="font-mono text-xs text-muted-foreground">
                        Wallet address
                      </p>
                      <code className="mt-1 block break-all rounded-md border border-border bg-secondary/50 px-3 py-2 font-mono text-xs text-foreground">
                        {tip.walletAddress}
                      </code>
                    </div>
                  )}
                  <div>
                    <p className="font-mono text-xs text-muted-foreground">
                      Accepted tokens
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {(tip.acceptedTokens.length > 0
                        ? tip.acceptedTokens
                        : ["ETH"]
                      ).map((token) => (
                        <span
                          key={token}
                          className="rounded-md border border-border bg-secondary/60 px-2.5 py-0.5 font-mono text-xs font-medium text-foreground"
                        >
                          {token}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-start">
                <ConnectButton
                  showBalance={{
                    smallScreen: false,
                    largeScreen: false,
                  }}
                />
              </div>

              {isConnected && (
                <div className="space-y-4 border-t border-border pt-5">
                  <div className="space-y-2">
                    <div className="flex items-end justify-between gap-2">
                      <label
                        htmlFor="amount"
                        className="text-sm font-medium text-foreground"
                      >
                        Amount (ETH)
                      </label>
                      <div className="text-right font-mono text-xs">
                        <button
                          type="button"
                          className="text-primary underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                          onClick={() => fillAmount(1)}
                          disabled={isLoading}
                        >
                          Balance
                        </button>
                        {userBalance ? (
                          <div className="tabular-nums text-muted-foreground">
                            {Number(userBalance).toFixed(5)} ETH
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5 text-muted-foreground">
                            <Loader2
                              className="h-3 w-3 animate-spin"
                              aria-hidden="true"
                            />
                            Loading balance...
                          </div>
                        )}
                      </div>
                    </div>

                    <Input
                      id="amount"
                      type="number"
                      placeholder="0.01"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      disabled={isLoading}
                      className="font-mono tabular-nums"
                    />
                    <DollarEquivalent ethAmount={amount} editorial />

                    <div className="flex flex-wrap gap-2 pt-1">
                      {percentageOptions.map((option) => (
                        <Button
                          key={option.label}
                          variant={
                            option.value > 0 &&
                            amount &&
                            Number(userBalance) > 0 &&
                            Number(amount) ===
                              Number(userBalance) * option.value
                              ? "default"
                              : "outline"
                          }
                          size="sm"
                          onClick={() => fillAmount(option.value)}
                          type="button"
                          disabled={isLoading}
                          className="font-mono text-xs tabular-nums"
                        >
                          {option.label}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <Button
                    onClick={handleSendTip}
                    disabled={!amount || isLoading || !tip.walletAddress}
                    size="lg"
                    className="w-full"
                  >
                    {isLoading ? (
                      <>
                        <Loader2
                          className="h-4 w-4 animate-spin"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                        {isConfirming ? "Confirming..." : "Sending..."}
                      </>
                    ) : (
                      "Send tip"
                    )}
                  </Button>

                  {(isSending || isConfirming) && (
                    <p
                      role="status"
                      aria-live="polite"
                      className="flex items-center gap-2 text-xs text-muted-foreground"
                    >
                      <Loader2
                        className="h-3.5 w-3.5 animate-spin"
                        aria-hidden="true"
                      />
                      {isConfirming
                        ? "Transaction sent. Waiting for confirmation..."
                        : "Check your wallet to approve the transaction..."}
                    </p>
                  )}

                  <Dialog
                    open={showReceiptModal}
                    onOpenChange={(open) => {
                      setShowReceiptModal(open);
                      if (!open) setAmount("");
                    }}
                  >
                    <DialogContent className="max-w-md rounded-2xl border border-border bg-card p-6 text-card-foreground">
                      <div className="space-y-2 text-center">
                        <Image
                          src="https://cryptologos.cc/logos/ethereum-eth-logo.png?v=029"
                          alt="Ethereum"
                          width={40}
                          height={40}
                          className="mx-auto"
                        />
                        <h2 className="text-xl font-medium text-foreground">
                          ETH tip receipt
                        </h2>
                        <span className="inline-block rounded-md border border-[#16a34a]/30 bg-[#16a34a]/10 px-2.5 py-0.5 font-mono text-xs text-[#16a34a] dark:border-[#4cc38a]/30 dark:bg-[#4cc38a]/10 dark:text-[#4cc38a]">
                          Confirmed
                        </span>
                      </div>

                      <div className="rounded-xl border border-border bg-secondary/50 p-4">
                        <p className="font-mono text-xs text-muted-foreground">
                          Amount received
                        </p>
                        <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-foreground">
                          {amount} ETH
                        </p>
                      </div>

                      <div>
                        <p className="font-mono text-xs text-muted-foreground">
                          From wallet
                        </p>
                        <code className="mt-1 block break-all rounded-md border border-border bg-secondary/50 px-3 py-2 font-mono text-xs text-foreground">
                          {address}
                        </code>
                      </div>

                      {data && (
                        <div className="text-center pt-1">
                          <a
                            href={`${currentChain?.blockExplorers?.default.url}/tx/${data}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
                          >
                            View transaction on explorer
                            <ExternalLink
                              className="h-3.5 w-3.5"
                              strokeWidth={1.5}
                            />
                          </a>
                        </div>
                      )}
                    </DialogContent>
                  </Dialog>
                </div>
              )}

              {tip.note && (
                <p className="text-sm text-muted-foreground">{tip.note}</p>
              )}
            </section>
          )}

          {!tip.nestugeEnabled && !showCrypto && (
            <div className="rounded-2xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
              Tipping options are being updated. Please check back soon.
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-16 max-w-3xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-4xl font-bold text-center mb-4">{tip.title}</h1>
        <p className="text-center text-muted-foreground mb-12">
          {tip.description}
        </p>

        {tip.nestugeEnabled && (
          <Card className="bg-card border-sky-500/30 shadow-xl mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-6 w-6 text-sky-400" />
                <span>{tip.nestugeTitle || "Tip with Nestuge"}</span>
              </CardTitle>
              <CardDescription>
                {tip.nestugeDescription ||
                  "Pay securely with card, bank transfer or mobile money via Nestuge."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {nestugeAmounts.length > 0 && (
                <div>
                  <p className="mb-2 text-sm font-medium">
                    Popular tip amounts:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {nestugeAmounts.map((value) => (
                      <Badge
                        key={value}
                        variant="outline"
                        className="border-sky-500/40 bg-sky-500/10 px-3 py-1 font-mono text-sm text-sky-300"
                      >
                        ${value}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {tip.nestugeUrl ? (
                <a
                  href={tip.nestugeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-sky-500 px-4 text-sm font-medium text-white transition hover:bg-sky-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  {tip.nestugeButtonText || "Continue to Nestuge"}
                  <ExternalLink className="h-4 w-4" />
                </a>
              ) : (
                <div className="space-y-2">
                  <Button type="button" disabled className="w-full">
                    <ExternalLink className="mr-2 h-4 w-4" />
                    Nestuge checkout coming soon
                  </Button>
                  <p className="text-center text-xs text-muted-foreground">
                    Card and mobile money tips will be available here soon.
                    {showCrypto
                      ? " You can still send a crypto tip below."
                      : ""}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {showCrypto && (
          <Card className="bg-card border-primary/20 shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wallet className="h-6 w-6 text-primary" />
                <span>{tip.cardTitle}</span>
              </CardTitle>
              <CardDescription>{tip.cardDescription}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6" aria-busy={isLoading}>
              <div className="flex flex-col md:flex-row gap-6 items-center">
                <div className="bg-white p-4 rounded-xl">
                  {tip.qrImage?.url ? (
                    <Image
                      src={tip.qrImage.url}
                      alt={tip.qrImage.alt || "Tip QR code"}
                      width={144}
                      height={144}
                      className="h-36 w-36 object-contain"
                    />
                  ) : (
                    <QrCode className="h-32 w-32 text-black" />
                  )}
                </div>
                <div className="flex-1 space-y-4">
                  {tip.walletAddress && (
                    <div>
                      <p className="text-sm font-medium mb-1">
                        Wallet Address:
                      </p>
                      <p className="text-xs md:text-sm bg-muted p-2 rounded-md break-all">
                        {tip.walletAddress}
                      </p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium mb-2">
                      Accepted Tokens:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {(tip.acceptedTokens.length > 0
                        ? tip.acceptedTokens
                        : ["ETH"]
                      ).map((token) => (
                        <Badge key={token} variant="outline" className="text-xl">
                          {token}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-center mb-4">
                <ConnectButton
                  showBalance={{
                    smallScreen: false,
                    largeScreen: false,
                  }}
                />
              </div>

              {isConnected && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label htmlFor="amount" className="text-sm font-medium">
                        Amount (ETH)
                      </label>
                      <label
                        htmlFor="amount"
                        className="text-sm flex flex-col justify-end items-end font-medium"
                      >
                        <button
                          type="button"
                          className="underline text-primary hover:text-primary/80 disabled:cursor-not-allowed disabled:opacity-50"
                          onClick={() => fillAmount(1)}
                          disabled={isLoading}
                        >
                          Balance
                        </button>
                        {userBalance ? (
                          <span className="text-primary">
                            {Number(userBalance).toFixed(5)} ETH
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Loader2
                              className="h-3 w-3 animate-spin"
                              aria-hidden="true"
                            />
                            Loading balance...
                          </span>
                        )}
                      </label>
                    </div>
                    <Input
                      id="amount"
                      type="number"
                      placeholder="0.01"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      disabled={isLoading}
                    />
                    <DollarEquivalent ethAmount={amount} />
                    <div>
                      {percentageOptions.map((option) => (
                        <Button
                          key={option.label}
                          variant={
                            amount &&
                            Number(userBalance) > 0 &&
                            Number(amount) ===
                              Number(userBalance) * option.value
                              ? "default"
                              : "outline"
                          }
                          size="sm"
                          className="mr-2 mb-2"
                          onClick={() => fillAmount(option.value)}
                          type="button"
                          disabled={isLoading}
                        >
                          {option.label.toLowerCase()}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <Button
                    onClick={handleSendTip}
                    disabled={!amount || isLoading || !tip.walletAddress}
                    className="w-full"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        {isConfirming ? "Confirming..." : "Sending..."}
                      </>
                    ) : (
                      "Send Tip"
                    )}
                  </Button>
                  {(isSending || isConfirming) && (
                    <p
                      role="status"
                      aria-live="polite"
                      className="flex items-center justify-center gap-2 text-xs text-muted-foreground"
                    >
                      <Loader2
                        className="h-3.5 w-3.5 animate-spin"
                        aria-hidden="true"
                      />
                      {isConfirming
                        ? "Transaction sent. Waiting for confirmation..."
                        : "Check your wallet to approve the transaction..."}
                    </p>
                  )}
                  <Dialog
                    open={showReceiptModal}
                    onOpenChange={(open) => {
                      setShowReceiptModal(open);
                      if (!open) setAmount("");
                    }}
                  >
                    <DialogContent className="max-w-[400px] mx-auto p-0 bg-card rounded-xl shadow-lg font-sans text-card-foreground">
                      <div className="text-center mb-6 mt-6">
                        <Image
                          src="https://cryptologos.cc/logos/ethereum-eth-logo.png?v=029"
                          alt="Ethereum"
                          width={48}
                          height={48}
                          className="mx-auto mb-2"
                        />
                        <h2 className="m-0 text-2xl font-semibold text-card-foreground">
                          ETH Tip Receipt
                        </h2>
                        <span className="inline-block mt-2 px-3 py-1 bg-muted rounded-lg text-base text-green-600 dark:text-lime-400 tracking-wide">
                          CONFIRMED
                        </span>
                      </div>
                      <div className="bg-muted px-5 py-4 rounded-lg mb-4">
                        <p className="m-0 mb-2 text-green-600 dark:text-lime-400 text-base font-semibold">
                          Amount Received:
                        </p>
                        <p className="m-0 text-xl text-card-foreground font-bold">
                          {amount} ETH
                        </p>
                      </div>
                      <div className="mb-4">
                        <p className="m-0 mb-1 text-muted-foreground text-base font-semibold">
                          From Wallet:
                        </p>
                        <code className="bg-muted px-3 py-1.5 rounded-md text-foreground text-sm break-all block">
                          {address}
                        </code>
                      </div>
                      <div className="text-center mt-6 mb-4">
                        <span className="text-sm text-muted-foreground">
                          Thank you for using our Web3 service.
                        </span>
                      </div>
                      {data && (
                        <div className="text-center mb-4">
                          <a
                            href={`${currentChain?.blockExplorers?.default.url}/tx/${data}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center text-primary hover:underline justify-center"
                          >
                            View transaction on Etherscan
                            <ExternalLink className="ml-1 h-4 w-4" />
                          </a>
                        </div>
                      )}
                    </DialogContent>
                  </Dialog>
                </div>
              )}
              {tip.note && (
                <p className="text-center text-sm text-muted-foreground">
                  {tip.note}
                </p>
              )}
            </CardContent>
          </Card>
        )}

        {!tip.nestugeEnabled && !showCrypto && (
          <Card className="bg-card border-primary/20 shadow-xl">
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              Tipping options are being updated. Please check back soon.
            </CardContent>
          </Card>
        )}
      </motion.div>
    </div>
  );
}

export default function TipMeClient({ tip }: { tip: TipContent }) {
  return (
    <WalletProviders>
      <TipMeContent tip={tip} />
    </WalletProviders>
  );
}
