import { useCallback, useEffect, useState } from "react";
import {
	getInvoicesByStudentWallet,
	payInvoice,
} from "../services/contractService";
import {
	IPFS_GATEWAY_URL,
	NETWORK_EXPLORER_URL,
	NETWORK_NAME,
} from "../utils/constants";
import { formatETH, formatWalletAddress } from "../utils/formatters";
import {
	IconAlert,
	IconCheck,
	IconCreditCard,
	IconExternalLink,
	IconReceipt,
	IconRefresh,
} from "./Icons";

export default function StudentPayment({ walletAddress, onPaymentSuccess }) {
	const [invoices, setInvoices] = useState([]);
	const [loading, setLoading] = useState(false);
	const [payingId, setPayingId] = useState(null);
	const [error, setError] = useState("");
	const [success, setSuccess] = useState(null);
	const [filterStatus, setFilterStatus] = useState("all");

	const loadInvoices = useCallback(async () => {
		if (!walletAddress) {
			setInvoices([]);
			return;
		}

		try {
			setLoading(true);
			setError("");

			const data = await getInvoicesByStudentWallet(walletAddress);
			setInvoices(data);
		} catch (err) {
			setError(err.message || "Gagal mengambil data tagihan.");
		} finally {
			setLoading(false);
		}
	}, [walletAddress]);

	useEffect(() => {
		let cancelled = false;

		async function fetchInitial() {
			if (!walletAddress) {
				setInvoices([]);
				return;
			}
			try {
				setLoading(true);
				setError("");
				const data = await getInvoicesByStudentWallet(walletAddress);
				if (!cancelled) {
					setInvoices(data);
				}
			} catch (err) {
				if (!cancelled) {
					setError(err.message || "Gagal mengambil data tagihan.");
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
	}, [walletAddress]);

	async function handlePayment(invoiceId) {
		try {
			setPayingId(invoiceId);
			setError("");
			setSuccess(null);

			const result = await payInvoice(invoiceId);

			setSuccess({
				invoiceId: result.invoiceId,
				transactionHash: result.transactionHash,
			});

			await loadInvoices();

			if (onPaymentSuccess) {
				await onPaymentSuccess(result);
			}
		} catch (err) {
			console.error("DETAIL ERROR PEMBAYARAN:", err);

			setError(
				err.reason ||
					err.shortMessage ||
					err.info?.error?.message ||
					err.message ||
					"Pembayaran gagal.",
			);
		} finally {
			setPayingId(null);
		}
	}

	const paidCount = invoices.filter((invoice) => invoice.isPaid).length;
	const unpaidCount = invoices.length - paidCount;

	const filteredInvoices = invoices.filter((invoice) => {
		if (filterStatus === "paid") return invoice.isPaid;
		if (filterStatus === "unpaid") return !invoice.isPaid;
		return true;
	});

	if (!walletAddress) {
		return (
			<section className="card-elevated rounded-3xl p-8">
				<h2 className="text-xl font-bold text-slate-900">Pembayaran UKT</h2>
				<p className="mt-2 text-sm text-slate-500">
					Hubungkan MetaMask terlebih dahulu untuk melihat tagihan UKT.
				</p>
			</section>
		);
	}

	return (
		<section className="space-y-6">
			{/* Hero Header */}
			<div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1120] via-[#132347] to-[#1D4ED8] p-6 text-white shadow-[0_18px_40px_-15px_rgba(30,58,138,0.4)] sm:p-8">
				<div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-sky-400/20 blur-2xl" />
				<div className="relative flex flex-wrap items-center justify-between gap-4">
					<div>
						<p className="text-xs font-semibold uppercase tracking-wider text-sky-200">
							Layanan Mahasiswa
						</p>
						<h2 className="mt-1.5 text-2xl font-bold tracking-tight">
							Pembayaran UKT
						</h2>
						<p className="mt-1.5 text-sm text-slate-200/90">
							Periksa rincian tagihan dan lakukan pembayaran melalui MetaMask pada{" "}
							{NETWORK_NAME}.
						</p>
					</div>

					<div className="flex h-13 w-13 items-center justify-center rounded-2xl border border-white/15 bg-white/10 backdrop-blur-sm">
						<IconCreditCard className="h-7 w-7 text-sky-200" />
					</div>
				</div>
			</div>

			{/* Stats */}
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
				<div className="card-elevated rounded-2xl p-5">
					<p className="text-sm font-medium text-slate-500">Total Tagihan</p>
					<h3 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
						{invoices.length}
					</h3>
					<p className="mt-1 text-xs text-slate-400">Seluruh tagihan UKT</p>
				</div>

				<div className="card-elevated rounded-2xl p-5">
					<p className="text-sm font-medium text-slate-500">Belum Dibayar</p>
					<h3 className="mt-2 text-3xl font-extrabold tracking-tight text-amber-600">
						{unpaidCount}
					</h3>
					<p className="mt-1 text-xs text-slate-400">
						Tagihan menunggu pembayaran
					</p>
				</div>

				<div className="card-elevated rounded-2xl p-5">
					<p className="text-sm font-medium text-slate-500">Sudah Lunas</p>
					<h3 className="mt-2 text-3xl font-extrabold tracking-tight text-emerald-600">
						{paidCount}
					</h3>
					<p className="mt-1 text-xs text-slate-400">
						Tagihan berhasil dibayar
					</p>
				</div>
			</div>

			{/* Notifications */}
			{error && (
				<div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
					<IconAlert className="mt-0.5 h-4 w-4 shrink-0" />
					<p className="break-words">{error}</p>
				</div>
			)}

			{success && (
				<div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
					<div className="flex items-start gap-3">
						<IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
						<div>
							<p className="font-bold">
								Pembayaran tagihan #{success.invoiceId} berhasil!
							</p>
							<p className="mt-0.5 break-all font-mono text-xs text-emerald-700">
								Tx: {success.transactionHash}
							</p>
						</div>
					</div>
					<a
						href={`${NETWORK_EXPLORER_URL}/tx/${success.transactionHash}`}
						target="_blank"
						rel="noopener noreferrer"
						className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800"
					>
						<span>Lihat Bukti Transaksi</span>
						<IconExternalLink className="h-3.5 w-3.5" />
					</a>
				</div>
			)}

			{/* Invoice List */}
			<div className="card-elevated rounded-3xl p-5 sm:p-6">
				<div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
					<div>
						<h3 className="text-lg font-bold text-slate-900">Daftar Tagihan</h3>
						<p className="mt-0.5 text-sm text-slate-500">
							Tagihan yang terhubung dengan wallet{" "}
							<span className="font-mono text-xs font-semibold text-slate-700">
								{formatWalletAddress(walletAddress)}
							</span>
						</p>
					</div>

					<div className="flex flex-wrap items-center gap-3">
						<div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-semibold">
							{[
								{ id: "all", label: "Semua" },
								{ id: "unpaid", label: "Belum Dibayar" },
								{ id: "paid", label: "Lunas" },
							].map((tab) => (
								<button
									key={tab.id}
									type="button"
									onClick={() => setFilterStatus(tab.id)}
									className={`cursor-pointer rounded-lg px-3 py-1.5 transition ${
										filterStatus === tab.id
											? "bg-white text-slate-900 shadow-xs"
											: "text-slate-500 hover:text-slate-800"
									}`}
								>
									{tab.label}
								</button>
							))}
						</div>

						<button
							type="button"
							onClick={loadInvoices}
							disabled={loading}
							className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
						>
							<IconRefresh className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
							<span>{loading ? "Memuat..." : "Muat Ulang"}</span>
						</button>
					</div>
				</div>

				{loading ? (
					<div className="flex flex-col items-center justify-center py-14">
						<div className="h-9 w-9 animate-spin rounded-full border-[3px] border-slate-200 border-t-blue-600" />
						<p className="mt-4 text-sm font-medium text-slate-500">
							Memuat daftar tagihan...
						</p>
					</div>
				) : invoices.length === 0 ? (
					<div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-5 py-14 text-center">
						<div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
							<IconReceipt className="h-7 w-7" />
						</div>
						<h4 className="mt-4 font-bold text-slate-800">Belum Ada Tagihan</h4>
						<p className="mt-1.5 text-sm text-slate-500">
							Belum ada tagihan UKT yang diterbitkan untuk wallet ini.
						</p>
					</div>
				) : filteredInvoices.length === 0 ? (
					<div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-5 py-12 text-center">
						<p className="text-sm font-semibold text-slate-700">
							Tidak ada tagihan pada kategori filter ini.
						</p>
					</div>
				) : (
					<div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
						{filteredInvoices.map((invoice) => (
							<div
								key={invoice.invoiceId}
								className="group overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
							>
								{/* Card Header */}
								<div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-4">
									<div>
										<p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
											Nomor Tagihan
										</p>
										<h4 className="mt-0.5 font-mono text-base font-bold text-slate-900">
											Invoice #{invoice.invoiceId}
										</h4>
									</div>

									<span
										className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
											invoice.isPaid
												? "border-emerald-200 bg-emerald-50 text-emerald-700"
												: "border-amber-200 bg-amber-50 text-amber-700"
										}`}
									>
										<span
											className={`h-1.5 w-1.5 rounded-full ${
												invoice.isPaid ? "bg-emerald-500" : "bg-amber-500"
											}`}
										/>
										{invoice.isPaid ? "Lunas" : "Belum Dibayar"}
									</span>
								</div>

								{/* Card Body */}
								<div className="p-5">
									<p className="text-xs font-medium text-slate-500">
										Total Pembayaran
									</p>
									<h3 className="mt-1.5 break-words text-2xl font-extrabold tracking-tight text-slate-900">
										{formatETH(invoice.amountWei)}
									</h3>
									<p className="mt-0.5 font-mono text-xs text-slate-400">
										{invoice.amountWei} Wei
									</p>

									<div className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-sm">
										<div className="flex items-center justify-between gap-3">
											<span className="text-slate-500">ID Mahasiswa</span>
											<span className="font-mono font-semibold text-slate-800">
												{invoice.studentId}
											</span>
										</div>

										<div className="flex items-center justify-between gap-3">
											<span className="text-slate-500">Wallet Mahasiswa</span>
											<span className="font-mono text-xs font-semibold text-slate-800">
												{formatWalletAddress(walletAddress)}
											</span>
										</div>

										<div className="flex items-center justify-between gap-3">
											<span className="text-slate-500">Semester</span>
											<span className="rounded-lg bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
												Semester {invoice.semester}
											</span>
										</div>

										<div>
											<div className="mb-1.5 flex items-center justify-between">
												<span className="text-slate-500">Dokumen IPFS</span>
												<a
													href={`${IPFS_GATEWAY_URL}${invoice.metadataCID}`}
													target="_blank"
													rel="noopener noreferrer"
													className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
												>
													<span>Lihat Dokumen</span>
													<IconExternalLink className="h-3 w-3" />
												</a>
											</div>
											<p className="break-all rounded-xl border border-slate-100 bg-slate-50 p-3 font-mono text-xs text-slate-600">
												{invoice.metadataCID}
											</p>
										</div>
									</div>

									{!invoice.isPaid ? (
										<button
											type="button"
											onClick={() => handlePayment(invoice.invoiceId)}
											disabled={payingId !== null}
											className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
										>
											{payingId === invoice.invoiceId ? (
												<>
													<span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
													<span>Memproses Pembayaran...</span>
												</>
											) : (
												<>
													<IconCreditCard className="h-4 w-4" />
													<span>Bayar Tagihan UKT</span>
												</>
											)}
										</button>
									) : (
										<div className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
											<IconCheck className="h-4 w-4" />
											<span>Tagihan Telah Lunas</span>
										</div>
									)}
								</div>
							</div>
						))}
					</div>
				)}
			</div>
		</section>
	);
}
