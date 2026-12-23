import { useEffect, useState } from "react";
import { getInvoicesByStudentWallet } from "../../services/contractService";
import { NETWORK_EXPLORER_URL, NETWORK_NAME } from "../../utils/constants";
import { formatETH, formatWalletAddress } from "../../utils/formatters";
import {
	IconCheck,
	IconCopy,
	IconCreditCard,
	IconExternalLink,
	IconReceipt,
	IconShield,
	IconWallet,
} from "../../components/Icons";

export default function StudentDashboard({ account, onOpenPayment }) {
	const [invoices, setInvoices] = useState([]);
	const [loading, setLoading] = useState(true);
	const [copied, setCopied] = useState(false);

	useEffect(() => {
		let cancelled = false;

		async function loadSummary() {
			if (!account) {
				setInvoices([]);
				setLoading(false);
				return;
			}
			try {
				setLoading(true);
				const data = await getInvoicesByStudentWallet(account);
				if (!cancelled) {
					setInvoices(data);
				}
			} catch {
				if (!cancelled) {
					setInvoices([]);
				}
			} finally {
				if (!cancelled) {
					setLoading(false);
				}
			}
		}

		loadSummary();
		return () => {
			cancelled = true;
		};
	}, [account]);

	async function handleCopy() {
		if (!account) return;
		try {
			await navigator.clipboard.writeText(account);
			setCopied(true);
			setTimeout(() => setCopied(false), 2000);
		} catch {
			// Ignore clipboard error
		}
	}

	const paidCount = invoices.filter((inv) => inv.isPaid).length;
	const unpaidInvoices = invoices.filter((inv) => !inv.isPaid);
	const totalUnpaidWei = unpaidInvoices.reduce(
		(acc, inv) => acc + BigInt(inv.amountWei),
		0n,
	);

	return (
		<div className="space-y-6">
			{/* Hero Banner */}
			<section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1120] via-[#132347] to-[#1D4ED8] p-7 text-white shadow-[0_18px_40px_-15px_rgba(30,58,138,0.45)] sm:p-9">
				<div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-sky-400/20 blur-3xl" />
				<div className="pointer-events-none absolute -bottom-16 left-1/3 h-44 w-44 rounded-full bg-indigo-400/20 blur-3xl" />

				<div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
					<div className="max-w-2xl">
						<div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-sky-200">
							<IconShield className="h-3.5 w-3.5" />
							<span>Portal Mahasiswa UKTChain</span>
						</div>

						<h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
							Selamat Datang di Portal Pembayaran UKT
						</h2>
						<p className="mt-2 text-sm leading-relaxed text-slate-200/90">
							Pantau tagihan semester Anda, verifikasi dokumen IPFS, dan lakukan
							pembayaran UKT langsung melalui jaringan {NETWORK_NAME}.
						</p>

						<div className="mt-6">
							<button
								type="button"
								onClick={onOpenPayment}
								className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 shadow-sm transition hover:-translate-y-0.5 hover:bg-sky-50"
							>
								<IconCreditCard className="h-4 w-4 text-blue-600" />
								<span>
									{unpaidInvoices.length > 0
										? `Bayar Tagihan (${unpaidInvoices.length} Menunggu)`
										: "Lihat Tagihan UKT"}
								</span>
							</button>
						</div>
					</div>
				</div>
			</section>

			{/* Summary Stats */}
			<section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
				<div className="card-elevated rounded-2xl p-5">
					<div className="flex items-center justify-between">
						<span className="text-sm font-medium text-slate-500">
							Total Tagihan
						</span>
						<span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
							<IconReceipt className="h-5 w-5" />
						</span>
					</div>
					<p className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
						{loading ? "..." : invoices.length}
					</p>
					<p className="mt-1 text-xs text-slate-400">
						Seluruh tagihan pada akun Anda
					</p>
				</div>

				<div className="card-elevated rounded-2xl p-5">
					<div className="flex items-center justify-between">
						<span className="text-sm font-medium text-slate-500">
							Menunggu Pembayaran
						</span>
						<span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
							<IconCreditCard className="h-5 w-5" />
						</span>
					</div>
					<p className="mt-3 text-3xl font-extrabold tracking-tight text-amber-600">
						{loading ? "..." : unpaidInvoices.length}
					</p>
					<p className="mt-1 text-xs text-slate-400">
						{loading
							? "Menghitung nominal..."
							: totalUnpaidWei > 0n
								? `Total ${formatETH(totalUnpaidWei.toString())}`
								: "Tidak ada tunggakan"}
					</p>
				</div>

				<div className="card-elevated rounded-2xl p-5">
					<div className="flex items-center justify-between">
						<span className="text-sm font-medium text-slate-500">
							Sudah Lunas
						</span>
						<span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
							<IconCheck className="h-5 w-5" />
						</span>
					</div>
					<p className="mt-3 text-3xl font-extrabold tracking-tight text-emerald-600">
						{loading ? "..." : paidCount}
					</p>
					<p className="mt-1 text-xs text-slate-400">
						Terverifikasi di blockchain
					</p>
				</div>
			</section>

			{/* Wallet & Identity Card */}
			<section className="card-elevated rounded-2xl p-6 sm:p-7">
				<div className="flex flex-wrap items-start justify-between gap-4">
					<div className="flex items-center gap-3.5">
						<div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
							<IconWallet className="h-6 w-6" />
						</div>
						<div>
							<h3 className="text-base font-bold text-slate-900">
								Informasi Akun Mahasiswa
							</h3>
							<p className="text-xs text-slate-500">
								Identitas wallet terhubung pada Smart Contract UKTChain
							</p>
						</div>
					</div>

					<span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
						<span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
						Mahasiswa Terdaftar
					</span>
				</div>

				<div className="mt-6 grid grid-cols-1 gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 sm:grid-cols-2">
					<div>
						<p className="text-xs font-medium text-slate-400">Alamat Wallet</p>
						<div className="mt-1.5 flex items-center gap-2">
							<span className="truncate font-mono text-sm font-medium text-slate-800">
								{account ? formatWalletAddress(account) : "-"}
							</span>
							{account && (
								<button
									type="button"
									onClick={handleCopy}
									className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
								>
									{copied ? (
										<>
											<IconCheck className="h-3 w-3 text-emerald-600" />
											<span className="text-emerald-700">Tersalin</span>
										</>
									) : (
										<>
											<IconCopy className="h-3 w-3" />
											<span>Salin</span>
										</>
									)}
								</button>
							)}
						</div>
					</div>

					<div>
						<p className="text-xs font-medium text-slate-400">
							Jaringan & Riwayat
						</p>
						<div className="mt-1.5 flex flex-wrap items-center gap-3">
							<span className="text-sm font-semibold text-slate-800">
								{NETWORK_NAME}
							</span>
							{account && (
								<a
									href={`${NETWORK_EXPLORER_URL}/address/${account}`}
									target="_blank"
									rel="noopener noreferrer"
									className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
								>
									<span>Lihat di Etherscan</span>
									<IconExternalLink className="h-3.5 w-3.5" />
								</a>
							)}
						</div>
					</div>
				</div>
			</section>
		</div>
	);
}
