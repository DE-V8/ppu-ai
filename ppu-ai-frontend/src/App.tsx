  import { useState, useEffect } from 'react'
  import { useWallet } from '@txnlab/use-wallet-react'
  import { Header } from './components/Header'
  import { ServiceCards } from './components/ServiceCards'
  import { fetchServices, askAi, fetchWallet, depositWallet } from './api/backend'
  import { FiSend, FiLoader, FiPlus } from 'react-icons/fi'
  import AppWalletProvider from './providers/WalletProvider'

  function MainApp() {
    const { activeAddress, transactionSigner } = useWallet()
    const [services, setServices] = useState<any[]>([])
    const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null)
    
    const [prompt, setPrompt] = useState('')
    const [loading, setLoading] = useState(false)
    const [balance, setBalance] = useState(0)
    const [depositAmount, setDepositAmount] = useState('2')
    const [depositing, setDepositing] = useState(false)
    
    const [messages, setMessages] = useState<{role: 'user' | 'ai', content: string, explorerUrl?: string}[]>([])

    useEffect(() => {
      fetchServices().then(setServices).catch(err => console.error("Could not fetch services", err))
    }, [])

    useEffect(() => {
      if (activeAddress) {
        fetchWallet(activeAddress).then(data => setBalance(data.balance || 0)).catch(err => console.error("Could not fetch wallet", err))
      } else {
        setBalance(0)
      }
    }, [activeAddress])

    const handleDeposit = async () => {
      if (!activeAddress || !transactionSigner) {
        alert("Please connect your Pera wallet first!")
        return
      }
      const amt = parseFloat(depositAmount)
      if (isNaN(amt) || amt <= 0) {
        alert("Please enter a valid amount")
        return
      }

      setDepositing(true)
      try {
        const { AlgorandClient, microAlgos } = await import('@algorandfoundation/algokit-utils')
        const algorand = AlgorandClient.testNet()
        algorand.setSigner(activeAddress, transactionSigner)
        
        const sendResult = await algorand.send.payment({
          sender: activeAddress,
          receiver: import.meta.env.VITE_RECEIVER_WALLET || "AGQYRQPXUTBLVP6KCLOJWMVRZB7LO2ADKVVUUNKKBW3FEGF5IOUPNPRBWQ",
          amount: microAlgos(Math.round(amt * 1000000)),
          note: new TextEncoder().encode('NexusAI Deposit'),
        })
        
        const txId = sendResult.txIds[0]

        const result = await depositWallet(txId, activeAddress)
        setBalance(result.balance)
        alert(`Successfully deposited ${amt} ALGO!`)
      } catch (err: any) {
        console.error(err)
        alert(`Deposit failed: ${err?.response?.data?.error || err.message}`)
      } finally {
        setDepositing(false)
      }
    }

    const handleSubmit = async () => {
      if (!activeAddress) {
        alert("Please connect your Pera wallet first!")
        return
      }
      const service = services.find(s => s.serviceId === selectedServiceId)
      if (!service) {
        alert("Please select a service!")
        return
      }
      if (!prompt.trim()) return;

      if (balance < service.priceInMicroAlgo) {
        alert("Insufficient virtual balance. Please deposit ALGO first.")
        return
      }

      const userPrompt = prompt;
      setPrompt('');
      setMessages(prev => [...prev, { role: 'user', content: userPrompt }]);
      setLoading(true);

      try {
        const result = await askAi(activeAddress, service.serviceId, userPrompt)
        
        setBalance(result.data.remainingBalance)
        setMessages(prev => [...prev, { 
          role: 'ai', 
          content: result.data.response,
          explorerUrl: result.data.algoExplorerUrl
        }]);
      } catch (err: any) {
        console.error(err)
        if (err?.response?.status === 402) {
          alert("Insufficient virtual balance. Please top up!")
        }
        setMessages(prev => [...prev, { role: 'ai', content: `Error: ${err?.response?.data?.error || err.message}` }]);
      } finally {
        setLoading(false);
      }
    }

    return (
      <div className="max-w-5xl mx-auto px-4 pb-12">
        <Header balance={balance} />
        
        {activeAddress && (
          <div className="mt-8 p-6 bg-slate-900 border border-slate-800 rounded-xl shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold mb-1">Top Up Balance</h2>
              <p className="text-sm text-slate-400">Add ALGO to your virtual wallet to chat without interruptions.</p>
            </div>
            <div className="flex items-center gap-3">
              <input 
                type="number"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-lg py-2 px-4 w-24 text-slate-200 focus:outline-none focus:border-emerald-500 text-center"
                min="0.000001"
                step="any"
              />
              <span className="text-slate-400 font-medium">ALGO</span>
              <button 
                onClick={handleDeposit}
                disabled={depositing}
                className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-all shadow-[0_0_15px_rgba(16,185,129,0.2)] hover:shadow-[0_0_20px_rgba(16,185,129,0.4)] flex items-center gap-2"
              >
                {depositing ? <FiLoader className="animate-spin" /> : <FiPlus />}
                {depositing ? 'Processing...' : 'Deposit'}
              </button>
            </div>
          </div>
        )}

        <div className="mt-8">
          <h2 className="text-3xl font-semibold mb-2">Select an AI Service</h2>
          <p className="text-slate-400">Costs are drawn seamlessly from your pre-paid balance.</p>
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
                  Type a prompt to begin. No wallet signature required if you have balance!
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
                    <span>AI is thinking...</span>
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
                  disabled={loading || !prompt.trim() || balance < (services.find(s => s.serviceId === selectedServiceId)?.priceInMicroAlgo || 0)}
                  className="absolute right-2 p-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-full transition-colors"
                >
                  <FiSend />
                </button>
              </div>
              <p className="text-center text-xs text-slate-500 mt-3 flex items-center justify-center gap-2">
                Service Cost: {services.find(s => s.serviceId === selectedServiceId)?.priceInMicroAlgo / 1000000} ALGO. No wallet popup required!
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
