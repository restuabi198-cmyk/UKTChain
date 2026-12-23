import { useState } from "react";
import { registerStudent } from "../../services/contractService";
import {
	validateStudentId,
	validateWalletAddress,
} from "../../utils/validators";
import { NETWORK_EXPLORER_URL, NETWORK_NAME } from "../../utils/constants";
import {
	IconAlert,
	IconCheck,
	IconExternalLink,
	IconShield,
	IconUserPlus,
} from "../../components/Icons";

export default function RegisterStudent({ onRegistered }) {
	const [studentId, setStudentId] = useState("");
	const [walletAddress, setWalletAddress] = useState("");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [result, setResult] = useState(null);

	async function handleSubmit(event) {
		event.preventDefault();
		setError("");
		setResult(null);

		const idValidation = validateStudentId(studentId);
		if (!idValidation.valid) return setError(idValidation.message);
		const walletValidation = validateWalletAddress(walletAddress.trim());
		if (!walletValidation.valid) return setError(walletValidation.message);

		try {
			setLoading(true);
			const response = await registerStudent(studentId, walletAddress.trim());
			if (response.status !== 1)
				throw new Error("Transaksi registrasi tidak berhasil.");
			setResult(response);
			setStudentId("");
			setWalletAddress("");
			onRegistered?.();
		} catch (err) {
			setError(
				err.reason ||
					err.shortMessage ||
					err.message ||
					"Registrasi mahasiswa gagal.",
			);
		} finally {
			setLoading(false);
		}
	}

	return (
		<section className="mx-auto max-w-2xl space-y-6">
			<div className="card-elevated overflow-hidden rounded-3xl">
				<div className="border-b border-slate-100 bg-gradient-to-r from-slate-50/90 to-blue-50/40 px-6 py-6 sm:px-8">
					<div className="flex items-center gap-4">
						<div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/20">
							<IconUserPlus className="h-6 w-6" />
						</div>
						<div>
							<h2 className="text-xl font-bold tracking-tight text-slate-900">
								Registrasi Mahasiswa
							</h2>
							<p className="mt-0.5 text-sm text-slate-500">
								Hubungkan ID mahasiswa dengan alamat wallet Ethereum.
							</p>
						</div>
					</div>
				</div>

				<form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-8">
					<div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4 text-xs leading-relaxed text-blue-900">
						<IconShield className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
						<span>
							Pastikan alamat wallet MetaMask milik mahasiswa sudah valid.
							Setelah terdaftar di Smart Contract, wallet tersebut dapat melihat
							dan membayar tagihan UKT.
						</span>
					</div>

					<div>
						<label
							htmlFor="student-id"
							className="mb-2 block text-sm font-semibold text-slate-700"
						>
							ID Mahasiswa
						</label>
						<input
							id="student-id"
							type="number"
							min="1"
							step="1"
							required
							value={studentId}
							onChange={(e) => setStudentId(e.target.value)}
							placeholder="Contoh: 1001"
							className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
						/>
						<p className="mt-1.5 text-xs text-slate-400">
							Gunakan angka positif unik untuk setiap mahasiswa.
						</p>
					</div>

					<div>
						<label
							htmlFor="student-wallet"
							className="mb-2 block text-sm font-semibold text-slate-700"
						>
							Wallet Address Mahasiswa
						</label>
						<input
							id="student-wallet"
							type="text"
							required
							value={walletAddress}
							onChange={(e) => setWalletAddress(e.target.value)}
							placeholder="0x..."
							className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 font-mono text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
						/>
						<p className="mt-1.5 text-xs text-slate-400">
							Format alamat Ethereum 42 karakter diawali <span className="font-mono">0x</span>.
						</p>
					</div>

					{error && (
						<div
							role="alert"
							className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
						>
							<IconAlert className="mt-0.5 h-4 w-4 shrink-0" />
							<span className="break-words">{error}</span>
						</div>
					)}

					{result && (
						<div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 text-sm text-emerald-900">
							<div className="flex items-center gap-2 font-bold text-emerald-800">
								<IconCheck className="h-4 w-4" />
								<span>Mahasiswa berhasil didaftarkan!</span>
							</div>
							<p className="mt-1.5 break-all font-mono text-xs text-emerald-700">
								Tx: {result.transactionHash}
							</p>
							<a
								className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800"
								href={`${NETWORK_EXPLORER_URL}/tx/${result.transactionHash}`}
								target="_blank"
								rel="noreferrer"
							>
								<span>Lihat di Sepolia Etherscan</span>
								<IconExternalLink className="h-3.5 w-3.5" />
							</a>
						</div>
					)}

					<div className="pt-2">
						<button
							type="submit"
							disabled={loading}
							className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] px-5 py-3.5 text-sm font-semibold text-white shadow-md shadow-blue-900/15 transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
						>
							{loading ? (
								<>
									<span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
									<span>Memproses Transaksi...</span>
								</>
							) : (
								<>
									<IconUserPlus className="h-4 w-4" />
									<span>Daftarkan Mahasiswa</span>
								</>
							)}
						</button>
						<p className="mt-3 text-center text-xs text-slate-400">
							Memerlukan konfirmasi transaksi MetaMask pada {NETWORK_NAME}.
						</p>
					</div>
				</form>
			</div>
		</section>
	);
}
