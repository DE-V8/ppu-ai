import algosdk from 'algosdk';
import { AlgorandClient } from '@algorandfoundation/algokit-utils';

export const buildPaymentTxn = async (
  activeAddress: string,
  priceInMicroAlgo: number,
  receiver: string = "YOUR_RECEIVER_WALLET" // The hardcoded destination wallet
) => {
  const algorand = AlgorandClient.testNet();
  
  // Create a raw payment transaction via algokit utilities
  const txn = await algorand.transactions.payment({
    sender: activeAddress,
    receiver: receiver,
    amount: Object.assign(Object.create(Object.getPrototypeOf(algosdk.microAlgos(priceInMicroAlgo))), algosdk.microAlgos(priceInMicroAlgo)),
    note: new TextEncoder().encode('PPU-AI Service Payment'),
  });

  return txn;
};
