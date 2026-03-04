"use client"

import { ProtectedRoute } from "@/components/auth/protected-route"
import { WalletConnectButton } from "@/components/wallet/wallet-connect-button"
import { WalletInfo } from "@/components/wallet/wallet-info"
import { NetworkSwitcher } from "@/components/wallet/network-switcher"
import { PortfolioOverview } from "@/components/tokens/portfolio-overview"
import { TokenList } from "@/components/tokens/token-list"
import { SwapInterface } from "@/components/swap/swap-interface"
import { TransactionList } from "@/components/transactions/transaction-list"
import { TransactionStats } from "@/components/transactions/transaction-stats"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAuth } from "@/contexts/auth-context"
import { useWallet } from "@/contexts/wallet-context"
import { useToast } from "@/hooks/use-toast"
import { LogOut, Wallet, ArrowRightLeft, TrendingUp, History, Coins } from "lucide-react"
import { useRouter } from "next/navigation"

export default function DashboardPage() {
  const { user, logout } = useAuth()
  const { wallet } = useWallet()
  const { toast } = useToast()
  const router = useRouter()

  const handleLogout = async () => {
    try {
      await logout()
      toast({
        title: "Signed out",
        description: "Successfully signed out of your account",
      })
      router.push("/")
    } catch (error) {
      toast({
        title: "Sign out failed",
        description: "Failed to sign out",
        variant: "destructive",
      })
    }
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted">
        {/* Header */}
        <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-2 rounded-lg bg-primary/20 border border-primary/30">
                  <Wallet className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-xl font-bold gradient-text">SwapWallet</h1>
                  <p className="text-sm text-muted-foreground">Welcome back, {user?.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <NetworkSwitcher />
                <WalletConnectButton />
                <Button variant="ghost" size="sm" onClick={handleLogout}>
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8">
          {!wallet.isConnected ? (
            <div className="max-w-2xl mx-auto">
              <Card className="glass-card">
                <CardContent className="text-center py-12">
                  <Wallet className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
                  <h2 className="text-2xl font-bold mb-4">Connect Your Wallet</h2>
                  <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                    Connect your MetaMask wallet to start trading and managing your crypto portfolio with SwapWallet.
                  </p>
                  <WalletConnectButton />
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="grid lg:grid-cols-4 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-3">
                <Tabs defaultValue="portfolio" className="space-y-6">
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="portfolio" className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4" />
                      Portfolio
                    </TabsTrigger>
                    <TabsTrigger value="tokens" className="flex items-center gap-2">
                      <Coins className="h-4 w-4" />
                      Tokens
                    </TabsTrigger>
                    <TabsTrigger value="swap" className="flex items-center gap-2">
                      <ArrowRightLeft className="h-4 w-4" />
                      Swap
                    </TabsTrigger>
                    <TabsTrigger value="history" className="flex items-center gap-2">
                      <History className="h-4 w-4" />
                      History
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="portfolio">
                    <PortfolioOverview />
                  </TabsContent>

                  <TabsContent value="tokens">
                    <TokenList />
                  </TabsContent>

                  <TabsContent value="swap">
                    <SwapInterface />
                  </TabsContent>

                  <TabsContent value="history" className="space-y-6">
                    <TransactionStats />
                    <TransactionList />
                  </TabsContent>
                </Tabs>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                <WalletInfo />
              </div>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  )
}
