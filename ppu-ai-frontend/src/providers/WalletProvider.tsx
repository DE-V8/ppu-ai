import { WalletId, WalletManager, WalletProvider } from '@txnlab/use-wallet-react'
import type { ReactNode } from 'react'

const walletManager = new WalletManager({
  wallets: [
    WalletId.PERA
  ]
})

export default function AppWalletProvider({ children }: { children: ReactNode }) {
  return (
    <WalletProvider manager={walletManager}>
      {children}
    </WalletProvider>
  )
}
