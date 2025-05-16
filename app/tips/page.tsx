"use client"

import { useState } from "react"
import { useAccount, useSendTransaction, useWaitForTransaction } from "wagmi"
import { parseEther } from "viem"
import { ConnectButton } from "@rainbow-me/rainbowkit"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Loader2, ExternalLink, EclipseIcon as Ethereum } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import { motion } from "framer-motion"

export default function TipsPage() {
  const { toast } = useToast()
  const [amount, setAmount] = useState("")
  const { isConnected, address } = useAccount()

  const { data, sendTransaction, isLoading: isSending } = useSendTransaction()

  const { isLoading: isConfirming } = useWaitForTransaction({
    hash: data?.hash,
    onSuccess() {
      toast({
        title: "Transaction successful!",
        description: "Thank you for your support!",
      })
      setAmount("")
    },
  })

  const handleSendTip = () => {
    if (!amount) return

    try {
      sendTransaction({
        to: "0x8a371e00cd51E2BE005B86EF73C5Ee9Ef6d23FeB",
        value: parseEther(amount),
      })
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to send transaction",
      })
    }
  }

  const isLoading = isSending || isConfirming

  return (
    <div className="container mx-auto px-4 py-16 max-w-3xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <h1 className="text-4xl font-bold text-center mb-8">Send Me Crypto Tips</h1>
        <p className="text-center text-muted-foreground mb-12">
          If you appreciate my work and would like to support me, you can send me ETH tips.
        </p>

        <Card className="backdrop-blur-sm bg-card/80 border-primary/20 shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Ethereum className="h-6 w-6 text-primary" />
              <span>Send ETH Tip</span>
            </CardTitle>
            <CardDescription>Connect your wallet and send ETH directly to my address</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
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

                <Button onClick={handleSendTip} disabled={!amount || isLoading} className="w-full">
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
          {data?.hash && (
            <CardFooter>
              <a
                href={`https://etherscan.io/tx/${data.hash}`}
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
  )
}
