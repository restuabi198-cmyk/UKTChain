import { useEffect, useState } from "react";
import useWallet from "./hooks/useWallet";
import useDashboard from "./hooks/useDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import Student from "./pages/admin/Student";
import Invoices from "./pages/admin/Invoices";
import RegisterStudent from "./pages/admin/RegisterStudent";
import Withdraw from "./pages/admin/Withdraw";
import StudentDashboard from "./pages/mahasiswa/StudentDashboard";
import Payment from "./pages/mahasiswa/Payment";
import CreateInvoice from "./components/CreateInvoice";
import { formatWalletAddress } from "./utils/formatters";
import { NETWORK_EXPLORER_URL, NETWORK_NAME } from "./utils/constants";
import {
	IconAlert,
	IconChain,
	IconCheck,
	IconClose,
	IconCopy,
	IconCreditCard,
	IconDashboard,
	IconExternalLink,
	IconFilePlus,
	IconLogout,
	IconMenu,
	IconReceipt,
	IconShield,
	IconUserPlus,
	IconUsers,
	IconWallet,
	IconWithdraw,
} from "./components/Icons";

const adminMenus = [
	{ id: "dashboard", label: "Dashboard", Icon: IconDashboard },
	{ id: "students", label: "Data Mahasiswa", Icon: IconUsers },
	{ id: "register", label: "Registrasi Mahasiswa", Icon: IconUserPlus },
	{ id: "create-invoice", label: "Buat Tagihan", Icon: IconFilePlus },
	{ id: "invoices", label: "Daftar Tagihan", Icon: IconReceipt },
	{ id: "withdraw", label: "Penarikan Dana", Icon: IconWithdraw },
];

const studentMenus = [
	{ id: "dashboard", label: "Dashboard", Icon: IconDashboard },
	{ id: "payment", label: "Pembayaran UKT", Icon: IconCreditCard },
];

