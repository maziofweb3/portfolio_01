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
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, ExternalLink, Wallet, QrCode } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import confetti from "canvas-confetti";
import {
  Dialog,
  DialogContent,
  DialogClose
} from "@/components/ui/dialog";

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
  const
    [usd, setUsd] = useState<string | null>(null),
    [gettingAmount, setGettingAmount] = useState<boolean>(false);

  useEffect(() => {
    if (!ethAmount || isNaN(Number(ethAmount)) || Number(ethAmount) === 0) {
      setUsd(null);
      setGettingAmount(false);
      return;
    }
    setGettingAmount(true);
    // Fetch ETH price from CoinGecko
    fetch("https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd")
      .then((res) => res.json())
      .then((data) => {
        const ethPrice = data?.ethereum?.usd;
        if (ethPrice && !isNaN(Number(ethPrice))) {
          setUsd((Number(ethAmount) * ethPrice).toFixed(2));
        } else {
          setUsd(null);
        }
        setGettingAmount(false);
      })
      .catch(() => {
        setUsd(null);
        setGettingAmount(false);
      });
  }, [ethAmount]);

  if (!ethAmount || isNaN(Number(ethAmount)) || Number(ethAmount) === 0) return null;
  return (
    <div className="text-xs mt-1 text-green-500">
      {gettingAmount ? (
        <div className="p-2 w-3 rounded-full animate-spin border-r-2 border-green-500 "></div>
      ) : usd ? (
        <div>
          ≈ ${usd} USD
        </div>
      ) : null}
    </div>
  );
}

export default function SupportPage() {
  const
    // 
    chainId = useChainId(),
    // { writeContractAsync } = useWriteContract(),
    { chains } = useConfig(),
    currentChain = chains.find((c) => c.id === chainId),

    // 
    { toast } = useToast(),
    [amount, setAmount] = useState(""),
    [gettingAmount, setGettingAmount] = useState<boolean>(),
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

  // Handle success effect
  React.useEffect(() => {
    if (isSuccess) {
      toast({
        title: "Transaction successful!",
        description: "Thank you for your support!",
      });
      setShowReceiptModal(true);
      // Trigger confetti effect
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  }, [isSuccess, toast]);

  const
    // 
    handleSendTip = async () => {
      if (!amount) return;

      try {
        await sendTransaction({
          to: "0x8a371e00cd51E2BE005B86EF73C5Ee9Ef6d23FeB",
          value: parseEther(amount),
        });

        await fetch("/api/generate-receipt", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amount,
            walletAddress: address,
          }),
        });
      } catch (error) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to send transaction",
        });
      }
    },
    fillAmount = (percentage: number) => {
      setAmount(String(Number(userBalance) * percentage))
    }
    ,
    isLoading = isSending || isConfirming;

  return (
    <div className="container mx-auto px-4 py-16 max-w-3xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-4xl font-bold text-center mb-4">
          Support My Work with a Tip
        </h1>
        <p className="text-center text-muted-foreground mb-12">
          If you love my work and want to support me, consider sending a small
          crypto tip. Thanks!
        </p>

        <Card className="backdrop-blur-sm bg-card/80 border-primary/20 shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-6 w-6 text-primary" />
              <span>Send a Crypto Tip</span>
            </CardTitle>
            <CardDescription>
              Connect your wallet and send ETH directly to my address
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-col md:flex-row gap-6 items-center">
              <div className="bg-white p-4 rounded-xl">
                <QrCode className="h-32 w-32 text-black" />
              </div>
              <div className="flex-1 space-y-4">
                {/* <div>
                  <p className="text-sm font-medium mb-1">Wallet Address:</p>
                  <p className="text-xs md:text-sm bg-muted p-2 rounded-md break-all">
                    0x8a371e00cd51E2BE005B86EF73C5Ee9Ef6d23FeB
                  </p>
                </div> */}
                <div className="*:text-2xl">
                  <p className="text-sm font-medium mb-2">Accepted Tokens:</p>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline" className="text-xl">ETH</Badge>
                    {/* <Badge variant="outline">USDC</Badge>
                    <Badge variant="outline">USDT</Badge>
                    <Badge variant="outline">DAI</Badge> */}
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
                        className="underline text-primary hover:text-primary/80"
                        onClick={() => fillAmount(1)}
                      >
                        Balance
                      </button>
                      {userBalance ? (
                        <span className="text-primary">
                          {Number(userBalance).toFixed(5)} ETH
                        </span>
                      ) : (
                        <div className="p-2 rounded-full border-r-2 border-primary animate-spin" />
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
                      >
                        {option.label}
                      </Button>
                    ))}
                  </div>
                </div>

                <Button
                  onClick={handleSendTip}
                  disabled={!amount || isLoading}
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
                <Dialog open={showReceiptModal} onOpenChange={(open) => {
                  setShowReceiptModal(open);
                  if (!open) setAmount("");
                }}>
                  <DialogContent className="max-w-[400px] mx-auto p-0 bg-zinc-900 rounded-xl shadow-lg font-sans text-zinc-100">
                    <div className="text-center mb-6 mt-6">
                      <img
                        src="https://cryptologos.cc/logos/ethereum-eth-logo.png?v=029"
                        alt="Ethereum"
                        width={48}
                        height={48}
                        className="mx-auto mb-2"
                      />
                      <h2 className="m-0 text-2xl font-semibold text-white">
                        ETH Tip Receipt
                      </h2>
                      <span className="inline-block mt-2 px-3 py-1 bg-zinc-800 rounded-lg text-base text-lime-400 tracking-wide">
                        CONFIRMED
                      </span>
                    </div>
                    <div className="bg-zinc-800 px-5 py-4 rounded-lg mb-4">
                      <p className="m-0 mb-2 text-lime-400 text-base font-semibold">
                        Amount Received:
                      </p>
                      <p className="m-0 text-xl text-white font-bold">
                        {amount} ETH
                      </p>
                    </div>
                    <div className="mb-4">
                      <p className="m-0 mb-1 text-zinc-400 text-base font-semibold">
                        From Wallet:
                      </p>
                      <code className="bg-zinc-900 px-3 py-1.5 rounded-md text-zinc-100 text-sm break-all block">
                        {address}
                      </code>
                    </div>
                    <div className="text-center mt-6 mb-4">
                      <span className="text-sm text-zinc-400">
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
          </CardContent>

        </Card>
      </motion.div>
    </div>
  );
}
