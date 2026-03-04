"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useWallet } from "@/contexts/wallet-context"
import { SUPPORTED_NETWORKS } from "@/lib/constants"
import { formatAddress, formatBalance } from "@/lib/wallet-utils"
import { Copy, ExternalLink, RefreshCw } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useState } from "react"

export function WalletInfo() {
  const { wallet, getBalance } = useWallet()
  const { toast } = useToast()
  const [refreshing, setRefreshing] = useState(false)

  if (!wallet.isConnected) {
    return null
  }

  const currentNetwork = Object.values(SUPPORTED_NETWORKS).find((network) => network.chainId === wallet.chainId)

  const copyAddress = async () => {
    if (wallet.address) {
      await navigator.clipboard.writeText(wallet.address)
      toast({
        title: "Address Copied",
        description: "Wallet address copied to clipboard",
      })
    }
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    try {
      await getBalance()
      toast({
        title: "Balance Updated",
        description: "Successfully refreshed wallet balance",
      })
    } catch (error) {
      toast({
        title: "Refresh Failed",
        description: "Failed to refresh balance",
        variant: "destructive",
      })
    } finally {
      setRefreshing(false)
    }
  }

  const openInExplorer = () => {
    if (currentNetwork && wallet.address) {
      window.open(`${currentNetwork.blockExplorer}/address/${wallet.address}`, "_blank")
    }
  }

  return (
    <Card className="glass-card">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg">Wallet Info</CardTitle>
        <Button variant="ghost" size="sm" onClick={handleRefresh} disabled={refreshing}>
          <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Address</span>
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm">{formatAddress(wallet.address || "")}</span>
            <Button variant="ghost" size="sm" onClick={copyAddress}>
              <Copy className="h-3 w-3" />
            </Button>
            <Button variant="ghost" size="sm" onClick={openInExplorer}>
              <ExternalLink className="h-3 w-3" />
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Network</span>
          <Badge variant="secondary">{currentNetwork?.name || "Unknown"}</Badge>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Balance</span>
          <div className="text-right">
            <div className="font-semibold">{formatBalance(wallet.balance)} ETH</div>
            <div className="text-xs text-muted-foreground">
              ${(Number.parseFloat(wallet.balance) * 2500).toFixed(2)} USD
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
