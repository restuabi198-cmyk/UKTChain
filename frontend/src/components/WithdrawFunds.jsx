import { useEffect, useState } from "react";
import {
	getAvailableFunds,
	withdrawFunds,
} from "../services/contractService";
import { CONTRACT_ADDRESS } from "../config/contractConfig";
import { NETWORK_EXPLORER_URL, NETWORK_NAME } from "../utils/constants";
import {
	IconAlert,
	IconCheck,
	IconExternalLink,
	IconRefresh,
	IconShield,
	IconWallet,
	IconWithdraw,
} from "./Icons";

export default function WithdrawFunds({ onWithdrawSuccess }) {
	const [funds, setFunds] = useState({
		amountWei: "0",
		amountEth: "0",
	});

	const [loading, setLoading] = useState(true);
	const [withdrawing, setWithdrawing] = useState(false);
	const [showConfirm, setShowConfirm] = useState(false);
	const [error, setError] = useState("");
	const [success, setSuccess] = useState("");
	const [result, setResult] = useState(null);

	async function loadFunds() {
		try {
			setLoading(true);
			setError("");

			const data = await getAvailableFunds();
			setFunds(data);
		} catch (err) {
			setError(
				err.shortMessage ||
					err.message ||
					"Gagal mengambil saldo Smart Contract.",
			);
		} finally {
			setLoading(false);
		}
	}

	useEffect(() => {
		let cancelled = false;

		async function fetchInitial() {
			try {
				setLoading(true);
				setError("");
				const data = await getAvailableFunds();
				if (!cancelled) {
					setFunds(data);
				}
			} catch (err) {
				if (!cancelled) {
					setError(
						err.shortMessage ||
							err.message ||
							"Gagal mengambil saldo Smart Contract.",
					);
				}
			} finally {
				if (!cancelled) {
					setLoading(false);
				}
			}
		}

		fetchInitial();
		return () => {
			cancelled = true;
		};
	}, []);

	async function executeWithdraw() {
		setShowConfirm(false);

		try {
			setWithdrawing(true);
			setError("");
			setSuccess("");
			setResult(null);

			const response = await withdrawFunds();

			setResult(response);
			setSuccess("Penarikan dana berhasil dilakukan!");

			await loadFunds();

			if (onWithdrawSuccess) {
				await onWithdrawSuccess(response);
			}
		} catch (err) {
			console.error("DETAIL ERROR PENARIKAN:", err);

			setError(
				err.reason ||
					err.shortMessage ||
					err.message ||
					"Penarikan dana gagal.",
			);
		} finally {
			setWithdrawing(false);
		}
	}

	const hasFunds = BigInt(funds.amountWei || "0") > 0n;

	return (
		<section className="mx-auto max-w-3xl space-y-6">
			{/* Balance Vault Card */}
			<div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1120] via-[#132347] to-[#1D4ED8] p-7 text-white shadow-[0_18px_40px_-15px_rgba(30,58,138,0.45)] sm:p-9">
				<div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-sky-400/20 blur-2xl" />
				<div className="pointer-events-none absolute -bottom-16 left-1/3 h-40 w-40 rounded-full bg-indigo-400/20 blur-2xl" />

				<div className="relative flex flex-wrap items-start justify-between gap-4">
					<div>
						<span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-sky-200">
							<IconWallet className="h-3.5 w-3.5" />
							<span>Saldo Smart Contract</span>
						</span>

						<h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
							{loading
								? "Memuat..."
								: `${Number(funds.amountEth).toFixed(6)} ETH`}
						</h2>

						<p className="mt-2 break-all font-mono text-xs text-sky-200/85">
							{funds.amountWei} Wei
						</p>
					</div>

					<a
						href={`${NETWORK_EXPLORER_URL}/address/${CONTRACT_ADDRESS}`}
						target="_blank"
						rel="noopener noreferrer"
						className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
					>
						<span>Kontrak di Etherscan</span>
						<IconExternalLink className="h-3.5 w-3.5" />
					</a>
				</div>

				<div className="relative mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 text-xs text-slate-300">
					<span>{NETWORK_NAME}</span>
					<span className="font-mono text-sky-200/80">{CONTRACT_ADDRESS}</span>
				</div>
			</div>

			{/* Alerts */}
			{error && (
				<div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
					<IconAlert className="mt-0.5 h-4 w-4 shrink-0" />
					<span className="break-words">{error}</span>
				</div>
			)}

			{success && (
				<div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
					<IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
					<span>{success}</span>
				</div>
			)}

			{/* Action Card */}
			<div className="card-elevated rounded-3xl p-6 sm:p-8">
				<div className="flex items-start gap-3.5">
					<div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
						<IconShield className="h-5 w-5" />
					</div>
					<div>
						<h3 className="text-base font-bold text-slate-900">
							Informasi Penarikan Dana
						</h3>
						<p className="mt-1 text-sm leading-relaxed text-slate-500">
							Penarikan akan memindahkan seluruh saldo yang terkumpul di Smart
							Contract langsung ke wallet administrator yang terhubung.
						</p>
					</div>
				</div>

				<div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
					<p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
						Jumlah Dana yang Akan Ditarik
					</p>
					<p className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900">
						{loading
							? "Memuat..."
							: `${Number(funds.amountEth).toFixed(6)} ETH`}
					</p>
				</div>

				<div className="mt-6 flex flex-col gap-3 sm:flex-row">
					<button
						type="button"
						onClick={() => setShowConfirm(true)}
						disabled={loading || withdrawing || !hasFunds}
						className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] px-5 py-3.5 text-sm font-semibold text-white shadow-md shadow-blue-900/15 transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
					>
						{withdrawing ? (
							<>
								<span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
								<span>Memproses Penarikan...</span>
							</>
						) : (
							<>
								<IconWithdraw className="h-4 w-4" />
								<span>Tarik Seluruh Dana</span>
							</>
						)}
					</button>

					<button
						type="button"
						onClick={loadFunds}
						disabled={loading || withdrawing}
						className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
					>
						<IconRefresh className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
						<span>Refresh Saldo</span>
					</button>
				</div>

				{!loading && !hasFunds && (
					<p className="mt-3 text-xs text-slate-400">
						Saldo saat ini 0 ETH. Dana akan tersedia setelah mahasiswa
						melakukan pembayaran tagihan.
					</p>
				)}
			</div>

			{/* Receipt Card */}
			{result && (
				<div className="card-elevated rounded-3xl p-6 sm:p-8">
					<div className="flex items-center gap-2 font-bold text-emerald-700">
						<IconCheck className="h-5 w-5" />
						<h3 className="text-base">Bukti Transaksi Penarikan</h3>
					</div>

					<div className="mt-4 grid grid-cols-1 gap-4 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 text-sm sm:grid-cols-2">
						<div>
							<p className="text-xs font-medium text-slate-500">
								Jumlah Ditarik
							</p>
							<p className="mt-1 font-bold text-slate-900">
								{result.amountEth} ETH
							</p>
						</div>

						<div>
							<p className="text-xs font-medium text-slate-500">
								Transaction Hash
							</p>
							<p className="mt-1 break-all font-mono text-xs text-slate-700">
								{result.transactionHash}
							</p>
						</div>
					</div>

					<a
						href={`${NETWORK_EXPLORER_URL}/tx/${result.transactionHash}`}
						target="_blank"
						rel="noopener noreferrer"
						className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800"
					>
						<span>Lihat Transaksi di Sepolia Etherscan</span>
						<IconExternalLink className="h-3.5 w-3.5" />
					</a>
				</div>
			)}

			<p className="text-center text-xs text-slate-400">
				Penarikan dana hanya dapat dieksekusi oleh wallet administrator yang
				terdaftar di Smart Contract.
			</p>

			{/* Confirmation Modal */}
			{showConfirm && (
				<div className="fixed inset-0 z-50 flex items-center justify-center p-4">
					<div
						className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
						onClick={() => setShowConfirm(false)}
					/>
					<div className="animate-fade-in relative z-10 w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
						<div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
							<IconWithdraw className="h-6 w-6" />
						</div>
						<h3 className="mt-4 text-lg font-bold text-slate-900">
							Konfirmasi Penarikan Dana
						</h3>
						<p className="mt-2 text-sm leading-relaxed text-slate-600">
							Anda akan menarik seluruh saldo tersedia sebesar{" "}
							<strong className="font-semibold text-slate-900">
								{Number(funds.amountEth).toFixed(6)} ETH
							</strong>{" "}
							dari Smart Contract ke wallet administrator. Lanjutkan transaksi di
							MetaMask?
						</p>
						<div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
							<button
								type="button"
								onClick={() => setShowConfirm(false)}
								className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
							>
								Batal
							</button>
							<button
								type="button"
								onClick={executeWithdraw}
								className="cursor-pointer rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
							>
								Ya, Tarik Dana
							</button>
						</div>
					</div>
				</div>
			)}
		</section>
	);
}
