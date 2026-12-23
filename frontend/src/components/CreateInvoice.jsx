import { useRef, useState } from "react";
import {
	createInvoice,
	uploadFileToIPFS,
} from "../services/contractService";
import {
	validateStudentId,
	validateAmount,
	validateSemester,
} from "../utils/validators";
import {
	MAX_FILE_SIZE,
	ALLOWED_FILE_TYPES,
	IPFS_GATEWAY_URL,
	NETWORK_EXPLORER_URL,
	NETWORK_NAME,
} from "../utils/constants";
import { formatETH } from "../utils/formatters";
import {
	IconAlert,
	IconCheck,
	IconExternalLink,
	IconFilePlus,
	IconShield,
	IconUpload,
} from "./Icons";

const QUICK_WEI_PRESETS = [
	{ label: "0.001 ETH", wei: "1000000000000000" },
	{ label: "0.01 ETH", wei: "10000000000000000" },
	{ label: "0.05 ETH", wei: "50000000000000000" },
	{ label: "0.1 ETH", wei: "100000000000000000" },
];

export default function CreateInvoice({ onInvoiceCreated }) {
	const [studentId, setStudentId] = useState("");
	const [amount, setAmount] = useState("");
	const [semester, setSemester] = useState("");
	const [metadataCID, setMetadataCID] = useState("");

	const [selectedFile, setSelectedFile] = useState(null);
	const [uploading, setUploading] = useState(false);
	const [loading, setLoading] = useState(false);

	const [message, setMessage] = useState("");
	const [error, setError] = useState("");
	const [result, setResult] = useState(null);

	const fileInputRef = useRef(null);

	function handleFileChange(e) {
		const file = e.target.files?.[0];

		setSelectedFile(null);
		setMetadataCID("");
		setMessage("");
		setError("");
		setResult(null);

		if (!file) return;

		if (!ALLOWED_FILE_TYPES.includes(file.type)) {
			setError(
				"Format dokumen tidak diperbolehkan. Gunakan PDF, PNG, atau JPG.",
			);
			e.target.value = "";
			return;
		}

		if (file.size > MAX_FILE_SIZE) {
			setError("Ukuran dokumen maksimal 10 MB.");
			e.target.value = "";
			return;
		}

		setSelectedFile(file);
	}

	function handleClearFile() {
		setSelectedFile(null);
		setMetadataCID("");
		setMessage("");
		if (fileInputRef.current) {
			fileInputRef.current.value = "";
		}
	}

	async function handleUploadFile() {
		try {
			if (!selectedFile) {
				throw new Error("Silakan pilih dokumen terlebih dahulu.");
			}

			setUploading(true);
			setError("");
			setMessage("");

			const cid = await uploadFileToIPFS(selectedFile);

			setMetadataCID(cid);
			setMessage("Dokumen berhasil diunggah ke IPFS!");
		} catch (err) {
			setError(err.message || "Upload dokumen gagal.");
		} finally {
			setUploading(false);
		}
	}

	async function handleCreateInvoice(e) {
		e.preventDefault();

		try {
			setLoading(true);
			setError("");
			setMessage("");
			setResult(null);

			const studentValidation = validateStudentId(studentId);
			if (!studentValidation.valid) {
				throw new Error(studentValidation.message);
			}

			const amountValidation = validateAmount(amount);
			if (!amountValidation.valid) {
				throw new Error(amountValidation.message);
			}

			const semesterValidation = validateSemester(semester);
			if (!semesterValidation.valid) {
				throw new Error(semesterValidation.message);
			}

			if (!metadataCID) {
				throw new Error("Upload dokumen terlebih dahulu.");
			}

			const response = await createInvoice(
				studentId,
				amount,
				semester,
				metadataCID,
			);

			setResult(response);
			setMessage("Tagihan UKT berhasil dibuat!");

			if (onInvoiceCreated) {
				await onInvoiceCreated(response);
			}

			setStudentId("");
			setAmount("");
			setSemester("");
			setMetadataCID("");
			setSelectedFile(null);

			if (fileInputRef.current) {
				fileInputRef.current.value = "";
			}
		} catch (err) {
			setError(
				err.shortMessage ||
					err.reason ||
					err.message ||
					"Gagal membuat tagihan.",
			);
		} finally {
			setLoading(false);
		}
	}

	const isAmountValid = /^[1-9]\d*$/.test(amount);

	return (
		<section className="mx-auto max-w-3xl">
			<div className="card-elevated overflow-hidden rounded-3xl">
				{/* Header */}
				<div className="border-b border-slate-100 bg-gradient-to-r from-slate-50/90 to-blue-50/40 px-6 py-6 sm:px-8">
					<div className="flex items-center gap-4">
						<div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/20">
							<IconFilePlus className="h-6 w-6" />
						</div>
						<div>
							<h2 className="text-xl font-bold tracking-tight text-slate-900">
								Buat Tagihan UKT
							</h2>
							<p className="mt-0.5 text-sm text-slate-500">
								Terbitkan invoice mahasiswa dengan bukti dokumen di IPFS dan
								Smart Contract.
							</p>
						</div>
					</div>
				</div>

				<div className="p-6 sm:p-8">
					<div className="mb-7 flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4 text-xs leading-relaxed text-blue-900">
						<IconShield className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
						<div>
							<p className="font-bold text-blue-950">Panduan Pengisian Admin</p>
							<p className="mt-0.5">
								Pastikan ID mahasiswa sudah terdaftar, unggah dokumen tagihan ke
								IPFS terlebih dahulu, lalu konfirmasi transaksi di MetaMask
								pada jaringan {NETWORK_NAME}.
							</p>
						</div>
					</div>

					<form onSubmit={handleCreateInvoice} className="space-y-8">
						{/* Step 1: Data Tagihan */}
						<div>
							<div className="mb-5 flex items-center gap-2.5">
								<span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
									1
								</span>
								<h3 className="text-base font-bold text-slate-900">
									Informasi Tagihan
								</h3>
							</div>

							<div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
								<div>
									<label className="mb-2 block text-sm font-semibold text-slate-700">
										ID Mahasiswa
									</label>
									<input
										type="number"
										min="1"
										value={studentId}
										onChange={(e) => setStudentId(e.target.value)}
										placeholder="Contoh: 1001"
										className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
										required
									/>
									<p className="mt-1.5 text-xs text-slate-400">
										Masukkan ID mahasiswa yang sudah terdaftar.
									</p>
								</div>

								<div>
									<label className="mb-2 block text-sm font-semibold text-slate-700">
										Semester
									</label>
									<input
										type="number"
										min="1"
										value={semester}
										onChange={(e) => setSemester(e.target.value)}
										placeholder="Contoh: 5"
										className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
										required
									/>
									<p className="mt-1.5 text-xs text-slate-400">
										Semester perkuliahan berjalan.
									</p>
								</div>

								<div className="sm:col-span-2">
									<div className="mb-2 flex flex-wrap items-center justify-between gap-2">
										<label className="text-sm font-semibold text-slate-700">
											Nominal UKT (Wei)
										</label>
										{isAmountValid && (
											<span className="rounded-full bg-blue-50 px-2.5 py-0.5 font-mono text-xs font-semibold text-blue-700">
												≈ {formatETH(amount)}
											</span>
										)}
									</div>

									<input
										type="text"
										inputMode="numeric"
										pattern="[1-9][0-9]*"
										value={amount}
										onChange={(e) => setAmount(e.target.value)}
										placeholder="Contoh: 100000000000000000"
										className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 font-mono text-sm text-slate-900 outline-none transition placeholder:font-sans placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
										required
									/>

									<div className="mt-2.5 flex flex-wrap items-center gap-2">
										<span className="text-xs text-slate-400">Isi cepat:</span>
										{QUICK_WEI_PRESETS.map((preset) => (
											<button
												key={preset.wei}
												type="button"
												onClick={() => setAmount(preset.wei)}
												className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
													amount === preset.wei
														? "border-blue-600 bg-blue-50 text-blue-700"
														: "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-700"
												}`}
											>
												{preset.label}
											</button>
										))}
									</div>
								</div>
							</div>
						</div>

						{/* Step 2: Upload Dokumen */}
						<div className="border-t border-slate-100 pt-7">
							<div className="mb-5 flex items-center justify-between gap-2">
								<div className="flex items-center gap-2.5">
									<span
										className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white ${
											metadataCID ? "bg-emerald-600" : "bg-blue-600"
										}`}
									>
										{metadataCID ? "✓" : "2"}
									</span>
									<h3 className="text-base font-bold text-slate-900">
										Dokumen Pendukung (IPFS)
									</h3>
								</div>
								{metadataCID && (
									<span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
										Siap disubmit
									</span>
								)}
							</div>

							<div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 p-6 transition hover:border-blue-400/70 hover:bg-blue-50/20">
								<div className="text-center">
									<div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
										<IconUpload className="h-6 w-6" />
									</div>
									<p className="text-sm font-semibold text-slate-800">
										Pilih file rincian atau slip tagihan UKT
									</p>
									<p className="mt-1 text-xs text-slate-500">
										Format PDF, PNG, atau JPG (maksimal 10 MB)
									</p>

									<input
										ref={fileInputRef}
										id="ukt-file"
										type="file"
										accept=".pdf,.png,.jpg,.jpeg"
										onChange={handleFileChange}
										className="mx-auto mt-5 block w-full max-w-sm cursor-pointer text-xs text-slate-500 file:mr-3 file:cursor-pointer file:rounded-xl file:border-0 file:bg-slate-900 file:px-4 file:py-2.5 file:text-xs file:font-semibold file:text-white file:transition hover:file:bg-slate-800"
									/>
								</div>

								{selectedFile && (
									<div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
										<div className="min-w-0 flex-1">
											<p className="truncate text-sm font-semibold text-slate-800">
												{selectedFile.name}
											</p>
											<p className="text-xs text-slate-400">
												{(selectedFile.size / 1024 / 1024).toFixed(2)} MB
											</p>
										</div>
										<button
											type="button"
											onClick={handleClearFile}
											disabled={uploading || loading}
											className="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
										>
											Ganti File
										</button>
									</div>
								)}

								<button
									type="button"
									onClick={handleUploadFile}
									disabled={
										!selectedFile || uploading || loading || !!metadataCID
									}
									className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
								>
									{uploading ? (
										<>
											<span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
											<span>Mengunggah ke IPFS...</span>
										</>
									) : metadataCID ? (
										<>
											<IconCheck className="h-4 w-4 text-emerald-400" />
											<span>Dokumen Tersimpan di IPFS</span>
										</>
									) : (
										<>
											<IconUpload className="h-4 w-4" />
											<span>Upload Dokumen ke IPFS</span>
										</>
									)}
								</button>
							</div>

							{metadataCID && (
								<div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
									<div className="flex flex-wrap items-center justify-between gap-2">
										<p className="flex items-center gap-1.5 text-sm font-bold text-emerald-800">
											<IconCheck className="h-4 w-4" />
											<span>CID IPFS Berhasil Diperoleh</span>
										</p>
										<a
											href={`${IPFS_GATEWAY_URL}${metadataCID}`}
											target="_blank"
											rel="noopener noreferrer"
											className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
										>
											<span>Buka Dokumen</span>
											<IconExternalLink className="h-3.5 w-3.5" />
										</a>
									</div>
									<p className="mt-2 break-all rounded-lg bg-white/80 px-3 py-2 font-mono text-xs text-emerald-900">
										{metadataCID}
									</p>
								</div>
							)}
						</div>

						{/* Submit */}
						<div className="border-t border-slate-100 pt-6">
							<button
								type="submit"
								disabled={loading || uploading || !metadataCID}
								className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] px-6 py-4 text-sm font-semibold text-white shadow-md shadow-blue-900/15 transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
							>
								{loading ? (
									<>
										<span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
										<span>Memproses Transaksi Blockchain...</span>
									</>
								) : (
									<>
										<IconFilePlus className="h-4 w-4" />
										<span>Buat & Simpan Tagihan UKT</span>
									</>
								)}
							</button>
							<p className="mt-3 text-center text-xs text-slate-400">
								Transaksi akan ditandatangani melalui MetaMask pada jaringan{" "}
								{NETWORK_NAME}.
							</p>
						</div>
					</form>

					{message && (
						<div className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
							<IconCheck className="mt-0.5 h-4 w-4 shrink-0" />
							<div>
								<strong className="font-semibold">Berhasil!</strong>
								<p className="mt-0.5">{message}</p>
							</div>
						</div>
					)}

					{error && (
						<div className="mt-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
							<IconAlert className="mt-0.5 h-4 w-4 shrink-0" />
							<div>
								<strong className="font-semibold">Terjadi Kesalahan</strong>
								<p className="mt-0.5 break-words">{error}</p>
							</div>
						</div>
					)}

					{result && (
						<div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/80 p-5">
							<h3 className="text-sm font-bold text-slate-900">
								Bukti Transaksi On-Chain
							</h3>

							<div className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
								<div>
									<p className="text-xs font-medium text-slate-500">ID Tagihan</p>
									<p className="mt-1 font-mono font-bold text-slate-900">
										#{result.invoiceId ?? "Periksa event transaksi"}
									</p>
								</div>

								<div>
									<p className="text-xs font-medium text-slate-500">
										Hash Transaksi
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
								<span>Lihat di Sepolia Etherscan</span>
								<IconExternalLink className="h-3.5 w-3.5" />
							</a>
						</div>
					)}
				</div>
			</div>
		</section>
	);
}
