"use client";

import React from "react";
import { Printer, X, FileText } from "lucide-react";
import { formatIDR } from "@/lib/constants";

export interface LegalDocDispute {
  id: string;
  category: string;
  description: string;
  escalationStage: string;
  repairAidAmount: number | null;
  createdAt: string;
  rentalRequest: {
    requestCode: string;
    startDate: string;
    endDate: string;
    subtotalPrice: number;
    depositAmount: number;
    equipment: {
      name: string;
      serialNumber: string | null;
      estimatedValue: number;
    };
    renter: {
      fullName: string;
      email: string;
      nim: string | null;
      faculty: string | null;
      whatsappNumber: string;
      accountStatus?: string;
    };
    owner: {
      fullName: string;
      email: string;
      nim: string | null;
      faculty: string | null;
      whatsappNumber: string;
    };
    evidences: { id: string; stage: string; createdAt: string; notes: string | null }[];
  };
}

export function LegalDocumentModal({
  mode,
  dispute,
  onClose,
}: {
  mode: "SOMASI" | "POLICE";
  dispute: LegalDocDispute;
  onClose: () => void;
}) {
  const { rentalRequest: r } = dispute;
  const today = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/70 p-4 backdrop-blur-xs print:static print:bg-white print:p-0">
      <div className="my-auto w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl print:max-w-none print:rounded-none print:shadow-none">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-4 print:hidden">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <FileText className="h-4 w-4 text-teal-700" />
            {mode === "SOMASI"
              ? "Draft Surat Somasi (Stage 2 • Pasal 1243 KUHPerdata)"
              : "Police Evidence Summary (Stage 3 • Pasal 486/487 KUHP Baru)"}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-teal-800"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1 text-slate-500 hover:bg-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-4 p-8 font-serif text-sm leading-relaxed text-slate-900">
          <div className="border-b-2 border-slate-900 pb-3 text-center">
            <p className="text-xs font-sans font-bold uppercase tracking-widest text-teal-800">
              BorrowIT Operations — Demo Legal Template
            </p>
            <h2 className="mt-1 text-lg font-bold uppercase">
              {mode === "SOMASI"
                ? "SURAT TEGURAN (SOMASI) I"
                : "RINGKASAN BUKTI TRANSAKSI UNTUK LAPORAN KEPOLISIAN"}
            </h2>
            <p className="font-sans text-xs text-slate-600">
              Ref: {r.requestCode} / {today}
            </p>
          </div>

          <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 font-sans text-xs sm:grid-cols-2">
            <div>
              <p className="font-bold uppercase text-slate-500">
                Pemilik Barang (Owner)
              </p>
              <p className="mt-0.5 font-bold text-slate-900">{r.owner.fullName}</p>
              <p>NIM: {r.owner.nim || "-"}</p>
              <p>{r.owner.faculty || "-"}</p>
              <p>WA: {r.owner.whatsappNumber}</p>
            </div>
            <div>
              <p className="font-bold uppercase text-slate-500">
                Penyewa (Renter)
              </p>
              <p className="mt-0.5 font-bold text-slate-900">
                {r.renter.fullName}
              </p>
              <p>NIM: {r.renter.nim || "-"}</p>
              <p>{r.renter.faculty || "-"}</p>
              <p>WA: {r.renter.whatsappNumber}</p>
            </div>
          </div>

          {mode === "SOMASI" ? (
            <>
              <p>
                Kepada Yth. Saudara/i <strong>{r.renter.fullName}</strong>,
                berdasarkan <strong>Kesepakatan Sewa Digital</strong> nomor{" "}
                <strong>{r.requestCode}</strong> untuk unit{" "}
                <strong>{r.equipment.name}</strong> (Serial:{" "}
                <code>{r.equipment.serialNumber || "-"}</code>, nilai taksiran{" "}
                {formatIDR(r.equipment.estimatedValue)}), masa sewa berlangsung{" "}
                {r.startDate.slice(0, 10)} s.d. {r.endDate.slice(0, 10)}.
              </p>
              <p>
                Merujuk pada <strong>Pasal 1243 KUHPerdata</strong> mengenai
                wanprestasi, kami menyampaikan teguran tertulis agar Saudara/i
                menyelesaikan kewajiban pengembalian barang atau ganti rugi
                sesuai kronologi berikut paling lambat <strong>3 × 24 jam</strong>{" "}
                sejak surat ini diterima:
              </p>
              <blockquote className="rounded-lg border-l-4 border-orange-500 bg-orange-50 p-3 font-sans text-xs text-slate-800">
                {dispute.description}
              </blockquote>
            </>
          ) : (
            <>
              <p>
                Dokumen ringkasan ini disusun oleh tim BorrowIT sebagai data
                pendukung resmi apabila pemilik barang menempuh jalur hukum
                pidana sesuai <strong>Pasal 486 UU No. 1 Tahun 2023 (KUHP Baru)</strong>{" "}
                tentang penggelapan (atau <strong>Pasal 487</strong> untuk nilai
                barang di bawah Rp1.000.000), selaras dengan koridor UU No. 27
                Tahun 2022 (UU PDP).
              </p>
              <ul className="list-disc space-y-1 pl-5 text-xs font-sans">
                <li>
                  Objek sewa: <strong>{r.equipment.name}</strong> (Serial:{" "}
                  {r.equipment.serialNumber || "-"}, Estimasi:{" "}
                  {formatIDR(r.equipment.estimatedValue)})
                </li>
                <li>
                  Subtotal sewa: {formatIDR(r.subtotalPrice)} | Deposit:{" "}
                  {formatIDR(r.depositAmount)}
                </li>
                <li>
                  Jumlah bukti kondisi terekam: {r.evidences.length} file
                  (Handover / Return)
                </li>
                <li>Kronologi sengketa: {dispute.description}</li>
              </ul>
            </>
          )}

          <p className="border-t border-slate-200 pt-3 font-sans text-[11px] italic text-slate-500">
            Catatan Demo: Template ini dihasilkan otomatis untuk keperluan
            demonstrasi akademik BorrowIT. BorrowIT bertindak sebagai platform
            perantara independen, bukan lembaga peradilan atau kepolisian.
          </p>
        </div>
      </div>
    </div>
  );
}
