import { useState, useEffect } from 'react'
import { useWallet } from '@txnlab/use-wallet-react'
import { Header } from './components/Header'
import { ServiceCards } from './components/ServiceCards'
import { fetchServices, askAi } from './api/backend'
import { FiSend, FiLoader } from 'react-icons/fi'
import AppWalletProvider from './providers/WalletProvider'

function MainApp() {
  const { activeAddress, transactionSigner } = useWallet()
  const [services, setServices] = useState<any[]>([])
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null)
  
  const [prompt, setPrompt] = useState('')
  const [loading, setLoading] = useState(false)
  
  const [messages, setMessages] = useState<{role: 'user' | 'ai', content: string, explorerUrl?: string}[]>([])

  useEffect(() => {
    fetchServices().then(setServices).catch(err => console.error("Could not fetch services", err))
  }, [])

  const handleSubmit = async () => {
    if (!activeAddress || !transactionSigner) {
      alert("Please connect your Pera wallet first!")
      return
    }
    const service = services.find(s => s.serviceId === selectedServiceId)
    if (!service) {
      alert("Please select a service!")
      return
    }
    if (!prompt.trim()) return;

    const userPrompt = prompt;
    setPrompt('');
    setMessages(prev => [...prev, { role: 'user', content: userPrompt }]);
    setLoading(true);

    try {
      // 1. Build, Sign, and Send Payment Transaction via AlgoKit Utilities
      const { AlgorandClient, microAlgos } = await import('@algorandfoundation/algokit-utils')
      const algorand = AlgorandClient.testNet()
      algorand.setSigner(activeAddress, transactionSigner)
      
      const sendResult = await algorand.send.payment({
        sender: activeAddress,
        receiver: import.meta.env.VITE_RECEIVER_WALLET || "YOUR_RECEIVER_WALLET",
        amount: microAlgos(service.priceInMicroAlgo),
        note: new TextEncoder().encode('PPU-AI Payment'),
      })
      
      // txID is a property in AlgoKit v4, not a method
      const txId = sendResult.txIds[0]

      // 2. Make the API Call to our Backend with the TxId
      const result = await askAi(txId, activeAddress, service.serviceId, userPrompt)
      
      setMessages(prev => [...prev, { 
        role: 'ai', 
        content: result.data.response,
        explorerUrl: result.data.algoExplorerUrl
      }]);
    } catch (err: any) {
      console.error(err)
      setMessages(prev => [...prev, { role: 'ai', content: `Error: ${err?.response?.data?.error || err.message}` }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 pb-12">
      <Header />
      
      <div className="mt-8">
        <h2 className="text-3xl font-semibold mb-2">Select an AI Service</h2>
        <p className="text-slate-400">Payments are secured on-chain using Algorand.</p>
        <ServiceCards services={services} selectedServiceId={selectedServiceId} onSelect={setSelectedServiceId} />
      </div>

      {selectedServiceId && (
        <div className="mt-12 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl flex flex-col h-[500px]">
          <div className="bg-slate-800/50 p-4 border-b border-slate-800">
            <h3 className="font-semibold text-emerald-400">
              NexusAI Session: {services.find(s => s.serviceId === selectedServiceId)?.name}
            </h3>
          </div>
          
          <div className="flex-1 p-6 overflow-y-auto space-y-4">
            {messages.length === 0 && (
              <div className="h-full flex items-center justify-center text-slate-500">
                Type a prompt to begin. You will be asked by Pera Wallet to sign a payment.
              </div>
            )}
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl p-4 ${
                  msg.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-tr-sm' 
                    : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-tl-sm'
                }`}>
                  <pre className="whitespace-pre-wrap font-sans">{msg.content}</pre>
                  {msg.explorerUrl && (
                    <a href={msg.explorerUrl} target="_blank" rel="noreferrer" className="block mt-3 text-xs text-emerald-400 hover:text-emerald-300 underline">
                      View Payment on AlgoExplorer ↗
                    </a>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-slate-800 text-slate-200 border border-slate-700 rounded-2xl p-4 rounded-tl-sm flex items-center gap-3">
                  <FiLoader className="animate-spin text-blue-400" />
                  <span>Waiting for wallet signature and AI response...</span>
                </div>
              </div>
            )}
          </div>

          <div className="p-4 bg-slate-900 border-t border-slate-800">
            <div className="relative flex items-center">
              <input 
                type="text" 
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                placeholder="Ask something..."
                className="w-full bg-slate-950 border border-slate-700 rounded-full py-4 pl-6 pr-14 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-slate-200"
              />
              <button 
                onClick={handleSubmit}
                disabled={loading || !prompt.trim()}
                className="absolute right-2 p-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-full transition-colors"
              >
                <FiSend />
              </button>
            </div>
            <p className="text-center text-xs text-slate-500 mt-3 flex items-center justify-center gap-2">
               You will be prompted by Pera Wallet to pay {services.find(s => s.serviceId === selectedServiceId)?.priceInMicroAlgo / 1000000} ALGO.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

function App() {
  return (
    <AppWalletProvider>
      <MainApp />
    </AppWalletProvider>
  )
}

export default App
