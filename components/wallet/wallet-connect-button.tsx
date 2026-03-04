"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useWallet } from "@/contexts/wallet-context"
import { useToast } from "@/hooks/use-toast"
import { Wallet, Loader2 } from "lucide-react"
import { formatAddress } from "@/lib/wallet-utils"

export function WalletConnectButton() {
  const [loading, setLoading] = useState(false)
  const { wallet, connectWallet, disconnectWallet } = useWallet()
  const { toast } = useToast()

  const handleConnect = async () => {
    setLoading(true)
    try {
      await connectWallet()
      toast({
        title: "Wallet Connected",
        description: "Successfully connected to MetaMask",
      })
    } catch (error: any) {
      toast({
        title: "Connection Failed",
        description: error.message || "Failed to connect wallet",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDisconnect = () => {
    disconnectWallet()
    toast({
      title: "Wallet Disconnected",
      description: "Successfully disconnected from MetaMask",
    })
  }

  if (wallet.isConnected) {
    return (
      <Button variant="outline" onClick={handleDisconnect} className="flex items-center gap-2 bg-transparent">
        <Wallet className="h-4 w-4" />
        {formatAddress(wallet.address || "")}
      </Button>
    )
  }

  return (
    <Button onClick={handleConnect} disabled={loading} className="flex items-center gap-2">
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wallet className="h-4 w-4" />}
      Connect Wallet
    </Button>
  )
}
