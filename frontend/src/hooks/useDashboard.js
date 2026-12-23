import { useCallback, useState } from "react";

import { getContract } from "../services/contractService";

import {
    NETWORK_CHAIN_ID,
    ERROR_MESSAGES,
} from "../utils/constants";

// =============================================
// CUSTOM HOOK DASHBOARD
// =============================================

export default function useDashboard() {
    const [role, setRole] = useState("disconnected");

    const [studentCount, setStudentCount] = useState("0");
    const [invoiceCount, setInvoiceCount] = useState("0");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // =============================================
    // MEMPERBARUI DATA DASHBOARD
    // =============================================

    const refreshDashboard = useCallback(async (walletAddress) => {
        // Memeriksa koneksi wallet
        if (!walletAddress) {
            setRole("disconnected");
            setError("");

            return "disconnected";
        }

        try {
            setLoading(true);
            setError("");

            // Menghubungkan ke Smart Contract (read only)
            const contract = await getContract(true);

            // Memeriksa jaringan blockchain
            const network = await contract.runner.provider.getNetwork();

            if (Number(network.chainId) !== NETWORK_CHAIN_ID) {
                throw new Error(ERROR_MESSAGES.WRONG_NETWORK);
            }

            // Mengambil data Smart Contract
            const [
                adminAddress,
                students,
                invoices,
            ] = await Promise.all([
                contract.admin(),
                contract.studentCount(),
                contract.invoiceCount(),
            ]);

            // Memperbarui jumlah mahasiswa dan tagihan
            setStudentCount(students.toString());
            setInvoiceCount(invoices.toString());

            // =============================================
            // IDENTIFIKASI ADMIN
            // =============================================

            if (
                walletAddress.toLowerCase() ===
                adminAddress.toLowerCase()
            ) {
                setRole("admin");

                return "admin";
            }

            // =============================================
            // IDENTIFIKASI MAHASISWA TERDAFTAR
            // =============================================

            const isRegistered = await contract.registeredWallets(
                walletAddress
            );

            if (isRegistered) {
                setRole("student");

                return "student";
            }

            // =============================================
            // WALLET BELUM TERDAFTAR
            // =============================================

            setRole("unregistered");

            return "unregistered";

        } catch (err) {
            console.error(
                "DIAGNOSTIK BLOCKCHAIN GAGAL:",
                err
            );

            setRole("error");

            setError(
                err.shortMessage ||
                err.reason ||
                err.message ||
                "Gagal membaca Smart Contract."
            );

            return "error";

        } finally {
            setLoading(false);
        }
    }, []);

    // =============================================
    // DATA DAN FUNGSI YANG DIKEMBALIKAN
    // =============================================

    return {
        role,
        studentCount,
        invoiceCount,
        loading,
        error,
        setError,
        refreshDashboard,
    };
}