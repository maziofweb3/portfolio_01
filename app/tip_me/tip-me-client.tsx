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

const percentageOptions = [
  { label: "25%", value: 0.25 },
  { label: "50%", value: 0.5 },
  { label: "70%", value: 0.7 },
  { label: "80%", value: 0.8 },
  { label: "90%", value: 0.9 },
  { label: "100%", value: 1 },
  {
    label: "clear",
    value: 0,
  }
];

function DollarEquivalent({ ethAmount }: { ethAmount: string }) {
  const [result, setResult] = useState<{
    amount: string;
    usd: string | null;
  } | null>(null);
  const validAmount =
    !!ethAmount && !isNaN(Number(ethAmount)) && Number(ethAmount) > 0;

  useEffect(() => {
    if (!validAmount) return;
    let cancelled = false;

    // Fetch ETH price from CoinGecko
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
    <div className="text-xs mt-1 text-green-500">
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
  const
    // 
    chainId = useChainId(),
    // { writeContractAsync } = useWriteContract(),
    { chains } = useConfig(),
    currentChain = chains.find((c) => c.id === chainId),

    // 
    [amount, setAmount] = useState(""),
    { isConnected, address } = useAccount(),
    { data, sendTransaction, status } = useSendTransaction(),
    isSending = status === "pending",
    { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
      hash: data,
    }),
    userBalance = useBalance({
      address: address,
    }).data?.formatted;

  // Modal state for receipt
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const lastTipRef = React.useRef<{ amount: string; address?: string }>({
    amount: "",
  });
  const receiptSentForRef = React.useRef<string | undefined>(undefined);

  // Handle confirmed transaction: celebrate once per transaction hash and email the receipt.
  React.useEffect(() => {
    if (!isSuccess || !data) return;
    if (receiptSentForRef.current === data) return;
    receiptSentForRef.current = data;

    toast.success("Transaction successful!", {
      description: "Thank you for your support!",
    });
    setShowReceiptModal(true);
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    });

    const tip = lastTipRef.current;
    if (!tip.amount || !tip.address) return;

    toast.loading("Sending receipt email...", { id: "receipt-email" });
    fetch("/api/generate-receipt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: tip.amount,
        walletAddress: tip.address,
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
  }, [isSuccess, data]);

  const
    // 
    handleSendTip = () => {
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
    },
    fillAmount = (percentage: number) => {
      setAmount(String(Number(userBalance) * percentage))
    }
    ,
    isLoading = isSending || isConfirming,
    nestugeAmounts = (tip.nestugeAmounts || [])
      .map((value) => value.trim())
      .filter(Boolean),
    showCrypto = tip.showCrypto !== false;

  return (
    <div className="container mx-auto px-4 py-16 max-w-3xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-4xl font-bold text-center mb-4">
          {tip.title}
        </h1>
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
                    <p className="text-sm font-medium mb-1">Wallet Address:</p>
                    <p className="text-xs md:text-sm bg-muted p-2 rounded-md break-all">
                      {tip.walletAddress}
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-sm font-medium mb-2">Accepted Tokens:</p>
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
              <ConnectButton showBalance={{
                smallScreen: false,
                largeScreen: false
              }} />
            </div>

            {isConnected && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label htmlFor="amount" className="text-sm font-medium">
                      Amount (ETH)
                    </label>
                    <label htmlFor="amount" className="text-sm flex flex-col justify-end items-end font-medium">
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
                  {/* Dollar equivalent display */}
                  <DollarEquivalent ethAmount={amount} />
                  <div>
                    {percentageOptions.map((option) => (
                      <Button
                        key={option.value}
                        variant={
                          amount &&
                            Number(userBalance) > 0 &&
                            Number(amount) === Number(userBalance) * option.value
                            ? "default"
                            : "outline"
                        }
                        size="sm"
                        className="mr-2 mb-2"
                        onClick={() => fillAmount(option.value)}
                        type="button"
                        disabled={isLoading}
                      >
                        {option.label}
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
                <Dialog open={showReceiptModal} onOpenChange={(open) => {
                  setShowReceiptModal(open);
                  if (!open) setAmount("");
                }}>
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
