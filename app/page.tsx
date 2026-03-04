"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Wallet, ArrowRightLeft, TrendingUp, Shield } from "lucide-react"

export default function HomePage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && user) {
      router.push("/dashboard")
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted">
      <div className="container mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center mb-6">
            <div className="p-3 rounded-full bg-primary/20 border border-primary/30">
              <Wallet className="h-8 w-8 text-primary" />
            </div>
          </div>
          <h1 className="text-5xl font-bold mb-6 text-balance">
            <span className="gradient-text">SwapWallet</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto text-pretty">
            Your gateway to decentralized finance. Trade tokens, manage your portfolio, and connect to multiple networks
            with ease.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" onClick={() => router.push("/auth")} className="text-lg px-8 py-6">
              Get Started
            </Button>
            <Button variant="outline" size="lg" onClick={() => router.push("/auth")} className="text-lg px-8 py-6">
              Sign In
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <Card className="glass-card">
            <CardContent className="p-6 text-center">
              <div className="p-3 rounded-full bg-primary/20 border border-primary/30 w-fit mx-auto mb-4">
                <ArrowRightLeft className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Token Swaps</h3>
              <p className="text-muted-foreground">
                Swap tokens instantly with low fees and minimal slippage across multiple networks.
              </p>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardContent className="p-6 text-center">
              <div className="p-3 rounded-full bg-primary/20 border border-primary/30 w-fit mx-auto mb-4">
                <TrendingUp className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Portfolio Tracking</h3>
              <p className="text-muted-foreground">
                Monitor your crypto holdings with real-time prices and performance analytics.
              </p>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardContent className="p-6 text-center">
              <div className="p-3 rounded-full bg-primary/20 border border-primary/30 w-fit mx-auto mb-4">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Secure & Private</h3>
              <p className="text-muted-foreground">
                Your keys, your crypto. Non-custodial wallet with enterprise-grade security.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <Card className="glass-card max-w-2xl mx-auto">
            <CardContent className="p-8">
              <h2 className="text-3xl font-bold mb-4">Ready to start trading?</h2>
              <p className="text-muted-foreground mb-6">
                Join thousands of users who trust SwapWallet for their crypto needs.
              </p>
              <Button size="lg" onClick={() => router.push("/auth")} className="text-lg px-8 py-6">
                Create Your Wallet
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