export default function App() {
	const wallet = useWallet();
	const dashboard = useDashboard();
	const [activeSection, setActiveSection] = useState("dashboard");
	const [refreshKey, setRefreshKey] = useState(0);
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
	const [copiedAccount, setCopiedAccount] = useState(false);
	const [switchingNetwork, setSwitchingNetwork] = useState(false);
	const [switchError, setSwitchError] = useState("");
	const refreshDashboard = dashboard.refreshDashboard;

	useEffect(() => {
		if (!wallet.account) {
			refreshDashboard("");
			return;
		}
		if (wallet.isCorrectNetwork) {
			refreshDashboard(wallet.account);
		}
	}, [wallet.account, wallet.isCorrectNetwork, refreshDashboard]);

	async function refreshData() {
		setRefreshKey((value) => value + 1);
		if (wallet.account && wallet.isCorrectNetwork) {
			await refreshDashboard(wallet.account);
		}
	}

	async function handleCopyAccount() {
		if (!wallet.account) return;
		try {
			await navigator.clipboard.writeText(wallet.account);
			setCopiedAccount(true);
			setTimeout(() => setCopiedAccount(false), 2000);
		} catch {
			// Ignore clipboard failure
		}
	}

	async function handleSwitchToSepolia() {
		if (!window.ethereum) return;
		setSwitchingNetwork(true);
		setSwitchError("");

		try {
			await window.ethereum.request({
				method: "wallet_switchEthereumChain",
				params: [{ chainId: "0xaa36a7" }],
			});
		} catch (err) {
			if (err.code === 4902) {
				try {
					await window.ethereum.request({
						method: "wallet_addEthereumChain",
						params: [
							{
								chainId: "0xaa36a7",
								chainName: "Ethereum Sepolia",
								nativeCurrency: {
									name: "SepoliaETH",
									symbol: "ETH",
									decimals: 18,
								},
								rpcUrls: ["https://rpc.sepolia.org"],
								blockExplorerUrls: [NETWORK_EXPLORER_URL],
							},
						],
					});
				} catch (addErr) {
					setSwitchError(
						addErr.message || "Gagal menambahkan jaringan Sepolia di MetaMask.",
					);
				}
			} else {
				setSwitchError(
					err.message || "Gagal memindahkan jaringan ke Ethereum Sepolia.",
				);
			}
		} finally {
			setSwitchingNetwork(false);
		}
	}

	const role = dashboard.role;
	const menus =
		role === "admin" ? adminMenus : role === "student" ? studentMenus : [];
	const effectiveSection = menus.some((item) => item.id === activeSection)
		? activeSection
		: "dashboard";
	const currentTitle =
		menus.find((item) => item.id === effectiveSection)?.label || "UKTChain";
	const appError = wallet.error || dashboard.error;

	if (!wallet.account) {
		return (
			<main className="bg-mesh-auth flex min-h-screen items-center justify-center px-4 py-12 sm:px-6">
				<div className="animate-fade-in w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_20px_60px_-15px_rgba(15,23,42,0.12)] md:grid md:grid-cols-12">
					{/* Left Brand Panel */}
					<div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0B1120] via-[#101D3A] to-[#1E3A8A] p-8 text-white md:col-span-5 md:p-10">
						<div className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full bg-sky-400/15 blur-2xl" />
						<div className="pointer-events-none absolute -bottom-16 -left-16 h-52 w-52 rounded-full bg-indigo-500/20 blur-2xl" />

						<div className="relative">
							<div className="inline-flex items-center gap-3">
								<div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 text-lg font-extrabold text-white shadow-lg shadow-blue-900/40">
									U
								</div>
								<div>
									<span className="text-lg font-bold tracking-tight">
										UKTChain
									</span>
									<p className="text-[11px] font-medium uppercase tracking-wider text-sky-200/80">
										Academic Web3 Portal
									</p>
								</div>
							</div>

							<h1 className="mt-8 text-2xl font-bold leading-snug tracking-tight sm:text-3xl">
								Pembayaran UKT Transparan di Blockchain
							</h1>
							<p className="mt-3 text-sm leading-relaxed text-slate-300">
								Kelola tagihan dan transaksi Uang Kuliah Tunggal secara aman,
								terverifikasi, dan tercatat permanen di Ethereum.
							</p>
						</div>

						<div className="relative mt-8 space-y-3 border-t border-white/10 pt-6 text-xs text-slate-200">
							<div className="flex items-center gap-2.5">
								<span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/10 text-sky-300">
									<IconShield className="h-3.5 w-3.5" />
								</span>
								<span>Terintegrasi Smart Contract Ethereum Sepolia</span>
							</div>
							<div className="flex items-center gap-2.5">
								<span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/10 text-sky-300">
									<IconChain className="h-3.5 w-3.5" />
								</span>
								<span>Bukti & dokumen tagihan tersimpan di IPFS</span>
							</div>
						</div>
					</div>

					{/* Right Connect Panel */}
					<section className="flex flex-col justify-center p-8 sm:p-10 md:col-span-7">
						<div className="inline-flex w-fit items-center gap-2 rounded-full border border-blue-100 bg-blue-50/80 px-3 py-1 text-xs font-semibold text-blue-700">
							<span className="h-2 w-2 animate-pulse rounded-full bg-blue-600" />
							{NETWORK_NAME}
						</div>

						<h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
							Masuk dengan MetaMask
						</h2>
						<p className="mt-2 text-sm leading-relaxed text-slate-500">
							Hubungkan dompet MetaMask Anda untuk mengakses portal Administrator
							maupun portal Mahasiswa secara otomatis berdasarkan smart contract.
						</p>

						{appError && (
							<div
								role="alert"
								className="mt-5 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
							>
								<IconAlert className="mt-0.5 h-4 w-4 shrink-0" />
								<span>{appError}</span>
							</div>
						)}

						<button
							type="button"
							onClick={wallet.connectWallet}
							disabled={wallet.loading}
							className="mt-7 flex w-full cursor-pointer items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-blue-900/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-900/25 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
						>
							<IconWallet className="h-5 w-5" />
							<span>
								{wallet.loading
									? "Menghubungkan ke MetaMask..."
									: "Hubungkan Wallet MetaMask"}
							</span>
						</button>

						<div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 text-xs leading-relaxed text-slate-500">
							Pastikan ekstensi MetaMask aktif pada browser dan jaringan berada
							di <strong className="font-semibold text-slate-700">{NETWORK_NAME}</strong>{" "}
							(Chain ID <span className="font-mono">11155111</span>).
						</div>
					</section>
				</div>
			</main>
		);
	}

	if (!wallet.isCorrectNetwork) {
		return (
			<main className="bg-mesh-auth flex min-h-screen items-center justify-center px-5 py-10">
				<section className="animate-fade-in card-elevated w-full max-w-lg rounded-3xl p-8 text-center">
					<div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-amber-200">
						<IconAlert className="h-7 w-7" />
					</div>
					<h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">
						Jaringan Tidak Sesuai
					</h1>
					<p className="mt-2.5 text-sm leading-relaxed text-slate-600">
						Aplikasi UKTChain berjalan di jaringan{" "}
						<strong className="font-semibold text-slate-800">{NETWORK_NAME}</strong>{" "}
						(Chain ID <span className="font-mono">11155111</span>). Silakan
						alihkan jaringan MetaMask Anda.
					</p>

					<div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500">
						Wallet terhubung:{" "}
						<span className="font-mono font-medium text-slate-700">
							{formatWalletAddress(wallet.account)}
						</span>
					</div>

					{switchError && (
						<p
							role="alert"
							className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700"
						>
							{switchError}
						</p>
					)}

					<div className="mt-6 flex flex-col gap-3 sm:flex-row">
						<button
							type="button"
							onClick={handleSwitchToSepolia}
							disabled={switchingNetwork}
							className="flex-1 cursor-pointer rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
						>
							{switchingNetwork
								? "Mengalihkan Jaringan..."
								: `Pindah ke ${NETWORK_NAME}`}
						</button>
						<button
							type="button"
							onClick={wallet.disconnectWallet}
							className="cursor-pointer rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
						>
							Putuskan
						</button>
					</div>
				</section>
			</main>
		);
	}

	if (dashboard.loading && role === "disconnected") {
		return (
			<main className="bg-mesh-auth flex min-h-screen items-center justify-center px-5">
				<div className="animate-fade-in card-elevated flex flex-col items-center rounded-3xl px-10 py-9 text-center">
					<div className="h-10 w-10 animate-spin rounded-full border-[3px] border-slate-200 border-t-blue-600" />
					<p className="mt-4 text-sm font-semibold text-slate-800">
						Memverifikasi Akun Blockchain
					</p>
					<p className="mt-1 text-xs text-slate-500">
						Membaca peran wallet dari Smart Contract...
					</p>
				</div>
			</main>
		);
	}

	if (role === "unregistered") {
		return (
			<main className="bg-mesh-auth flex min-h-screen items-center justify-center px-5 py-10">
				<section className="animate-fade-in card-elevated w-full max-w-xl rounded-3xl p-8 text-center">
					<div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
						<IconUsers className="h-7 w-7" />
					</div>
					<h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">
						Wallet Belum Terdaftar
					</h1>
					<p className="mt-2.5 text-sm leading-relaxed text-slate-600">
						Alamat wallet Anda belum terhubung dengan data mahasiswa di
						UKTChain. Kirimkan alamat di bawah ini kepada administrator kampus
						untuk proses registrasi.
					</p>

					<div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left">
						<span className="truncate font-mono text-xs text-slate-700">
							{wallet.account}
						</span>
						<button
							type="button"
							onClick={handleCopyAccount}
							className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
						>
							{copiedAccount ? (
								<>
									<IconCheck className="h-3.5 w-3.5 text-emerald-600" />
									<span className="text-emerald-700">Tersalin</span>
								</>
							) : (
								<>
									<IconCopy className="h-3.5 w-3.5" />
									<span>Salin</span>
								</>
							)}
						</button>
					</div>

					<div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
						<button
							type="button"
							onClick={() => refreshDashboard(wallet.account)}
							className="cursor-pointer rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
						>
							Periksa Ulang Status
						</button>
						<button
							type="button"
							onClick={wallet.disconnectWallet}
							className="cursor-pointer rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
						>
							Putuskan Koneksi
						</button>
					</div>
				</section>
			</main>
		);
	}

	if (role === "error") {
		return (
			<main className="bg-mesh-auth flex min-h-screen items-center justify-center px-5 py-10">
				<section className="animate-fade-in card-elevated w-full max-w-xl rounded-3xl p-8 text-center">
					<div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
						<IconAlert className="h-7 w-7" />
					</div>
					<h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">
						Gagal Memuat Data Blockchain
					</h1>
					<p
						role="alert"
						className="mt-3 rounded-xl border border-rose-100 bg-rose-50/70 p-3.5 text-sm text-rose-700"
					>
						{appError || "Tidak dapat membaca Smart Contract."}
					</p>
					<div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
						<button
							type="button"
							onClick={() => refreshDashboard(wallet.account)}
							className="cursor-pointer rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
						>
							Coba Lagi
						</button>
						<button
							type="button"
							onClick={wallet.disconnectWallet}
							className="cursor-pointer rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
						>
							Putuskan Koneksi
						</button>
					</div>
				</section>
			</main>
		);
	}

	return (
		<div className="min-h-screen bg-[#F4F7FB] text-slate-900 md:flex">
			{/* Desktop Sidebar */}
			<aside className="hidden bg-gradient-to-b from-[#0B1120] via-[#0F172A] to-[#132042] text-white md:fixed md:inset-y-0 md:left-0 md:flex md:w-64 md:flex-col">
				<SidebarContent
					role={role}
					account={wallet.account}
					menus={menus}
					activeSection={effectiveSection}
					onSelectSection={(id) => {
						setActiveSection(id);
						setMobileMenuOpen(false);
					}}
					onDisconnect={wallet.disconnectWallet}
				/>
			</aside>

			{/* Mobile Drawer Overlay */}
			{mobileMenuOpen && (
				<div className="fixed inset-0 z-50 flex md:hidden">
					<div
						className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
						onClick={() => setMobileMenuOpen(false)}
					/>
					<aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-gradient-to-b from-[#0B1120] via-[#0F172A] to-[#132042] text-white shadow-2xl">
						<SidebarContent
							isMobile
							role={role}
							account={wallet.account}
							menus={menus}
							activeSection={effectiveSection}
							onSelectSection={(id) => {
								setActiveSection(id);
								setMobileMenuOpen(false);
							}}
							onCloseMobile={() => setMobileMenuOpen(false)}
							onDisconnect={wallet.disconnectWallet}
						/>
					</aside>
				</div>
			)}

			{/* Main Content Area */}
			<div className="flex min-h-screen min-w-0 flex-1 flex-col md:ml-64">
				<header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
					<div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
						<div className="flex items-center gap-3">
							<button
								type="button"
								onClick={() => setMobileMenuOpen(true)}
								className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 md:hidden"
								aria-label="Buka menu navigasi"
							>
								<IconMenu className="h-5 w-5" />
							</button>
							<div>
								<div className="flex items-center gap-2">
									<span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
										UKTChain Portal
									</span>
									<span className="hidden text-slate-300 sm:inline">•</span>
									<span className="hidden text-xs font-medium text-slate-400 sm:inline">
										{role === "admin" ? "Mode Administrator" : "Mode Mahasiswa"}
									</span>
								</div>
								<h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
									{currentTitle}
								</h1>
							</div>
						</div>

						<div className="flex items-center gap-2.5">
							<span className="hidden items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 lg:inline-flex">
								<span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
								{NETWORK_NAME}
							</span>

							<button
								type="button"
								onClick={handleCopyAccount}
								title="Salin alamat wallet"
								className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2 text-xs font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50/60"
							>
								<span className="h-2 w-2 rounded-full bg-blue-600" />
								<span className="font-mono font-semibold">
									{formatWalletAddress(wallet.account)}
								</span>
								{copiedAccount ? (
									<IconCheck className="h-3.5 w-3.5 text-emerald-600" />
								) : (
									<IconCopy className="h-3.5 w-3.5 text-slate-400" />
								)}
							</button>

							<a
								href={`${NETWORK_EXPLORER_URL}/address/${wallet.account}`}
								target="_blank"
								rel="noopener noreferrer"
								title="Lihat wallet di Sepolia Etherscan"
								className="hidden h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-blue-300 hover:text-blue-600 sm:inline-flex"
							>
								<IconExternalLink className="h-4 w-4" />
							</a>
						</div>
					</div>
				</header>

				<main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
					{appError && (
						<div
							role="alert"
							className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-800"
						>
							<IconAlert className="mt-0.5 h-4 w-4 shrink-0" />
							<span>{appError}</span>
						</div>
					)}

					<div key={effectiveSection} className="animate-fade-in">
						{role === "admin" && effectiveSection === "dashboard" && (
							<AdminDashboard
								account={wallet.account}
								studentCount={dashboard.studentCount}
								invoiceCount={dashboard.invoiceCount}
								refreshKey={refreshKey}
								onNavigate={setActiveSection}
							/>
						)}
						{role === "admin" && effectiveSection === "students" && (
							<Student refreshKey={refreshKey} />
						)}
						{role === "admin" && effectiveSection === "register" && (
							<RegisterStudent onRegistered={refreshData} />
						)}
						{role === "admin" && effectiveSection === "create-invoice" && (
							<CreateInvoice onInvoiceCreated={refreshData} />
						)}
						{role === "admin" && effectiveSection === "invoices" && (
							<Invoices refreshKey={refreshKey} />
						)}
						{role === "admin" && effectiveSection === "withdraw" && (
							<Withdraw onWithdrawSuccess={refreshData} />
						)}
						{role === "student" && effectiveSection === "dashboard" && (
							<StudentDashboard
								account={wallet.account}
								onOpenPayment={() => setActiveSection("payment")}
							/>
						)}
						{role === "student" && effectiveSection === "payment" && (
							<Payment
								account={wallet.account}
								onPaymentSuccess={refreshData}
							/>
						)}
					</div>
				</main>

				<footer className="border-t border-slate-200/80 bg-white/70 px-5 py-4 text-center text-xs text-slate-400">
					UKTChain © 2026 · Sistem Pembayaran UKT Terdesentralisasi ·{" "}
					{NETWORK_NAME}
				</footer>
			</div>
		</div>
	);
}

function SidebarContent({
	isMobile = false,
	role,
	account,
	menus,
	activeSection,
	onSelectSection,
	onCloseMobile,
	onDisconnect,
}) {
	return (
		<div className="flex h-full flex-col">
			{/* Brand Header */}
			<div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
				<div className="flex items-center gap-3">
					<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 text-lg font-extrabold text-white shadow-md shadow-blue-950/40">
						U
					</div>
					<div>
						<h1 className="text-lg font-bold tracking-tight text-white">
							UKTChain
						</h1>
						<p className="text-[11px] font-medium text-sky-200/75">
							Web3 Tuition System
						</p>
					</div>
				</div>
				{isMobile && (
					<button
						type="button"
						onClick={onCloseMobile}
						className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
						aria-label="Tutup menu"
					>
						<IconClose className="h-5 w-5" />
					</button>
				)}
			</div>

			{/* Account Status Card */}
			<div className="mx-4 mt-5 rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm">
				<div className="flex items-center justify-between gap-2">
					<span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
						Status Akun
					</span>
					<span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
						<span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
						Aktif
					</span>
				</div>
				<p className="mt-2 text-sm font-bold text-white">
					{role === "admin" ? "Administrator" : "Mahasiswa"}
				</p>
				<p className="mt-1.5 font-mono text-xs text-sky-200/90">
					{formatWalletAddress(account)}
				</p>
				<p className="mt-2 text-[11px] text-slate-400">{NETWORK_NAME}</p>
			</div>

			{/* Navigation */}
			<nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
				<p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400/80">
					Menu Navigasi
				</p>
				{menus.map((item) => {
					const Icon = item.Icon;
					const isActive = activeSection === item.id;
					return (
						<button
							key={item.id}
							type="button"
							onClick={() => onSelectSection(item.id)}
							className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-all duration-150 ${
								isActive
									? "bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-md shadow-blue-950/30"
									: "text-slate-300 hover:bg-white/[0.08] hover:text-white"
							}`}
						>
							<Icon
								className={`h-[18px] w-[18px] shrink-0 ${
									isActive ? "text-white" : "text-slate-400"
								}`}
							/>
							<span>{item.label}</span>
						</button>
					);
				})}
			</nav>

			{/* Disconnect Button */}
			<div className="border-t border-white/10 p-4">
				<button
					type="button"
					onClick={onDisconnect}
					className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-rose-400/40 hover:bg-rose-500/15 hover:text-rose-200"
				>
					<IconLogout className="h-4 w-4" />
					<span>Putuskan Koneksi</span>
				</button>
			</div>
		</div>
	);
}
