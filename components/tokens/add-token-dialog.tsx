"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useTokens } from "@/contexts/token-context"
import { useWallet } from "@/contexts/wallet-context"
import { useToast } from "@/hooks/use-toast"
import { isValidAddress } from "@/lib/wallet-utils"
import { ethers } from "ethers"
import { Loader2 } from "lucide-react"

interface AddTokenDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AddTokenDialog({ open, onOpenChange }: AddTokenDialogProps) {
  const [address, setAddress] = useState("")
  const [loading, setLoading] = useState(false)
  const [tokenInfo, setTokenInfo] = useState<{
    symbol: string
    name: string
    decimals: number
  } | null>(null)

  const { addToken } = useTokens()
  const { wallet } = useWallet()
  const { toast } = useToast()

  const fetchTokenInfo = async () => {
    if (!address || !isValidAddress(address) || !wallet.provider) {
      return
    }

    setLoading(true)
    try {
      const tokenContract = new ethers.Contract(
        address,
        [
          "function symbol() view returns (string)",
          "function name() view returns (string)",
          "function decimals() view returns (uint8)",
        ],
        wallet.provider,
      )

      const [symbol, name, decimals] = await Promise.all([
        tokenContract.symbol(),
        tokenContract.name(),
        tokenContract.decimals(),
      ])

      setTokenInfo({ symbol, name, decimals: Number(decimals) })
    } catch (error) {
      toast({
        title: "Invalid Token",
        description: "Could not fetch token information. Please check the contract address.",
        variant: "destructive",
      })
      setTokenInfo(null)
    } finally {
      setLoading(false)
    }
  }

  const handleAddToken = () => {
    if (!tokenInfo || !address) return

    const token = {
      address,
      symbol: tokenInfo.symbol,
      name: tokenInfo.name,
      decimals: tokenInfo.decimals,
      logoURI: "/placeholder-logo.png",
    }

    addToken(token)
    toast({
      title: "Token Added",
      description: `${tokenInfo.symbol} has been added to your token list`,
    })

    // Reset form
    setAddress("")
    setTokenInfo(null)
    onOpenChange(false)
  }

  const handleAddressChange = (value: string) => {
    setAddress(value)
    setTokenInfo(null)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Custom Token</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="address">Token Contract Address</Label>
            <div className="flex gap-2">
              <Input
                id="address"
                placeholder="0x..."
                value={address}
                onChange={(e) => handleAddressChange(e.target.value)}
                className="flex-1"
              />
              <Button onClick={fetchTokenInfo} disabled={!address || !isValidAddress(address) || loading} size="sm">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Fetch"}
              </Button>
            </div>
            {address && !isValidAddress(address) && (
              <p className="text-sm text-destructive">Please enter a valid contract address</p>
            )}
          </div>

          {tokenInfo && (
            <div className="space-y-3 p-4 rounded-lg bg-muted/50">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Token Name:</span>
                <span className="font-medium">{tokenInfo.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Symbol:</span>
                <span className="font-medium">{tokenInfo.symbol}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Decimals:</span>
                <span className="font-medium">{tokenInfo.decimals}</span>
              </div>
            </div>
          )}

          <div className="flex gap-2 pt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleAddToken} disabled={!tokenInfo} className="flex-1">
              Add Token
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
