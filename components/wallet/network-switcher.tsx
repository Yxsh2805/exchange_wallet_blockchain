"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { useWallet } from "@/contexts/wallet-context"
import { SUPPORTED_NETWORKS } from "@/lib/constants"
import { useToast } from "@/hooks/use-toast"
import { ChevronDown, Loader2 } from "lucide-react"

export function NetworkSwitcher() {
  const { wallet, switchNetwork } = useWallet()
  const { toast } = useToast()
  const [switching, setSwitching] = useState(false)

  if (!wallet.isConnected) {
    return null
  }

  const currentNetwork = Object.values(SUPPORTED_NETWORKS).find((network) => network.chainId === wallet.chainId)

  const handleNetworkSwitch = async (chainId: string) => {
    setSwitching(true)
    try {
      await switchNetwork(chainId)
      const network = Object.values(SUPPORTED_NETWORKS).find((n) => n.chainId === chainId)
      toast({
        title: "Network Switched",
        description: `Successfully switched to ${network?.name}`,
      })
    } catch (error: any) {
      toast({
        title: "Network Switch Failed",
        description: error.message || "Failed to switch network",
        variant: "destructive",
      })
    } finally {
      setSwitching(false)
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="flex items-center gap-2 bg-transparent" disabled={switching}>
          {switching ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              <Badge variant="secondary" className="text-xs">
                {currentNetwork?.name || "Unknown"}
              </Badge>
              <ChevronDown className="h-4 w-4" />
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {Object.values(SUPPORTED_NETWORKS).map((network) => (
          <DropdownMenuItem
            key={network.chainId}
            onClick={() => handleNetworkSwitch(network.chainId)}
            className="flex items-center justify-between"
          >
            <span>{network.name}</span>
            {network.chainId === wallet.chainId && <Badge variant="secondary">Current</Badge>}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
