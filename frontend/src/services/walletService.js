import { BrowserProvider } from "ethers";

import {
    NETWORK_CHAIN_ID,
    NETWORK_NAME,
    ERROR_MESSAGES,
} from "../utils/constants";

// =============================================
// MENGHUBUNGKAN WALLET METAMASK
// =============================================

export async function connectWallet() {
    try {
        // Memeriksa ketersediaan MetaMask
        if (!window.ethereum) {
            throw new Error(ERROR_MESSAGES.WALLET_NOT_FOUND);
        }

        // Menghubungkan aplikasi dengan MetaMask
        const provider = new BrowserProvider(window.ethereum);

        // Meminta izin akses akun
        const accounts = await provider.send(
            "eth_requestAccounts",
            []
        );

        if (!accounts || accounts.length === 0) {
            throw new Error("Tidak ada akun MetaMask yang terhubung.");
        }

        // Mengambil signer dan alamat wallet
        const signer = await provider.getSigner();

        const address = await signer.getAddress();

        // Mengambil informasi jaringan
        const network = await provider.getNetwork();

        const chainId = Number(network.chainId);

        return {
            address,
            chainId,
            networkName:
                chainId === NETWORK_CHAIN_ID
                    ? NETWORK_NAME
                    : network.name,
            isCorrectNetwork: chainId === NETWORK_CHAIN_ID,
        };

    } catch (error) {
        console.error("CONNECT WALLET ERROR:", error);

        throw new Error(
            error.reason ||
            error.shortMessage ||
            error.message ||
            "Gagal menghubungkan wallet MetaMask."
        );
    }
}