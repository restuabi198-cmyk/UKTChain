import { useEffect, useState } from "react";
import { getAllInvoices } from "../services/contractService";
import { getIPFSUrl, NETWORK_NAME } from "../utils/constants";
import {
  IconAlert,
  IconCheck,
  IconCopy,
  IconExternalLink,
  IconReceipt,
  IconRefresh,
  IconSearch,
} from "./Icons";

export default function InvoiceList({ refreshKey = 0 }) {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedCID, setCopiedCID] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const loadInvoices = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllInvoices();
      setInvoices(data);
    } catch (err) {
      console.error("Gagal mengambil invoice:", err);

      setError(
        err.shortMessage || err.message || "Gagal mengambil data tagihan.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    async function fetchInitial() {
      try {
        setLoading(true);
        setError("");
        const data = await getAllInvoices();
        if (!cancelled) {
          setInvoices(data);
        }
      } catch (err) {
        console.error("Gagal mengambil invoice:", err);
        if (!cancelled) {
          setError(
            err.shortMessage || err.message || "Gagal mengambil data tagihan.",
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

  async function handleCopyCID(cid) {
    try {
      await navigator.clipboard.writeText(cid);
      setCopiedCID(cid);

      setTimeout(() => {
        setCopiedCID("");
      }, 2000);
    } catch (err) {
      console.error("Gagal menyalin CID:", err);
      setError("Gagal menyalin CID metadata.");
    }
  }

  const paidCount = invoices.filter((invoice) => invoice.isPaid).length;
  const unpaidCount = invoices.length - paidCount;

  const query = searchQuery.trim().toLowerCase();
  const filteredInvoices = invoices.filter((invoice) => {
    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "paid" && invoice.isPaid) ||
      (filterStatus === "unpaid" && !invoice.isPaid);

    const matchesQuery =
      !query ||
      invoice.invoiceId.toLowerCase().includes(query) ||
      invoice.studentId.toLowerCase().includes(query) ||
      invoice.semester.toLowerCase().includes(query);

    return matchesStatus && matchesQuery;
  });

  return (
    <section className="space-y-6">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1120] via-[#132347] to-[#1D4ED8] p-6 text-white shadow-[0_18px_40px_-15px_rgba(30,58,138,0.4)] sm:p-8">
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-sky-400/20 blur-2xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-200">
              Manajemen Keuangan
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight">
              Daftar Tagihan UKT
            </h2>
            <p className="mt-1.5 text-sm text-slate-200/90">
              Kelola dan pantau seluruh tagihan serta verifikasi dokumen IPFS.
            </p>
          </div>

          <div className="flex h-13 w-13 items-center justify-center rounded-2xl border border-white/15 bg-white/10 backdrop-blur-sm">
            <IconReceipt className="h-7 w-7 text-sky-200" />
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card-elevated rounded-2xl p-5">
          <p className="text-sm font-medium text-slate-500">Total Tagihan</p>
          <h3 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
            {invoices.length}
          </h3>
          <p className="mt-1 text-xs text-slate-400">Seluruh invoice UKT</p>
        </div>

        <div className="card-elevated rounded-2xl p-5">
          <p className="text-sm font-medium text-slate-500">Tagihan Lunas</p>
          <h3 className="mt-2 text-3xl font-extrabold tracking-tight text-emerald-600">
            {paidCount}
          </h3>
          <p className="mt-1 text-xs text-slate-400">Berhasil dibayarkan</p>
        </div>

        <div className="card-elevated rounded-2xl p-5">
          <p className="text-sm font-medium text-slate-500">Belum Dibayar</p>
          <h3 className="mt-2 text-3xl font-extrabold tracking-tight text-amber-600">
            {unpaidCount}
          </h3>
          <p className="mt-1 text-xs text-slate-400">Menunggu pembayaran</p>
        </div>
      </div>

      {/* Table Card */}
      <div className="card-elevated overflow-hidden rounded-3xl">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:p-6 lg:flex-row lg:items-center">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Seluruh Data Tagihan
            </h3>
            <p className="mt-0.5 text-sm text-slate-500">
              Data tersimpan pada Smart Contract {NETWORK_NAME}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Status Filter Pills */}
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

            <div className="relative flex-1 sm:w-52 sm:flex-initial">
              <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari ID / mahasiswa..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
              />
            </div>

            <button
              type="button"
              onClick={loadInvoices}
              disabled={loading}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <IconRefresh
                className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
              />
              <span>{loading ? "Memuat..." : "Muat Ulang"}</span>
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-14">
              <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-slate-200 border-t-blue-600" />
              <p className="mt-4 text-sm font-medium text-slate-500">
                Mengambil data dari blockchain...
              </p>
            </div>
          ) : error ? (
            <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              <IconAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : invoices.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-5 py-14 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <IconReceipt className="h-6 w-6" />
              </div>
              <h4 className="mt-4 font-bold text-slate-800">
                Belum Ada Tagihan
              </h4>
              <p className="mt-1.5 text-sm text-slate-500">
                Belum ada tagihan UKT yang dibuat oleh administrator.
              </p>
            </div>
          ) : filteredInvoices.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-5 py-12 text-center">
              <p className="text-sm font-semibold text-slate-700">
                Tidak ada tagihan yang sesuai dengan filter saat ini.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200/80">
              <table className="w-full min-w-[880px] border-collapse text-left text-sm">
                <thead className="bg-slate-50/90 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">ID Tagihan</th>
                    <th className="px-5 py-3.5">ID Mahasiswa</th>
                    <th className="px-5 py-3.5">Nominal</th>
                    <th className="px-5 py-3.5">Semester</th>
                    <th className="px-5 py-3.5">Metadata IPFS</th>
                    <th className="px-5 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredInvoices.map((invoice) => (
                    <tr
                      key={invoice.invoiceId}
                      className="transition hover:bg-blue-50/40"
                    >
                      <td className="px-5 py-4">
                        <span className="font-mono font-bold text-slate-900">
                          #{invoice.invoiceId}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700">
                          {invoice.studentId}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-bold text-slate-900">
                          {invoice.amountEth} ETH
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                          {invoice.amountWei} Wei
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-lg border border-blue-100 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                          Semester {invoice.semester}
                        </span>
                      </td>

                      <td className="max-w-[260px] px-5 py-4">
                        <p
                          className="truncate font-mono text-xs text-slate-500"
                          title={invoice.metadataCID}
                        >
                          {invoice.metadataCID}
                        </p>
                        <div className="mt-2 flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => handleCopyCID(invoice.metadataCID)}
                            className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
                          >
                            {copiedCID === invoice.metadataCID ? (
                              <>
                                <IconCheck className="h-3.5 w-3.5 text-emerald-600" />
                                <span className="text-emerald-700">
                                  Tersalin
                                </span>
                              </>
                            ) : (
                              <>
                                <IconCopy className="h-3.5 w-3.5" />
                                <span>Salin CID</span>
                              </>
                            )}
                          </button>
                          <a
                            href={getIPFSUrl(invoice.metadataCID)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900"
                          >
                            <span>Buka</span>
                            <IconExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold ${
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
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 sm:px-6">
          <p className="text-xs leading-relaxed text-slate-400">
            Nominal ditampilkan dalam ETH. Smart Contract menyimpan nilai
            pembayaran dalam satuan Wei pada jaringan {NETWORK_NAME}.
          </p>
        </div>
      </div>
    </section>
  );
}
