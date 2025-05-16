"use client";

import React, { useState } from "react";
import {
  useAccount,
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

export default function SupportPage() {
  const { toast } = useToast();
  const [amount, setAmount] = useState("");
  const { isConnected, address } = useAccount();

  const { data, sendTransaction, status } = useSendTransaction();
  const isSending = status === "pending";

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash: data,
  });

  // Handle success effect
  React.useEffect(() => {
    if (isSuccess) {
      toast({
        title: "Transaction successful!",
        description: "Thank you for your support!",
      });
      setAmount("");

      // Trigger confetti effect
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  }, [isSuccess, toast]);

  const handleSendTip = () => {
    if (!amount) return;

    try {
      sendTransaction({
        to: "0x8a371e00cd51E2BE005B86EF73C5Ee9Ef6d23FeB",
        value: parseEther(amount),
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to send transaction",
      });
    }
  };

  const isLoading = isSending || isConfirming;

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
                <div>
                  <p className="text-sm font-medium mb-1">Wallet Address:</p>
                  <p className="text-xs md:text-sm bg-muted p-2 rounded-md break-all">
                    0x8a371e00cd51E2BE005B86EF73C5Ee9Ef6d23FeB
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium mb-2">Accepted Tokens:</p>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline">ETH</Badge>
                    {/* <Badge variant="outline">USDC</Badge>
                    <Badge variant="outline">USDT</Badge>
                    <Badge variant="outline">DAI</Badge> */}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-center mb-4">
              <ConnectButton />
            </div>

            {isConnected && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="amount" className="text-sm font-medium">
                    Amount (ETH)
                  </label>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    disabled={isLoading}
                  />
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
              </div>
            )}
          </CardContent>
          {data && (
            <CardFooter>
              <a
                href={`https://etherscan.io/tx/${data}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center text-primary hover:underline w-full justify-center"
              >
                View transaction on Etherscan
                <ExternalLink className="ml-1 h-4 w-4" />
              </a>
            </CardFooter>
          )}
        </Card>
      </motion.div>
    </div>
  );
}
