"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { Token } from "@/types/wallet"
import { formatBalance, formatAddress } from "@/lib/wallet-utils"
import { ExternalLink, Plus, TrendingUp, TrendingDown } from "lucide-react"
import { SUPPORTED_NETWORKS } from "@/lib/constants"
import { useWallet } from "@/contexts/wallet-context"

interface TokenCardProps {
  token: Token
  onAddToMetaMask?: (token: Token) => void
  onViewDetails?: (token: Token) => void
}

export function TokenCard({ token, onAddToMetaMask, onViewDetails }: TokenCardProps) {
  const { wallet } = useWallet()
  const currentNetwork = Object.values(SUPPORTED_NETWORKS).find((network) => network.chainId === wallet.chainId)

  const balance = formatBalance(token.balance || "0", token.decimals)
  const mockPrice = token.symbol === "USDC" || token.symbol === "USDT" ? 1 : Math.random() * 100 + 10
  const value = Number.parseFloat(balance) * mockPrice
  const priceChange = (Math.random() - 0.5) * 10 // Mock price change

  const openInExplorer = () => {
    if (currentNetwork) {
      window.open(`${currentNetwork.blockExplorer}/token/${token.address}`, "_blank")
    }
  }

  return (
    <Card className="glass-card hover:bg-muted/50 transition-colors">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
              <img src={token.logoURI || "/placeholder.svg"} alt={token.symbol} className="w-8 h-8" />
            </div>
            <div>
              <div className="font-semibold text-lg">{token.symbol}</div>
              <div className="text-sm text-muted-foreground">{token.name}</div>
            </div>
          </div>
          <div className="flex gap-1">
            {onAddToMetaMask && (
              <Button variant="ghost" size="sm" onClick={() => onAddToMetaMask(token)}>
                <Plus className="h-4 w-4" />
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={openInExplorer}>
              <ExternalLink className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Balance</span>
            <span className="font-semibold">
              {balance} {token.symbol}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Value</span>
            <span className="font-semibold">${value.toFixed(2)}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Price</span>
            <div className="flex items-center gap-2">
              <span className="font-semibold">${mockPrice.toFixed(2)}</span>
              <div
                className={`flex items-center gap-1 text-xs ${priceChange >= 0 ? "text-green-500" : "text-red-500"}`}
              >
                {priceChange >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                {Math.abs(priceChange).toFixed(1)}%
              </div>
            </div>
          </div>

          <div className="pt-2 border-t">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Contract</span>
              <span className="font-mono">{formatAddress(token.address)}</span>
            </div>
          </div>
        </div>

        {onViewDetails && (
          <Button
            variant="outline"
            size="sm"
            className="w-full mt-3 bg-transparent"
            onClick={() => onViewDetails(token)}
          >
            View Details
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
