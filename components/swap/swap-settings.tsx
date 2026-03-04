"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"

interface SwapSettingsProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  slippage: number
  onSlippageChange: (slippage: number) => void
}

export function SwapSettings({ open, onOpenChange, slippage, onSlippageChange }: SwapSettingsProps) {
  const [customSlippage, setCustomSlippage] = useState(slippage.toString())

  const presetSlippages = [0.1, 0.5, 1.0, 3.0]

  const handleSlippageSelect = (value: number) => {
    onSlippageChange(value)
    setCustomSlippage(value.toString())
  }

  const handleCustomSlippageChange = (value: string) => {
    setCustomSlippage(value)
    const numValue = Number.parseFloat(value)
    if (!Number.isNaN(numValue) && numValue >= 0 && numValue <= 50) {
      onSlippageChange(numValue)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Swap Settings</DialogTitle>
        </DialogHeader>
        <div className="space-y-6">
          <div className="space-y-3">
            <Label>Slippage Tolerance</Label>
            <div className="flex gap-2">
              {presetSlippages.map((preset) => (
                <Button
                  key={preset}
                  variant={slippage === preset ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleSlippageSelect(preset)}
                  className="flex-1"
                >
                  {preset}%
                </Button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                placeholder="Custom"
                value={customSlippage}
                onChange={(e) => handleCustomSlippageChange(e.target.value)}
                className="flex-1"
                min="0"
                max="50"
                step="0.1"
              />
              <span className="text-sm text-muted-foreground">%</span>
            </div>
            {Number.parseFloat(customSlippage) > 5 && (
              <div className="text-sm text-destructive">High slippage tolerance may result in unfavorable trades</div>
            )}
          </div>

          <div className="space-y-3">
            <Label>Transaction Settings</Label>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Transaction Deadline</span>
                <Badge variant="secondary">20 minutes</Badge>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Gas Price</span>
                <Badge variant="secondary">Auto</Badge>
              </div>
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancel
            </Button>
            <Button onClick={() => onOpenChange(false)} className="flex-1">
              Save Settings
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
