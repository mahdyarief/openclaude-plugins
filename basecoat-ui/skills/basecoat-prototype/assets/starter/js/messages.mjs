import { project } from "./project.mjs";

// The English source copy is the fallback for custom screens and fixtures.
const indonesian = new Map(Object.entries({
  "Skip to content": "Lewati ke konten",
  "Reset Free Use data": "Reset data Eksplorasi Bebas",
  "Density": "Kepadatan",
  "Comfortable": "Lega",
  "Compact": "Padat",
  "Dense": "Sangat padat",
  "Skip step": "Lewati langkah",
  "Restart scenario": "Ulangi skenario",
  "Exit scenario": "Keluar dari skenario",
  "Reset Free Use data?": "Reset data Eksplorasi Bebas?",
  "This restores the sample requests in this browser and removes your saved changes.": "Permintaan contoh akan dipulihkan dan perubahan yang tersimpan di browser ini akan dihapus.",
  "Cancel": "Batal",
  "Reset data": "Reset data",
  "Explore the review queue or follow a guided approval using sample data.": "Jelajahi antrean peninjauan atau ikuti alur persetujuan dengan data contoh.",
  "Free Use": "Eksplorasi Bebas",
  "Review requests in any order. Changes are saved in this browser.": "Tinjau permintaan dalam urutan apa pun. Perubahan tersimpan di browser ini.",
  "Open requests": "Buka permintaan",
  "Scenarios": "Skenario",
  "Start from a fresh fixture each time and follow a reviewer's workflow.": "Mulai dari data awal dan ikuti alur peninjauan permintaan.",
  "Requests": "Permintaan",
  "Open a request to review its details and current status.": "Buka permintaan untuk melihat detail dan statusnya.",
  "Review queue": "Antrean peninjauan",
  "← All requests": "← Semua permintaan",
  "Request details": "Detail permintaan",
  "Requested by": "Pemohon",
  "Approve request": "Setujui permintaan",
  "Page unavailable": "Halaman tidak tersedia",
  "This route is unavailable in the prototype.": "Halaman ini tidak tersedia di prototipe.",
  "Back to prototype home": "Kembali ke beranda prototipe",
  "Scenario complete. You can keep exploring this run or return to the prototype.": "Skenario selesai. Kamu bisa lanjut menjelajah atau kembali ke beranda prototipe.",
  "Scenario": "Skenario",
  "Handoff": "Serah terima",
  "Continue in the field app": "Lanjutkan di aplikasi lapangan",
  "Continue on this device": "Lanjutkan di perangkat ini",
  "Hand off an approved request": "Serahkan permintaan yang disetujui",
  "Approve on the desk, then continue on the field app with the same data.": "Setujui di meja kerja, lalu lanjutkan di aplikasi lapangan dengan data yang sama.",
  "Scenario unavailable": "Skenario tidak tersedia",
  "Choose a scenario from the prototype home.": "Pilih skenario dari beranda prototipe.",
  "Start scenario": "Mulai skenario",
  "There are no requests yet.": "Belum ada permintaan.",
  "Pending": "Menunggu persetujuan",
  "Approved": "Disetujui",
  "Request review": "Peninjauan permintaan",
  "Approve a pending request": "Setujui permintaan yang menunggu",
  "Review the request details and verify the status after approval.": "Tinjau detail permintaan dan periksa statusnya setelah disetujui.",
  "Reviewer": "Peninjau",
  "Open “Replace the meeting room display” to review its details.": "Buka “Ganti layar ruang rapat” untuk meninjau detailnya.",
  "Approve the request and check that the status changes to Approved.": "Setujui permintaan dan pastikan statusnya berubah menjadi Disetujui.",
  "Replace the meeting room display": "Ganti layar ruang rapat",
  "Office operations": "Operasional kantor",
  "The display in Meeting Room A flickers when a laptop connects. Review the replacement request.": "Layar di Ruang Rapat A berkedip saat laptop terhubung. Tinjau permintaan penggantiannya.",
  "Update visitor instructions": "Perbarui panduan pengunjung",
  "Facilities": "Fasilitas",
  "Update the arrival instructions to point visitors to the new reception desk.": "Perbarui panduan kedatangan agar pengunjung menuju meja resepsionis yang baru.",
  "Refresh the equipment inventory": "Perbarui inventaris peralatan",
  "IT support": "Dukungan TI",
  "Add the latest equipment handover records to the shared inventory.": "Tambahkan catatan serah terima peralatan terbaru ke inventaris bersama.",
  "Request not found.": "Permintaan tidak ditemukan.",
  "Only pending requests can be approved.": "Persetujuan hanya berlaku untuk permintaan yang masih menunggu.",
  "Browser storage is unavailable. Changes may be lost on reload.": "Penyimpanan browser tidak tersedia. Perubahan mungkin hilang saat halaman dimuat ulang.",
  "Changes are kept for this visit. Browser storage could not save them.": "Perubahan hanya berlaku untuk kunjungan ini karena browser gagal menyimpannya.",
  "Browser storage could not be cleared. Try again after enabling site storage.": "Penyimpanan browser gagal dikosongkan. Aktifkan penyimpanan situs lalu coba lagi.",
}));

export function message(text) {
  return (project.locale === "id" ? indonesian.get(text) : undefined) ?? text;
}

export function localize(root) {
  if (project.locale === "en") return;
  for (const node of root.querySelectorAll("[data-copy]")) {
    node.textContent = message(node.textContent);
  }
}
