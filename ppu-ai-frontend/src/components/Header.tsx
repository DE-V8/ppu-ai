import { useWallet } from '@txnlab/use-wallet-react'

export function Header({ balance = 0 }: { balance?: number }) {
  const { wallets, activeAddress, isReady } = useWallet()

  if (!isReady) return null

  const peraWallet = wallets?.find(w => w.id === 'pera')

  return (
    <header className="flex justify-between items-center p-6 border-b border-slate-800 bg-slate-900 shadow-md">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
          NexusAI
        </h1>
        <span className="px-2 py-1 text-xs font-semibold bg-blue-500/10 text-blue-400 rounded-full border border-blue-500/20">
          Pre-Paid
        </span>
      </div>

      <div>
        {activeAddress ? (
          <div className="flex items-center gap-6">
            <div className="flex flex-col items-end">
              <span className="text-xs text-slate-400">Virtual Balance</span>
              <span className="text-sm font-semibold text-emerald-400">
                {(balance / 1000000).toFixed(2)} ALGO
              </span>
            </div>
            <div className="w-px h-8 bg-slate-800"></div>
            <div className="flex flex-col items-end">
              <span className="text-xs text-slate-400">Connected Wallet</span>
              <span className="font-mono text-sm text-emerald-400">
                {activeAddress.substring(0, 6)}...{activeAddress.substring(activeAddress.length - 4)}
              </span>
            </div>
            <button
              onClick={peraWallet?.disconnect}
              className="px-4 py-2 text-sm font-medium text-red-400 bg-red-400/10 hover:bg-red-400/20 rounded-lg transition-colors border border-red-400/20"
            >
              Disconnect
            </button>
          </div>
        ) : (
          <button
            onClick={peraWallet?.connect}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-lg transition-all shadow-[0_0_15px_rgba(37,99,235,0.4)] hover:shadow-[0_0_25px_rgba(37,99,235,0.6)]"
          >
            Connect Pera
          </button>
        )}
      </div>
    </header>
  )
}
