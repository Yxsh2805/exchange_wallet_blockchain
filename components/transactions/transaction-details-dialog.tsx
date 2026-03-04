"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useWallet } from "@/contexts/wallet-context"
import { SUPPORTED_NETWORKS } from "@/lib/constants"
import { formatAddress } from "@/lib/wallet-utils"
import { ExternalLink, Copy, ArrowUpRight, ArrowDownLeft, ArrowRightLeft } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import type { Transaction } from "@/types/wallet"

interface TransactionDetailsDialogProps {
  transaction: Transaction | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function TransactionDetailsDialog({ transaction, open, onOpenChange }: TransactionDetailsDialogProps) {
  const { wallet } = useWallet()
  const { toast } = useToast()

  if (!transaction) return null

  const currentNetwork = Object.values(SUPPORTED_NETWORKS).find((network) => network.chainId === wallet.chainId)

  const getTransactionIcon = (type: Transaction["type"]) => {
    switch (type) {
      case "send":
        return <ArrowUpRight className="h-6 w-6 text-red-500" />
      case "receive":
        return <ArrowDownLeft className="h-6 w-6 text-green-500" />
      case "swap":
        return <ArrowRightLeft className="h-6 w-6 text-blue-500" />
      default:
        return <ArrowRightLeft className="h-6 w-6" />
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

  const copyToClipboard = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text)
    toast({
      title: "Copied",
      description: `${label} copied to clipboard`,
    })
  }

  const openInExplorer = () => {
    if (currentNetwork) {
      window.open(`${currentNetwork.blockExplorer}/tx/${transaction.hash}`, "_blank")
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            {getTransactionIcon(transaction.type)}
            <span className="capitalize">{transaction.type} Transaction</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Status */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Status</span>
            <Badge className={getStatusColor(transaction.status)}>{transaction.status}</Badge>
          </div>

          <Separator />

          {/* Amount */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Amount</span>
            <div className="text-right">
              <div className="font-semibold">
                {transaction.value} {transaction.token?.symbol || "ETH"}
              </div>
              <div className="text-xs text-muted-foreground">
                ${(Number.parseFloat(transaction.value) * 2500).toFixed(2)} USD
              </div>
            </div>
          </div>

          {/* From Address */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">From</span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm">{formatAddress(transaction.from)}</span>
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(transaction.from, "From address")}>
                <Copy className="h-3 w-3" />
              </Button>
            </div>
          </div>

          {/* To Address */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">To</span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm">{formatAddress(transaction.to)}</span>
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(transaction.to, "To address")}>
                <Copy className="h-3 w-3" />
              </Button>
            </div>
          </div>

          <Separator />

          {/* Transaction Hash */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Transaction Hash</span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm">{formatAddress(transaction.hash)}</span>
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(transaction.hash, "Transaction hash")}>
                <Copy className="h-3 w-3" />
              </Button>
            </div>
          </div>

          {/* Timestamp */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Timestamp</span>
            <div className="text-right text-sm">
              <div>{new Date(transaction.timestamp).toLocaleDateString()}</div>
              <div className="text-xs text-muted-foreground">
                {new Date(transaction.timestamp).toLocaleTimeString()}
              </div>
            </div>
          </div>

          {/* Network */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Network</span>
            <Badge variant="secondary">{currentNetwork?.name || "Unknown"}</Badge>
          </div>

          {/* Token Info (if applicable) */}
          {transaction.token && (
            <>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Token</span>
                <div className="flex items-center gap-2">
                  <img
                    src={transaction.token.logoURI || "/placeholder.svg"}
                    alt={transaction.token.symbol}
                    className="w-5 h-5"
                  />
                  <span className="font-semibold">{transaction.token.symbol}</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Token Address</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm">{formatAddress(transaction.token.address)}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(transaction.token!.address, "Token address")}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </>
          )}

          {/* Actions */}
          <div className="flex gap-2 pt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Close
            </Button>
            <Button onClick={openInExplorer} className="flex-1">
              <ExternalLink className="h-4 w-4 mr-2" />
              View on Explorer
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
