"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useTokens } from "@/contexts/token-context"
import { useWallet } from "@/contexts/wallet-context"
import { formatBalance } from "@/lib/wallet-utils"
import { ethers } from "ethers"
import { RefreshCw, TrendingUp } from "lucide-react"
import { useState } from "react"
import { useToast } from "@/hooks/use-toast"

export function PortfolioOverview() {
  const { tokens, updateTokenBalances, loading } = useTokens()
  const { wallet } = useWallet()
  const { toast } = useToast()
  const [refreshing, setRefreshing] = useState(false)

  if (!wallet.isConnected) {
    return null
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    try {
      await updateTokenBalances()
      toast({
        title: "Portfolio Updated",
        description: "Successfully refreshed token balances",
      })
    } catch (error) {
      toast({
        title: "Refresh Failed",
        description: "Failed to refresh portfolio",
        variant: "destructive",
      })
    } finally {
      setRefreshing(false)
    }
  }

  // Calculate total portfolio value (mock prices for demo)
  const totalValue = tokens.reduce((sum, token) => {
    // Use raw token balance (in wei/unit) and format with ethers to avoid prettified strings like "< 0.0001"
    let balanceNum = 0
    try {
      balanceNum = Number.parseFloat(ethers.formatUnits(token.balance || "0", token.decimals))
    } catch {
      balanceNum = 0
    }

    const mockPrice = token.symbol === "USDC" || token.symbol === "USDT" ? 1 : Math.random() * 100 + 10
    return sum + balanceNum * mockPrice
  }, 0)

  const ethBalance = (() => {
    try {
      return Number.parseFloat(ethers.formatUnits(wallet.balance || "0", 18))
    } catch {
      return 0
    }
  })()
  const ethValue = ethBalance * 2500 // Mock ETH price
  const totalPortfolioValue = totalValue + ethValue

  return (
    <div className="space-y-6">
      {/* Portfolio Summary */}
      <Card className="glass-card">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-lg">Portfolio Overview</CardTitle>
          <Button variant="ghost" size="sm" onClick={handleRefresh} disabled={refreshing || loading}>
            <RefreshCw className={`h-4 w-4 ${refreshing || loading ? "animate-spin" : ""}`} />
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="text-3xl font-bold">${totalPortfolioValue.toFixed(2)}</div>
              <div className="flex items-center gap-2 text-sm">
                <TrendingUp className="h-4 w-4 text-green-500" />
                <span className="text-green-500">+2.4% (24h)</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t">
              <div>
                <div className="text-sm text-muted-foreground">Total Assets</div>
                <div className="font-semibold">{tokens.length + 1}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Networks</div>
                <div className="font-semibold">1</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Native Token (ETH) */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-lg">Native Balance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                <img src="/placeholder-logo.png" alt="ETH" className="w-6 h-6" />
              </div>
              <div>
                <div className="font-semibold">Ethereum</div>
                <div className="text-sm text-muted-foreground">ETH</div>
              </div>
            </div>
            <div className="text-right">
              <div className="font-semibold">{formatBalance(wallet.balance)} ETH</div>
              <div className="text-sm text-muted-foreground">${ethValue.toFixed(2)}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Token List */}
      {tokens.length > 0 && (
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-lg">Token Balances</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {tokens.map((token) => {
                const balance = formatBalance(token.balance || "0", token.decimals)
                const mockPrice = token.symbol === "USDC" || token.symbol === "USDT" ? 1 : Math.random() * 100 + 10
                const value = Number.parseFloat(balance) * mockPrice

                return (
                  <div key={token.address} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                        <img src={token.logoURI || "/placeholder.svg"} alt={token.symbol} className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="font-semibold">{token.name}</div>
                        <div className="text-sm text-muted-foreground">{token.symbol}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">
                        {balance} {token.symbol}
                      </div>
                      <div className="text-sm text-muted-foreground">${value.toFixed(2)}</div>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
