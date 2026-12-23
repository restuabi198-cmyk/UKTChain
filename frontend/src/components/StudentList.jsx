import { useEffect, useState } from "react";
import { getAllStudentIds, getStudentById } from "../services/contractService";
import { NETWORK_EXPLORER_URL, NETWORK_NAME } from "../utils/constants";
import { formatWalletAddress } from "../utils/formatters";
import {
	IconAlert,
	IconCheck,
	IconCopy,
	IconExternalLink,
	IconRefresh,
	IconSearch,
	IconUsers,
} from "./Icons";

function StudentList({ refreshKey = 0 }) {
	const [students, setStudents] = useState([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [copiedWallet, setCopiedWallet] = useState("");
	const [searchQuery, setSearchQuery] = useState("");

	async function loadStudents() {
		try {
			setLoading(true);
			setError("");

			const studentIds = await getAllStudentIds();

			const studentData = await Promise.all(
				studentIds.map((id) => getStudentById(id)),
			);

			setStudents(studentData);
		} catch (err) {
			console.error("Gagal mengambil data mahasiswa:", err);

			setError(
				err.shortMessage || err.message || "Gagal mengambil data mahasiswa.",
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
				const studentIds = await getAllStudentIds();
				const studentData = await Promise.all(
					studentIds.map((id) => getStudentById(id)),
				);
				if (!cancelled) {
					setStudents(studentData);
				}
			} catch (err) {
				console.error("Gagal mengambil data mahasiswa:", err);
				if (!cancelled) {
					setError(
						err.shortMessage || err.message || "Gagal mengambil data mahasiswa.",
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
	}, [refreshKey]);

	async function copyWallet(address) {
		try {
			await navigator.clipboard.writeText(address);
			setCopiedWallet(address);

			setTimeout(() => {
				setCopiedWallet("");
			}, 2000);
		} catch {
			setError("Gagal menyalin alamat wallet.");
		}
	}

	const registeredCount = students.filter(
		(student) => student.isRegistered,
	).length;

	const query = searchQuery.trim().toLowerCase();
	const filteredStudents = students.filter(
		(student) =>
			!query ||
			student.studentId.toLowerCase().includes(query) ||
			student.walletAddress.toLowerCase().includes(query),
	);

	return (
		<section className="space-y-6">
			{/* KPI Row */}
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<div className="card-elevated rounded-2xl p-5">
					<div className="flex items-center justify-between">
						<span className="text-sm font-medium text-slate-500">
							Total Mahasiswa
						</span>
						<span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
							<IconUsers className="h-5 w-5" />
						</span>
					</div>
					<h3 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
						{students.length}
					</h3>
					<p className="mt-1 text-xs text-slate-400">
						Mahasiswa terdaftar di sistem
					</p>
				</div>

				<div className="card-elevated rounded-2xl p-5">
					<div className="flex items-center justify-between">
						<span className="text-sm font-medium text-slate-500">
							Status Aktif
						</span>
						<span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
							<IconCheck className="h-5 w-5" />
						</span>
					</div>
					<h3 className="mt-3 text-3xl font-extrabold tracking-tight text-emerald-600">
						{registeredCount}
					</h3>
					<p className="mt-1 text-xs text-slate-400">Wallet mahasiswa aktif</p>
				</div>
			</div>

			{/* Table Card */}
			<div className="card-elevated overflow-hidden rounded-3xl">
				<div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center">
					<div>
						<h2 className="text-lg font-bold text-slate-900">
							Daftar Mahasiswa Terdaftar
						</h2>
						<p className="mt-0.5 text-sm text-slate-500">
							Data bersumber langsung dari Smart Contract UKTChain.
						</p>
					</div>

					<div className="flex flex-wrap items-center gap-3">
						<div className="relative flex-1 sm:w-64 sm:flex-initial">
							<IconSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
							<input
								type="text"
								value={searchQuery}
								onChange={(e) => setSearchQuery(e.target.value)}
								placeholder="Cari ID atau wallet..."
								className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
							/>
						</div>

						<button
							type="button"
							onClick={loadStudents}
							disabled={loading}
							className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
						>
							<IconRefresh className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
							<span>{loading ? "Memuat..." : "Refresh"}</span>
						</button>
					</div>
				</div>

				{error && (
					<div className="mx-6 mt-5 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
						<IconAlert className="mt-0.5 h-4 w-4 shrink-0" />
						<span>{error}</span>
					</div>
				)}

				<div className="p-6">
					{loading ? (
						<div className="flex flex-col items-center justify-center rounded-2xl bg-slate-50/70 py-14">
							<div className="h-9 w-9 animate-spin rounded-full border-[3px] border-slate-200 border-t-blue-600" />
							<p className="mt-4 text-sm font-medium text-slate-600">
								Mengambil data mahasiswa dari blockchain...
							</p>
						</div>
					) : students.length === 0 && !error ? (
						<div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-14 text-center">
							<div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
								<IconUsers className="h-6 w-6" />
							</div>
							<h3 className="mt-4 font-bold text-slate-800">
								Belum Ada Mahasiswa
							</h3>
							<p className="mt-1.5 text-sm text-slate-500">
								Data mahasiswa akan muncul setelah admin melakukan registrasi.
							</p>
						</div>
					) : filteredStudents.length === 0 ? (
						<div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-12 text-center">
							<p className="text-sm font-semibold text-slate-700">
								Tidak ada mahasiswa yang cocok dengan pencarian &ldquo;{searchQuery}&rdquo;.
							</p>
						</div>
					) : (
						<div className="overflow-x-auto rounded-2xl border border-slate-200/80">
							<table className="w-full min-w-[680px] text-left text-sm">
								<thead className="bg-slate-50/90 text-xs font-semibold uppercase tracking-wider text-slate-500">
									<tr>
										<th className="px-5 py-3.5">No.</th>
										<th className="px-5 py-3.5">ID Mahasiswa</th>
										<th className="px-5 py-3.5">Wallet Address</th>
										<th className="px-5 py-3.5 text-center">Status</th>
									</tr>
								</thead>
								<tbody className="divide-y divide-slate-100 bg-white">
									{filteredStudents.map((student, index) => (
										<tr
											key={student.studentId}
											className="transition hover:bg-blue-50/40"
										>
											<td className="px-5 py-4 text-slate-400">{index + 1}</td>
											<td className="px-5 py-4">
												<span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-800">
													#{student.studentId}
												</span>
											</td>
											<td className="px-5 py-4">
												<div className="flex items-center gap-2.5">
													<span
														title={student.walletAddress}
														className="font-mono text-xs font-medium text-slate-700"
													>
														<span className="hidden lg:inline">
															{student.walletAddress}
														</span>
														<span className="lg:hidden">
															{formatWalletAddress(student.walletAddress)}
														</span>
													</span>

													<button
														type="button"
														onClick={() => copyWallet(student.walletAddress)}
														className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:border-blue-300 hover:text-blue-700"
													>
														{copiedWallet === student.walletAddress ? (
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

													<a
														href={`${NETWORK_EXPLORER_URL}/address/${student.walletAddress}`}
														target="_blank"
														rel="noopener noreferrer"
														title="Lihat di Etherscan"
														className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-400 transition hover:border-blue-300 hover:text-blue-600"
													>
														<IconExternalLink className="h-3.5 w-3.5" />
													</a>
												</div>
											</td>
											<td className="px-5 py-4 text-center">
												<span
													className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
														student.isRegistered
															? "border-emerald-200 bg-emerald-50 text-emerald-700"
															: "border-slate-200 bg-slate-100 text-slate-600"
													}`}
												>
													<span
														className={`h-1.5 w-1.5 rounded-full ${
															student.isRegistered
																? "bg-emerald-500"
																: "bg-slate-400"
														}`}
													/>
													{student.isRegistered ? "Terdaftar" : "Tidak Aktif"}
												</span>
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					)}
				</div>

				<div className="border-t border-slate-100 bg-slate-50/70 px-6 py-3.5">
					<p className="text-xs text-slate-400">
						Data mahasiswa tersimpan pada Smart Contract UKTChain di jaringan{" "}
						{NETWORK_NAME}.
					</p>
				</div>
			</div>
		</section>
	);
}

export default StudentList;
