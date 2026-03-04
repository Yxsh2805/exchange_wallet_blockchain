"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useTransactions } from "@/contexts/transaction-context"
import { useWallet } from "@/contexts/wallet-context"
import { SUPPORTED_NETWORKS } from "@/lib/constants"
import { formatAddress } from "@/lib/wallet-utils"
import { ExternalLink, ArrowUpRight, ArrowDownLeft, ArrowRightLeft, Search, Filter } from "lucide-react"
import { useState } from "react"
import { TransactionDetailsDialog } from "./transaction-details-dialog"
import type { Transaction } from "@/types/wallet"

export function TransactionList() {
  const { transactions, swapHistory } = useTransactions()
  const { wallet } = useWallet()
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState("all")
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null)
  const [showDetails, setShowDetails] = useState(false)

  if (!wallet.isConnected) {
    return null
  }

  const currentNetwork = Object.values(SUPPORTED_NETWORKS).find((network) => network.chainId === wallet.chainId)

  // Combine regular transactions and swap transactions
  const allTransactions = [
    ...transactions,
    ...swapHistory.map((swap) => ({
      hash: swap.txHash,
      from: wallet.address || "",
      to: swap.toToken.address,
      value: swap.fromAmount,
      timestamp: swap.timestamp,
      status: swap.status as Transaction["status"],
      type: "swap" as const,
      token: swap.fromToken,
    })),
  ].sort((a, b) => b.timestamp - a.timestamp)

  const filteredTransactions = allTransactions.filter((tx) => {
    const matchesSearch =
      tx.hash.toLowerCase().includes(search.toLowerCase()) ||
      tx.from.toLowerCase().includes(search.toLowerCase()) ||
      tx.to.toLowerCase().includes(search.toLowerCase())

    const matchesFilter = filter === "all" || tx.type === filter

    return matchesSearch && matchesFilter
  })

  const getTransactionIcon = (type: Transaction["type"]) => {
    switch (type) {
      case "send":
        return <ArrowUpRight className="h-4 w-4 text-red-500" />
      case "receive":
        return <ArrowDownLeft className="h-4 w-4 text-green-500" />
      case "swap":
        return <ArrowRightLeft className="h-4 w-4 text-blue-500" />
      default:
        return <ArrowRightLeft className="h-4 w-4" />
    }
  }

  const getStatusColor = (status: Transaction["status"]) => {
    switch (status) {
      case "confirmed":
        return "bg-green-500/20 text-green-500 border-green-500/30"
      case "pending":
        return "bg-yellow-500/20 text-yellow-500 border-yellow-500/30"
      case "failed":
        return "bg-red-500/20 text-red-500 border-red-500/30"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const openInExplorer = (txHash: string) => {
    if (currentNetwork) {
      window.open(`${currentNetwork.blockExplorer}/tx/${txHash}`, "_blank")
    }
  }

  const handleViewDetails = (tx: Transaction) => {
    setSelectedTransaction(tx)
    setShowDetails(true)
  }

  return (
    <>
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-lg">Transaction History</CardTitle>
          <div className="flex gap-4 mt-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search transactions..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="w-40">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="send">Send</SelectItem>
                <SelectItem value="receive">Receive</SelectItem>
                <SelectItem value="swap">Swap</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {filteredTransactions.length === 0 ? (
            <div className="text-center py-8">
              <ArrowRightLeft className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Transactions Found</h3>
              <p className="text-muted-foreground">
                {search || filter !== "all"
                  ? "Try adjusting your search or filter criteria."
                  : "Your transaction history will appear here once you start trading."}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTransactions.map((tx) => (
                <div
                  key={tx.hash}
                  className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors cursor-pointer"
                  onClick={() => handleViewDetails(tx)}
                >
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-full bg-muted">{getTransactionIcon(tx.type)}</div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold capitalize">{tx.type}</span>
                        <Badge className={getStatusColor(tx.status)}>{tx.status}</Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {new Date(tx.timestamp).toLocaleDateString()} at {new Date(tx.timestamp).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="font-semibold">
                        {tx.value} {tx.token?.symbol || "ETH"}
                      </div>
                      <div className="text-xs text-muted-foreground">{formatAddress(tx.hash)}</div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        openInExplorer(tx.hash)
                      }}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <TransactionDetailsDialog transaction={selectedTransaction} open={showDetails} onOpenChange={setShowDetails} />
    </>
  )
}
