import { useCallback, useEffect, useState } from "react";

import { connectWallet as connectMetaMask } from "../services/walletService";

import {
    NETWORK_CHAIN_ID,
    ERROR_MESSAGES,
} from "../utils/constants";

// =============================================
// CUSTOM HOOK WALLET METAMASK
// =============================================

export default function useWallet() {
    const [account, setAccount] = useState("");
    const [chainId, setChainId] = useState(null);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Status jaringan Sepolia
    const isCorrectNetwork = chainId === NETWORK_CHAIN_ID;

    // =============================================
    // MENGHUBUNGKAN WALLET
    // =============================================

    const connectWallet = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const wallet = await connectMetaMask();

            // Memeriksa jaringan blockchain
            if (wallet.chainId !== NETWORK_CHAIN_ID) {
                setAccount("");
                setChainId(wallet.chainId);

                throw new Error(ERROR_MESSAGES.WRONG_NETWORK);
            }

            setAccount(wallet.address);
            setChainId(wallet.chainId);

            return wallet.address;

        } catch (err) {
            setAccount("");

            setError(
                err.shortMessage ||
                err.reason ||
                err.message ||
                "Gagal menghubungkan MetaMask."
            );

            return null;

        } finally {
            setLoading(false);
        }
    }, []);

    // =============================================
    // MEMUTUSKAN KONEKSI WALLET DARI APLIKASI
    // =============================================

    const disconnectWallet = useCallback(() => {
        setAccount("");
        setError("");
    }, []);

    // =============================================
    // MEMANTAU PERUBAHAN AKUN DAN JARINGAN
    // =============================================

    useEffect(() => {
        if (!window.ethereum) return;

        const ethereum = window.ethereum;

        // Memantau perubahan akun MetaMask
        const handleAccountsChanged = (accounts) => {
            setAccount(
                accounts.length > 0 ? accounts[0] : ""
            );

            setError("");
        };

        // Memantau perubahan jaringan
        const handleChainChanged = (newChainId) => {
            const parsedChainId = Number(newChainId);

            setChainId(parsedChainId);

            if (parsedChainId !== NETWORK_CHAIN_ID) {
                setError(ERROR_MESSAGES.WRONG_NETWORK);
            } else {
                setError("");
            }
        };

        // Memasang event listener
        ethereum.on(
            "accountsChanged",
            handleAccountsChanged
        );

        ethereum.on(
            "chainChanged",
            handleChainChanged
        );

        // Mengambil status koneksi awal tanpa meminta izin baru
        const initializeWallet = async () => {
            try {
                const [accounts, networkId] = await Promise.all([
                    ethereum.request({
                        method: "eth_accounts",
                    }),

                    ethereum.request({
                        method: "eth_chainId",
                    }),
                ]);

                if (accounts.length > 0) {
                    setAccount(accounts[0]);
                }

                setChainId(Number(networkId));

                if (Number(networkId) !== NETWORK_CHAIN_ID) {
                    setError(ERROR_MESSAGES.WRONG_NETWORK);
                }

            } catch (err) {
                console.error(
                    "INITIALIZE WALLET ERROR:",
                    err
                );
            }
        };

        initializeWallet();

        // Membersihkan event listener
        return () => {
            ethereum.removeListener(
                "accountsChanged",
                handleAccountsChanged
            );

            ethereum.removeListener(
                "chainChanged",
                handleChainChanged
            );
        };
    }, []);

    // =============================================
    // DATA DAN FUNGSI YANG DIKEMBALIKAN
    // =============================================

    return {
        account,
        chainId,
        isCorrectNetwork,
        loading,
        error,
        setError,
        connectWallet,
        disconnectWallet,
    };
}