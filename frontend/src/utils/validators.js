
import { isAddress } from "ethers";

// =============================================
// VALIDASI ID MAHASISWA
// =============================================
export function validateStudentId(studentId) {
    if (!/^[1-9]\d*$/.test(String(studentId))) {
        return {
            valid: false,
            message: "ID mahasiswa harus berupa angka positif.",
        };
    }

    return {
        valid: true,
        message: "",
    };
}

// =============================================
// VALIDASI NOMINAL UKT
// =============================================
export function validateAmount(amount) {
    if (!/^[1-9]\d*$/.test(String(amount))) {
        return {
            valid: false,
            message: "Nominal UKT harus berupa angka positif.",
        };
    }

    return {
        valid: true,
        message: "",
    };
}

// =============================================
// VALIDASI SEMESTER
// =============================================
export function validateSemester(semester) {
    if (!/^[1-9]\d*$/.test(String(semester))) {
        return {
            valid: false,
            message: "Semester harus berupa angka positif.",
        };
    }

    return {
        valid: true,
        message: "",
    };
}

// =============================================
// VALIDASI ALAMAT WALLET
// =============================================
export function validateWalletAddress(walletAddress) {
    if (!walletAddress || !isAddress(walletAddress)) {
        return {
            valid: false,
            message: "Alamat wallet tidak valid.",
        };
    }

    return {
        valid: true,
        message: "",
    };
}
