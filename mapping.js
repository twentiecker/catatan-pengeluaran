"use strict";

window.CATATAN_PENGELUARAN_MAPPING = {
  pdbGroups: [
    "Makanan dan Minuman",
    "Pakaian dan Alas Kaki",
    "Perumahan dan Perlengkapan",
    "Kesehatan dan Pendidikan",
    "Transportasi dan Komunikasi",
    "Restoran dan Hotel",
    "Lainnya",
  ],
  categorySubcategories: {
    "Makan": {
      "Warung/restoran": "Restoran dan Hotel",
      "Pesan antar": "Restoran dan Hotel",
      "Jajan/kopi": "Restoran dan Hotel",
      "Lain-lain": "Restoran dan Hotel",
    },
    "Kebutuhan Dapur": {
      "Beras dan pokok": "Makanan dan Minuman",
      "Sayur dan buah": "Makanan dan Minuman",
      "Lauk": "Makanan dan Minuman",
      "Bumbu": "Makanan dan Minuman",
      "Air galon": "Makanan dan Minuman",
      "Lain-lain": "Makanan dan Minuman",
      "Gas": "Perumahan dan Perlengkapan",
    },
    "Kebutuhan Rumah": {
      "Alat dan bahan bersih": "Perumahan dan Perlengkapan",
      "Perabot": "Perumahan dan Perlengkapan",
      "Lain-lain": "Perumahan dan Perlengkapan",
      "Perawatan diri": "Lainnya",
    },
    "Tagihan": {
      "Listrik": "Perumahan dan Perlengkapan",
      "Air": "Perumahan dan Perlengkapan",
      "Sewa rumah": "Perumahan dan Perlengkapan",
      "Lain-lain": "Perumahan dan Perlengkapan",
      "Internet/pulsa": "Transportasi dan Komunikasi",
    },
    "Transport": {
      "Bensin": "Transportasi dan Komunikasi",
      "Parkir dan tol": "Transportasi dan Komunikasi",
      "Ojek/angkutan": "Transportasi dan Komunikasi",
      "Servis": "Transportasi dan Komunikasi",
      "Lain-lain": "Transportasi dan Komunikasi",
    },
    "Pendidikan": {
      "SPP/kursus": "Kesehatan dan Pendidikan",
      "Buku dan alat tulis": "Kesehatan dan Pendidikan",
      "Seragam": "Kesehatan dan Pendidikan",
      "Lain-lain": "Kesehatan dan Pendidikan",
    },
    "Kesehatan": {
      "Obat": "Kesehatan dan Pendidikan",
      "Dokter": "Kesehatan dan Pendidikan",
      "Lain-lain": "Kesehatan dan Pendidikan",
    },
    "Belanja": {
      "Pakaian": "Pakaian dan Alas Kaki",
      "Sepatu": "Pakaian dan Alas Kaki",
      "Elektronik rumah": "Perumahan dan Perlengkapan",
      "HP": "Transportasi dan Komunikasi",
      "Lain-lain": "Lainnya",
    },
    "Lainnya": {
      "Hiburan": "Lainnya",
      "Lain-lain": "Lainnya",
      "Tabungan": "Bukan konsumsi",
      "Pokok cicilan": "Bukan konsumsi",
      "Kiriman ke keluarga": "Bukan konsumsi",
    },
  },
  legacySubcategories: {
    "Makan": "Restoran dan Hotel",
    "Transport": "Transportasi dan Komunikasi",
    "Pendidikan": "Kesehatan dan Pendidikan",
    "Kesehatan": "Kesehatan dan Pendidikan",
  },
  incomeSubcategories: {
    "Gaji": ["Gaji pokok", "Tunjangan", "Honor", "Lain-lain"],
    "Pemberian": ["Kiriman", "Hadiah", "Bantuan", "Pensiun", "Lain-lain"],
    "Lainnya": ["Bunga/dividen", "Jual barang bekas", "Pinjaman", "Lain-lain"],
  },
};
