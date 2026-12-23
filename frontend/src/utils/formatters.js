import { formatEther } from "ethers";

// =============================================
// FORMAT NOMINAL ETH
// =============================================

export function formatETH(value, decimals = 6) {
	if (value === null || value === undefined || value === "") {
		return "0 ETH";
	}

	try {
		const amount = formatEther(BigInt(value));

		return `${Number(amount).toFixed(decimals)} ETH`;
	} catch {
		return "0 ETH";
	}
}

// =============================================
// FORMAT ALAMAT WALLET
// =============================================

export function formatWalletAddress(address) {
	if (!address || typeof address !== "string") {
		return "-";
	}

	if (address.length < 12) {
		return address;
	}

	return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

// =============================================
// FORMAT TANGGAL
// =============================================

export function formatDate(date) {
	if (!date) {
		return "-";
	}

	const parsedDate = new Date(date);

	if (Number.isNaN(parsedDate.getTime())) {
		return "-";
	}

	return new Intl.DateTimeFormat("id-ID", {
		day: "2-digit",
		month: "long",
		year: "numeric",
	}).format(parsedDate);
}

// =============================================
// FORMAT ANGKA
// =============================================

export function formatNumber(value) {
	const number = Number(value ?? 0);

	if (!Number.isFinite(number)) {
		return "0";
	}

	return new Intl.NumberFormat("id-ID").format(number);
}
