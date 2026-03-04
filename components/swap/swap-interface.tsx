"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useTokens } from "@/contexts/token-context"
import { useWallet } from "@/contexts/wallet-context"
import { useTransactions } from "@/contexts/transaction-context"
import { useToast } from "@/hooks/use-toast"
import { formatBalance } from "@/lib/wallet-utils"
import { executeContractSwap } from "@/lib/contract-utils"
import { ArrowUpDown, Settings, Loader2, AlertTriangle } from "lucide-react"
import { TokenSelector } from "./token-selector"
import { SwapSettings } from "./swap-settings"
import type { Token } from "@/types/wallet"

export function SwapInterface() {
  const [fromToken, setFromToken] = useState<Token | null>(null)
  const [toToken, setToToken] = useState<Token | null>(null)
  const [fromAmount, setFromAmount] = useState("")
  const [toAmount, setToAmount] = useState("")
  const [slippage, setSlippage] = useState(0.5)
  const [showSettings, setShowSettings] = useState(false)
  const [loading, setLoading] = useState(false)
  const [priceImpact, setPriceImpact] = useState(0)

  const { tokens } = useTokens()
  const { wallet } = useWallet()
  const { addSwapTransaction } = useTransactions()
  const { toast } = useToast()

  // Mock price calculation
  useEffect(() => {
    if (fromAmount && fromToken && toToken) {
      const mockRate = Math.random() * 2 + 0.5 // Random exchange rate
      const calculatedAmount = (Number.parseFloat(fromAmount) * mockRate).toFixed(6)
      setToAmount(calculatedAmount)
      setPriceImpact(Math.random() * 2) // Mock price impact
    } else {
      setToAmount("")
      setPriceImpact(0)
    }
  }, [fromAmount, fromToken, toToken])

  const handleSwapTokens = () => {
    const tempToken = fromToken
    const tempAmount = fromAmount
    setFromToken(toToken)
    setToToken(tempToken)
    setFromAmount(toAmount)
    setToAmount(tempAmount)
  }

  const handleSwap = async () => {
    if (!fromToken || !toToken || !fromAmount || !wallet.address) {
      toast({
        title: "Invalid Swap",
        description: "Please select tokens and enter an amount",
        variant: "destructive",
      })
      return
    }
    // For now, require ERC20 tokens (no native ETH swaps via this path)
    if (fromToken.address === "0x0" || toToken.address === "0x0") {
      toast({
        title: "On-chain swap not supported for native ETH",
        description: "Please select ERC-20 tokens for on-chain swaps in this demo",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    const swapId = `swap_${Date.now()}`

    // Calculate minimum amount out based on slippage
    const minAmountOutNum = Number.parseFloat(toAmount) * (1 - slippage / 100)
    const minAmountOutStr = minAmountOutNum.toString()

    // Add pending swap entry
    const pendingSwap = {
      id: swapId,
      fromToken,
      toToken,
      fromAmount,
      toAmount,
      timestamp: Date.now(),
      txHash: "",
      status: "pending" as const,
      slippage,
    }
    addSwapTransaction(pendingSwap)

    try {
      if (!wallet.provider) throw new Error("No provider available")

      const txHash = await executeContractSwap(
        wallet.provider,
        fromToken.address,
        toToken.address,
        fromAmount,
        minAmountOutStr,
        slippage,
      )

      const completedSwap = {
        ...pendingSwap,
        txHash,
        status: "completed" as const,
      }
      addSwapTransaction(completedSwap)

      toast({
        title: "Swap Successful",
        description: `Swapped ${fromAmount} ${fromToken.symbol} for ${toAmount} ${toToken.symbol}`,
      })

      setFromAmount("")
      setToAmount("")
    } catch (error: any) {
      const failedSwap = {
        ...pendingSwap,
        txHash: "",
        status: "failed" as const,
      }
      addSwapTransaction(failedSwap)

      toast({
        title: "Swap Failed",
        description: error?.message || "Transaction failed. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const getTokenBalance = (token: Token | null) => {
    if (!token) return "0"
    if (token.symbol === "ETH") return wallet.balance
    return formatBalance(token.balance || "0", token.decimals)
  }

  const isInsufficientBalance = () => {
    if (!fromToken || !fromAmount) return false
    const balance = Number.parseFloat(getTokenBalance(fromToken))
    const amount = Number.parseFloat(fromAmount)
    return amount > balance
  }

  const canSwap = () => {
    return fromToken && toToken && fromAmount && toAmount && !isInsufficientBalance() && !loading && wallet.isConnected
  }

  return (
    <div className="space-y-6">
      <Card className="glass-card">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-xl">Swap Tokens</CardTitle>
          <Button variant="ghost" size="sm" onClick={() => setShowSettings(true)}>
            <Settings className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* From Token */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">From</label>
              {fromToken && (
                <span className="text-xs text-muted-foreground">
                  Balance: {getTokenBalance(fromToken)} {fromToken.symbol}
                </span>
              )}
            </div>
            <div className="flex gap-2">
              <div className="flex-1">
                <Input
                  type="number"
                  placeholder="0.0"
                  value={fromAmount}
                  onChange={(e) => setFromAmount(e.target.value)}
                  className="text-lg h-12"
                />
              </div>
              <TokenSelector
                selectedToken={fromToken}
                onSelectToken={setFromToken}
                tokens={[
                  { symbol: "ETH", name: "Ethereum", address: "0x0", decimals: 18, logoURI: "/placeholder-logo.png" },
                  ...tokens,
                ]}
                excludeToken={toToken}
              />
            </div>
            {isInsufficientBalance() && (
              <div className="flex items-center gap-2 text-sm text-destructive">
                <AlertTriangle className="h-4 w-4" />
                Insufficient balance
              </div>
            )}
          </div>

          {/* Swap Button */}
          <div className="flex justify-center">
            <Button variant="ghost" size="sm" onClick={handleSwapTokens} className="rounded-full p-2">
              <ArrowUpDown className="h-4 w-4" />
            </Button>
          </div>

          {/* To Token */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">To</label>
              {toToken && (
                <span className="text-xs text-muted-foreground">
                  Balance: {getTokenBalance(toToken)} {toToken.symbol}
                </span>
              )}
            </div>
            <div className="flex gap-2">
              <div className="flex-1">
                <Input type="number" placeholder="0.0" value={toAmount} readOnly className="text-lg h-12 bg-muted/50" />
              </div>
              <TokenSelector
                selectedToken={toToken}
                onSelectToken={setToToken}
                tokens={[
                  { symbol: "ETH", name: "Ethereum", address: "0x0", decimals: 18, logoURI: "/placeholder-logo.png" },
                  ...tokens,
                ]}
                excludeToken={fromToken}
              />
            </div>
          </div>

          {/* Swap Details */}
          {fromToken && toToken && fromAmount && toAmount && (
            <div className="space-y-2 p-4 rounded-lg bg-muted/50">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Rate</span>
                <span>
                  1 {fromToken.symbol} = {(Number.parseFloat(toAmount) / Number.parseFloat(fromAmount)).toFixed(6)}{" "}
                  {toToken.symbol}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Price Impact</span>
                <span className={priceImpact > 1 ? "text-destructive" : "text-muted-foreground"}>
                  {priceImpact.toFixed(2)}%
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Slippage Tolerance</span>
                <span>{slippage}%</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Minimum Received</span>
                <span>
                  {(Number.parseFloat(toAmount) * (1 - slippage / 100)).toFixed(6)} {toToken.symbol}
                </span>
              </div>
            </div>
          )}

          {/* Swap Button */}
          <Button onClick={handleSwap} disabled={!canSwap()} className="w-full h-12 text-lg" size="lg">
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Swapping...
              </>
            ) : !wallet.isConnected ? (
              "Connect Wallet"
            ) : !fromToken || !toToken ? (
              "Select Tokens"
            ) : !fromAmount ? (
              "Enter Amount"
            ) : isInsufficientBalance() ? (
              "Insufficient Balance"
            ) : (
              "Swap"
            )}
          </Button>

          {/* Warnings */}
          {priceImpact > 1 && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              <span className="text-sm text-destructive">High price impact. Consider reducing swap amount.</span>
            </div>
          )}
        </CardContent>
      </Card>

      <SwapSettings
        open={showSettings}
        onOpenChange={setShowSettings}
        slippage={slippage}
        onSlippageChange={setSlippage}
      />
    </div>
  )
}
