"use client"

import { useState } from "react"
import { LoginForm } from "@/components/auth/login-form"
import { RegisterForm } from "@/components/auth/register-form"
import { Button } from "@/components/ui/button"
import { Wallet } from "lucide-react"

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-muted p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Logo */}
        <div className="text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="p-3 rounded-full bg-primary/20 border border-primary/30">
              <Wallet className="h-8 w-8 text-primary" />
            </div>
          </div>
          <h1 className="text-2xl font-bold gradient-text">SwapWallet</h1>
        </div>

        {/* Auth Form */}
        {isLogin ? <LoginForm /> : <RegisterForm />}

        {/* Toggle */}
        <div className="text-center">
          <p className="text-sm text-muted-foreground">
            {isLogin ? "Don't have an account?" : "Already have an account?"}
          </p>
          <Button variant="link" onClick={() => setIsLogin(!isLogin)} className="text-primary hover:text-primary/80">
            {isLogin ? "Create Account" : "Sign In"}
          </Button>
        </div>
      </div>
    </div>
  )
}
