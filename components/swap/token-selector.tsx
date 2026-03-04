"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ChevronDown, Search } from "lucide-react"
import type { Token } from "@/types/wallet"
import { formatBalance } from "@/lib/wallet-utils"

interface TokenSelectorProps {
  selectedToken: Token | null
  onSelectToken: (token: Token) => void
  tokens: Token[]
  excludeToken?: Token | null
}

export function TokenSelector({ selectedToken, onSelectToken, tokens, excludeToken }: TokenSelectorProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")

  const filteredTokens = tokens.filter((token) => {
    const matchesSearch =
      token.name.toLowerCase().includes(search.toLowerCase()) ||
      token.symbol.toLowerCase().includes(search.toLowerCase())
    const isNotExcluded = !excludeToken || token.address !== excludeToken.address
    return matchesSearch && isNotExcluded
  })

  const handleSelectToken = (token: Token) => {
    onSelectToken(token)
    setOpen(false)
    setSearch("")
  }

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)} className="flex items-center gap-2 min-w-[120px]">
        {selectedToken ? (
          <>
            <img src={selectedToken.logoURI || "/placeholder.svg"} alt={selectedToken.symbol} className="w-5 h-5" />
            <span>{selectedToken.symbol}</span>
          </>
        ) : (
          <span>Select Token</span>
        )}
        <ChevronDown className="h-4 w-4" />
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Select Token</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search tokens..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="max-h-80 overflow-y-auto space-y-2">
              {filteredTokens.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">No tokens found</div>
              ) : (
                filteredTokens.map((token) => (
                  <Button
                    key={token.address}
                    variant="ghost"
                    onClick={() => handleSelectToken(token)}
                    className="w-full justify-start h-auto p-3"
                  >
                    <div className="flex items-center gap-3 w-full">
                      <img src={token.logoURI || "/placeholder.svg"} alt={token.symbol} className="w-8 h-8" />
                      <div className="flex-1 text-left">
                        <div className="font-semibold">{token.symbol}</div>
                        <div className="text-sm text-muted-foreground">{token.name}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">
                          {token.symbol === "ETH" ? "ETH" : formatBalance(token.balance || "0", token.decimals)}
                        </div>
                        {token.symbol !== "ETH" && (
                          <Badge variant="secondary" className="text-xs">
                            {token.decimals} decimals
                          </Badge>
                        )}
                      </div>
                    </div>
                  </Button>
                ))
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
