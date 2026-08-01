import { useEffect, useState, useCallback } from "react";
import Web3 from "web3";
import {
  hasMetaMask,
  requestAccounts,
  getChainId,
  getWeb3,
  getBalance,
  isCorrectNetwork,
  switchToNetwork,
  subscribeToWalletChanges,
  INITIAL_WALLET_STATE,
  type WalletState,
} from "@/contracts/web3Service";

/** Hook that manages the full MetaMask connection lifecycle. */
export function useWallet() {
  const [wallet, setWallet] = useState<WalletState>(INITIAL_WALLET_STATE);
  const [web3, setWeb3] = useState<Web3 | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);

  const refreshBalance = useCallback(async (w3: Web3, account: string) => {
    const balance = await getBalance(w3, account);
    setWallet((prev) => ({ ...prev, account, balance }));
  }, []);

  const connect = useCallback(async () => {
    if (!hasMetaMask()) {
      setError("MetaMask is not installed. Please install the MetaMask browser extension.");
      return;
    }
    setIsConnecting(true);
    setError(null);
    try {
      const accounts = await requestAccounts();
      const chainId = await getChainId();
      const w3 = getWeb3();
      setWeb3(w3);
      if (accounts.length > 0) {
        const balance = await getBalance(w3, accounts[0]);
        setWallet({
          account: accounts[0],
          chainId,
          balance,
          isConnected: true,
        });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to connect to MetaMask";
      setError(msg);
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const switchNetwork = useCallback(async () => {
    setError(null);
    try {
      await switchToNetwork();
      const chainId = await getChainId();
      setWallet((prev) => ({ ...prev, chainId }));
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to switch network";
      setError(msg);
    }
  }, []);

  useEffect(() => {
    if (!hasMetaMask()) return;
    const unsubscribe = subscribeToWalletChanges(
      async (accounts: string[]) => {
        if (accounts.length === 0) {
          setWallet(INITIAL_WALLET_STATE);
          setWeb3(null);
          return;
        }
        const chainId = await getChainId();
        const w3 = getWeb3();
        setWeb3(w3);
        const balance = await getBalance(w3, accounts[0]);
        setWallet({
          account: accounts[0],
          chainId,
          balance,
          isConnected: true,
        });
      },
      (chainId: string) => {
        setWallet((prev) => ({ ...prev, chainId }));
      },
    );
    return unsubscribe;
  }, []);

  return {
    wallet,
    web3,
    error,
    isConnecting,
    connect,
    switchNetwork,
    refreshBalance,
    correctNetwork: isCorrectNetwork(wallet.chainId),
  };
}
