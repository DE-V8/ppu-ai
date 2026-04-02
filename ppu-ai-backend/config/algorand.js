const algosdk = require('algosdk');

const initAlgorand = () => {
    // using AlgoNode's public free tier nodes
    const token = '';
    const server = process.env.ALGORAND_NETWORK === 'mainnet' 
        ? 'https://mainnet-api.algonode.cloud' 
        : 'https://testnet-api.algonode.cloud';
    const port = '';
    
    // indexer for querying past transactions
    const indexerServer = process.env.ALGORAND_NETWORK === 'mainnet'
        ? 'https://mainnet-idx.algonode.cloud'
        : 'https://testnet-idx.algonode.cloud';

    const algodClient = new algosdk.Algodv2(token, server, port);
    const indexerClient = new algosdk.Indexer(token, indexerServer, port);

    return { algodClient, indexerClient };
};

module.exports = initAlgorand;
