"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useTransactions } from "@/contexts/transaction-context"
import { useWallet } from "@/contexts/wallet-context"
import { TrendingUp, TrendingDown, ArrowRightLeft, Clock } from "lucide-react"

export function TransactionStats() {
  const { transactions, swapHistory } = useTransactions()
  const { wallet } = useWallet()

  if (!wallet.isConnected) {
    return null
  }

  // Calculate stats
  const totalTransactions = transactions.length + swapHistory.length
  const pendingTransactions = [
    ...transactions.filter((tx) => tx.status === "pending"),
    ...swapHistory.filter((swap) => swap.status === "pending"),
  ].length

  const completedTransactions = [
    ...transactions.filter((tx) => tx.status === "confirmed"),
    ...swapHistory.filter((swap) => swap.status === "completed"),
  ].length

  const failedTransactions = [
    ...transactions.filter((tx) => tx.status === "failed"),
    ...swapHistory.filter((swap) => swap.status === "failed"),
  ].length

  // Calculate total volume (mock calculation)
  const totalVolume = [...transactions, ...swapHistory].reduce((sum, tx) => {
    const value = "value" in tx ? tx.value : tx.fromAmount
    return sum + Number.parseFloat(value || "0")
  }, 0)

  const stats = [
    {
      title: "Total Transactions",
      value: totalTransactions.toString(),
      icon: ArrowRightLeft,
      color: "text-blue-500",
      bgColor: "bg-blue-500/20",
    },
    {
      title: "Completed",
      value: completedTransactions.toString(),
      icon: TrendingUp,
      color: "text-green-500",
      bgColor: "bg-green-500/20",
    },
    {
      title: "Pending",
      value: pendingTransactions.toString(),
      icon: Clock,
      color: "text-yellow-500",
      bgColor: "bg-yellow-500/20",
    },
    {
      title: "Failed",
      value: failedTransactions.toString(),
      icon: TrendingDown,
      color: "text-red-500",
      bgColor: "bg-red-500/20",
    },
  ]

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="glass-card">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
                <div>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.title}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Volume Card */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-lg">Transaction Volume</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Total Volume (ETH)</span>
              <span className="text-2xl font-bold">{totalVolume.toFixed(4)} ETH</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Total Volume (USD)</span>
              <span className="text-lg font-semibold">${(totalVolume * 2500).toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Average Transaction</span>
              <span className="font-medium">
                {totalTransactions > 0 ? (totalVolume / totalTransactions).toFixed(4) : "0"} ETH
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Success Rate */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-lg">Success Rate</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Success Rate</span>
              <span className="text-2xl font-bold text-green-500">
                {totalTransactions > 0 ? ((completedTransactions / totalTransactions) * 100).toFixed(1) : "0"}%
              </span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div
                className="bg-green-500 h-2 rounded-full transition-all duration-300"
                style={{
                  width: totalTransactions > 0 ? `${(completedTransactions / totalTransactions) * 100}%` : "0%",
                }}
              />
            </div>
            <div className="grid grid-cols-3 gap-4 text-center text-sm">
              <div>
                <div className="font-semibold text-green-500">{completedTransactions}</div>
                <div className="text-muted-foreground">Success</div>
              </div>
              <div>
                <div className="font-semibold text-yellow-500">{pendingTransactions}</div>
                <div className="text-muted-foreground">Pending</div>
              </div>
              <div>
                <div className="font-semibold text-red-500">{failedTransactions}</div>
                <div className="text-muted-foreground">Failed</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
