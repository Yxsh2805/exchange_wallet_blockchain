"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useTokens } from "@/contexts/token-context"
import { useWallet } from "@/contexts/wallet-context"
import { formatBalance, formatAddress, addTokenToMetaMask } from "@/lib/wallet-utils"
import { Plus, ExternalLink, Trash2 } from "lucide-react"
import { useState } from "react"
import { AddTokenDialog } from "./add-token-dialog"
import { useToast } from "@/hooks/use-toast"
import { SUPPORTED_NETWORKS } from "@/lib/constants"

export function TokenList() {
  const { tokens, removeToken } = useTokens()
  const { wallet } = useWallet()
  const { toast } = useToast()
  const [showAddDialog, setShowAddDialog] = useState(false)

  if (!wallet.isConnected) {
    return null
  }

  const currentNetwork = Object.values(SUPPORTED_NETWORKS).find((network) => network.chainId === wallet.chainId)

  const handleAddToMetaMask = async (token: any) => {
    try {
      const success = await addTokenToMetaMask(token)
      if (success) {
        toast({
          title: "Token Added",
          description: `${token.symbol} has been added to MetaMask`,
        })
      }
    } catch (error) {
      toast({
        title: "Failed to Add Token",
        description: "Could not add token to MetaMask",
        variant: "destructive",
      })
    }
  }

  const handleRemoveToken = (address: string, symbol: string) => {
    removeToken(address)
    toast({
      title: "Token Removed",
      description: `${symbol} has been removed from your token list`,
    })
  }

  const openInExplorer = (address: string) => {
    if (currentNetwork) {
      window.open(`${currentNetwork.blockExplorer}/token/${address}`, "_blank")
    }
  }

  return (
    <>
      <Card className="glass-card">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-lg">Token List</CardTitle>
          <Button size="sm" onClick={() => setShowAddDialog(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Token
          </Button>
        </CardHeader>
        <CardContent>
          {tokens.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-muted-foreground mb-4">No tokens found for this network</div>
              <Button onClick={() => setShowAddDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Token
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {tokens.map((token) => (
                <div key={token.address} className="flex items-center justify-between p-4 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                      <img src={token.logoURI || "/placeholder.svg"} alt={token.symbol} className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="font-semibold">{token.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {token.symbol} • {formatAddress(token.address)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="text-right mr-4">
                      <div className="font-semibold">
                        {formatBalance(token.balance || "0", token.decimals)} {token.symbol}
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {token.decimals} decimals
                      </Badge>
                    </div>

                    <Button variant="ghost" size="sm" onClick={() => handleAddToMetaMask(token)}>
                      <Plus className="h-4 w-4" />
                    </Button>

                    <Button variant="ghost" size="sm" onClick={() => openInExplorer(token.address)}>
                      <ExternalLink className="h-4 w-4" />
                    </Button>

                    <Button variant="ghost" size="sm" onClick={() => handleRemoveToken(token.address, token.symbol)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <AddTokenDialog open={showAddDialog} onOpenChange={setShowAddDialog} />
    </>
  )
}
