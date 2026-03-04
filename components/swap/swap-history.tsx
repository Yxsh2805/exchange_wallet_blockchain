"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useTransactions } from "@/contexts/transaction-context"
import { useWallet } from "@/contexts/wallet-context"
import { SUPPORTED_NETWORKS } from "@/lib/constants"
import { formatAddress } from "@/lib/wallet-utils"
import { ExternalLink, ArrowRightLeft } from "lucide-react"

export function SwapHistory() {
  const { swapHistory } = useTransactions()
  const { wallet } = useWallet()

  if (!wallet.isConnected) {
    return null
  }

  const currentNetwork = Object.values(SUPPORTED_NETWORKS).find((network) => network.chainId === wallet.chainId)

  const openInExplorer = (txHash: string) => {
    if (currentNetwork) {
      window.open(`${currentNetwork.blockExplorer}/tx/${txHash}`, "_blank")
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500/20 text-green-500 border-green-500/30"
      case "pending":
        return "bg-yellow-500/20 text-yellow-500 border-yellow-500/30"
      case "failed":
        return "bg-red-500/20 text-red-500 border-red-500/30"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="text-lg">Swap History</CardTitle>
      </CardHeader>
      <CardContent>
        {swapHistory.length === 0 ? (
          <div className="text-center py-8">
            <ArrowRightLeft className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Swaps Yet</h3>
            <p className="text-muted-foreground">Your swap history will appear here once you start trading.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {swapHistory.map((swap) => (
              <div key={swap.id} className="flex items-center justify-between p-4 rounded-lg border">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <img
                      src={swap.fromToken.logoURI || "/placeholder.svg"}
                      alt={swap.fromToken.symbol}
                      className="w-8 h-8"
                    />
                    <ArrowRightLeft className="h-4 w-4 text-muted-foreground" />
                    <img
                      src={swap.toToken.logoURI || "/placeholder.svg"}
                      alt={swap.toToken.symbol}
                      className="w-8 h-8"
                    />
                  </div>
                  <div>
                    <div className="font-semibold">
                      {swap.fromAmount} {swap.fromToken.symbol} → {swap.toAmount} {swap.toToken.symbol}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {new Date(swap.timestamp).toLocaleDateString()} at {new Date(swap.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <Badge className={getStatusColor(swap.status)}>{swap.status}</Badge>
                    <div className="text-xs text-muted-foreground mt-1">{formatAddress(swap.txHash)}</div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => openInExplorer(swap.txHash)}>
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
