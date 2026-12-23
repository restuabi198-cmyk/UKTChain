import { useEffect, useState } from "react";
import { getAvailableFunds } from "../../services/contractService";
import { CONTRACT_ADDRESS } from "../../config/contractConfig";
import { NETWORK_EXPLORER_URL, NETWORK_NAME } from "../../utils/constants";
import { formatNumber, formatWalletAddress } from "../../utils/formatters";
import {
	IconExternalLink,
	IconFilePlus,
	IconReceipt,
	IconShield,
	IconUserPlus,
	IconUsers,
	IconWallet,
	IconWithdraw,
} from "../../components/Icons";

export default function AdminDashboard({
	account,
	studentCount = "0",
	invoiceCount = "0",
	refreshKey = 0,
	onNavigate,
}) {
	const [contractBalance, setContractBalance] = useState(null);
	const [loadingBalance, setLoadingBalance] = useState(true);

	useEffect(() => {
		let cancelled = false;

		async function fetchBalance() {
			try {
				setLoadingBalance(true);
				const data = await getAvailableFunds();
				if (!cancelled) {
					setContractBalance(Number(data.amountEth).toFixed(4));
				}
			} catch {
				if (!cancelled) {
					setContractBalance("0.0000");
				}
			} finally {
				if (!cancelled) {
					setLoadingBalance(false);
				}
			}
		}

		fetchBalance();
		return () => {
			cancelled = true;
		};
	}, [refreshKey]);

	const quickLinks = [
		{
			id: "students",
			eyebrow: "Manajemen Mahasiswa",
			title: "Data Mahasiswa",
			description: "Lihat daftar NIM/ID mahasiswa beserta alamat wallet aktif.",
			Icon: IconUsers,
			accent: "bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white",
		},
		{
			id: "register",
			eyebrow: "Onboarding Wallet",
			title: "Registrasi Mahasiswa",
			description: "Daftarkan ID mahasiswa dan hubungkan ke wallet Ethereum.",
			Icon: IconUserPlus,
			accent: "bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white",
		},
		{
			id: "invoices",
			eyebrow: "Monitoring Keuangan",
			title: "Daftar Tagihan UKT",
			description: "Pantau seluruh invoice semester dan status pelunasannya.",
			Icon: IconReceipt,
			accent: "bg-sky-50 text-sky-600 group-hover:bg-sky-600 group-hover:text-white",
		},
		{
			id: "withdraw",
			eyebrow: "Kas Smart Contract",
			title: "Penarikan Dana",
			description: "Periksa saldo terkumpul dan tarik dana ke wallet admin.",
			Icon: IconWithdraw,
			accent: "bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white",
		},
	];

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
							<span>Administrator Control Center</span>
						</div>

						<h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
							Selamat Datang, Administrator
						</h2>
						<p className="mt-2 text-sm leading-relaxed text-slate-200/90">
							Kelola registrasi mahasiswa, penerbitan tagihan UKT, verifikasi
							IPFS, serta penarikan dana secara transparan di jaringan{" "}
							{NETWORK_NAME}.
						</p>

						<div className="mt-6 flex flex-wrap gap-3">
							<button
								type="button"
								onClick={() => onNavigate?.("create-invoice")}
								className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 shadow-sm transition hover:-translate-y-0.5 hover:bg-sky-50"
							>
								<IconFilePlus className="h-4 w-4 text-blue-600" />
								<span>Buat Tagihan UKT</span>
							</button>
							<button
								type="button"
								onClick={() => onNavigate?.("register")}
								className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
							>
								<IconUserPlus className="h-4 w-4" />
								<span>Registrasi Mahasiswa</span>
							</button>
						</div>
					</div>

					<div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md lg:min-w-[260px]">
						<p className="text-[11px] font-semibold uppercase tracking-wider text-sky-200/80">
							Smart Contract Aktif
						</p>
						<p className="mt-1.5 font-mono text-xs text-white">
							{formatWalletAddress(CONTRACT_ADDRESS)}
						</p>
						<div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
							<span className="text-slate-300">Admin: {formatWalletAddress(account)}</span>
							<a
								href={`${NETWORK_EXPLORER_URL}/address/${CONTRACT_ADDRESS}`}
								target="_blank"
								rel="noopener noreferrer"
								className="inline-flex items-center gap-1 font-semibold text-sky-300 hover:text-white"
							>
								<span>Etherscan</span>
								<IconExternalLink className="h-3.5 w-3.5" />
							</a>
						</div>
					</div>
				</div>
			</section>

			{/* KPI Summary Cards */}
			<section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
				<div className="card-elevated rounded-2xl p-5 transition hover:-translate-y-0.5">
					<div className="flex items-center justify-between">
						<span className="text-sm font-medium text-slate-500">
							Mahasiswa Terdaftar
						</span>
						<span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
							<IconUsers className="h-5 w-5" />
						</span>
					</div>
					<p className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
						{formatNumber(studentCount)}
					</p>
					<p className="mt-1 text-xs text-slate-400">
						Tercatat pada Smart Contract
					</p>
				</div>

				<div className="card-elevated rounded-2xl p-5 transition hover:-translate-y-0.5">
					<div className="flex items-center justify-between">
						<span className="text-sm font-medium text-slate-500">
							Total Tagihan Dibuat
						</span>
						<span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
							<IconReceipt className="h-5 w-5" />
						</span>
					</div>
					<p className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
						{formatNumber(invoiceCount)}
					</p>
					<p className="mt-1 text-xs text-slate-400">
						Seluruh invoice semester mahasiswa
					</p>
				</div>

				<div className="card-elevated rounded-2xl p-5 transition hover:-translate-y-0.5">
					<div className="flex items-center justify-between">
						<span className="text-sm font-medium text-slate-500">
							Saldo Smart Contract
						</span>
						<span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
							<IconWallet className="h-5 w-5" />
						</span>
					</div>
					<p className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
						{loadingBalance ? "..." : `${contractBalance} ETH`}
					</p>
					<p className="mt-1 text-xs text-slate-400">
						Dana siap ditarik oleh admin
					</p>
				</div>
			</section>

			{/* Quick Access Grid */}
			<section className="space-y-3">
				<div className="flex items-center justify-between">
					<h3 className="text-base font-bold text-slate-900">Akses Cepat</h3>
					<span className="text-xs text-slate-400">
						Pilih modul untuk mengelola sistem
					</span>
				</div>

				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					{quickLinks.map((item) => {
						const Icon = item.Icon;
						return (
							<button
								key={item.id}
								type="button"
								onClick={() => onNavigate?.(item.id)}
								className="card-elevated group flex cursor-pointer items-start gap-4 rounded-2xl p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300/80 hover:shadow-md"
							>
								<div
									className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-colors duration-200 ${item.accent}`}
								>
									<Icon className="h-6 w-6" />
								</div>
								<div className="min-w-0 flex-1">
									<p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
										{item.eyebrow}
									</p>
									<h4 className="mt-1 text-base font-bold text-slate-900 transition-colors group-hover:text-blue-700">
										{item.title}
									</h4>
									<p className="mt-1 text-sm leading-relaxed text-slate-500">
										{item.description}
									</p>
								</div>
							</button>
						);
					})}
				</div>
			</section>
		</div>
	);
}
