        // RPS.js — copy seluruh file ini

        document.addEventListener("DOMContentLoaded", () => {
        const mataKuliah = [
            { kode:"PID", nama:"Pemrograman Internet Dasar", materi:["HTML Dasar","CSS Dasar","JavaScript Dasar","Form & Validasi","Hosting & Domain"] },
            { kode:"PPID", nama:"Prak. Pemrograman Internet Dasar", materi:["Praktik HTML","Praktik CSS","Praktik Flexbox","Praktik Form","Mini Project"] },
            { kode:"IMK", nama:"Interaksi Manusia dan Komputer", materi:["Konsep IMK","User Interface","User Experience","Prototyping","Evaluasi Usability"] },
            { kode:"RPL", nama:"Rekayasa Perangkat Lunak", materi:["Software Development Life Cycle","UML","Analisis Kebutuhan","Desain Sistem","Pengujian Perangkat Lunak"] },
            { kode:"PJKD", nama:"Prak. Komunikasi Jaringan & Data Komputer", materi:["Praktik Kabel Jaringan","Subnetting","Konfigurasi Router","Troubleshooting"] },
            { kode:"JKD", nama:"Komunikasi Jaringan & Data Komputer", materi:["OSI Layer","TCP/IP","Topologi Jaringan","Routing","Switching"] },
            { kode:"PBO", nama:"Pemrograman Berbasis Objek", materi:["Class & Object","Encapsulation","Inheritance","Polymorphism","Project OOP"] },
            { kode:"PPBO", nama:"Prak. Pemrograman Berbasis Objek", materi:["Instalasi IDE","Membuat Class","Praktik Inheritance","OOP Project"] },
            { kode:"ADDS", nama:"Analisis Data dan Desain Sistem", materi:["DFD","ERD","Analisis Kebutuhan","Flowchart","Desain Sistem"] },
            { kode:"KM", nama:"Kemuhammadiyahan", materi:["Sejarah Muhammadiyah","Tokoh Muhammadiyah","Pemikiran Pembaruan","Peran Sosial","Nilai Keislaman"] }
        ];

        // ===== ambil container =====
        const container = document.getElementById("rpsList");
        if (!container) {
            console.warn("Elemen #rpsList tidak ditemukan di halaman.");
            return;
        }

        // ===== ambil KRS dari localStorage (key: dataKRS) =====
        let krs = [];
        try {
            krs = JSON.parse(localStorage.getItem("dataKRS")) || [];
        } catch (e) {
            console.warn("Gagal membaca dataKRS dari localStorage:", e);
            krs = [];
        }

        const kodeKRS = krs.map(x => x.kode);
        const mkDipilih = mataKuliah.filter(mk => kodeKRS.includes(mk.kode));

        if (mkDipilih.length === 0) {
            container.innerHTML = `<p>Tidak ada mata kuliah di KRS. Silakan pilih mata kuliah di <a href="KRS.html">halaman KRS</a>.</p>`;
            return;
        }

        // ===== render card RPS =====
        mkDipilih.forEach(mk => {
            const card = document.createElement("div");
            card.id = `card-${mk.kode}`;
            card.className = "rps-card";
            // gaya inline minimal supaya tetap terlihat tanpa CSS
            card.style.border = "1px solid #e6eefc";
            card.style.padding = "12px";
            card.style.marginBottom = "12px";
            card.style.borderRadius = "8px";
            card.style.background = "#fff";
            card.style.boxShadow = "0 4px 10px rgba(2,40,90,0.04)";

            card.innerHTML = `
            <h3 style="margin-top:0;color:#1e88e5">${mk.nama}</h3>
            <ul style="margin-left:18px;line-height:1.6">
                ${mk.materi.map(m => `<li>${m}</li>`).join("")}
            </ul>
            <div style="margin-top:10px">
                <button onclick="downloadRPS('${mk.kode}', '${mk.nama}')" style="margin-right:8px;padding:8px 12px;border-radius:6px;border:0;background:#1e88e5;color:#fff;cursor:pointer">Download RPS</button>
                <button onclick="printRPS('${mk.kode}')" style="padding:8px 12px;border-radius:6px;border:0;background:#2e7d32;color:#fff;cursor:pointer">Cetak RPS</button>
            </div>
            `;

            container.appendChild(card);
        });

        // -------- fungsi download per-matkul (PDF dengan tabel) --------
        window.downloadRPS = function (kode, nama) {
            const card = document.getElementById(`card-${kode}`);
            if (!card) { alert("Kartu RPS tidak ditemukan."); return; }

            const materiList = Array.from(card.querySelectorAll("ul li")).map(li => li.innerText);

            if (!window.jspdf || !window.jspdf.jsPDF) {
            alert("jsPDF belum dimuat. Pastikan library jsPDF & autoTable dimuat sebelum script ini.");
            return;
            }

            const { jsPDF } = window.jspdf;
            const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

            // Header
            doc.setFontSize(16);
            doc.text(`RPS - ${nama}`, 105, 15, { align: "center" });

            doc.setFontSize(12);
            doc.text(`Kode Mata Kuliah : ${kode}`, 20, 30);
            doc.text(`Nama Mata Kuliah  : ${nama}`, 20, 38);

            // Table rows
            const rows = materiList.map((m, i) => [i + 1, m]);

            doc.autoTable({
            head: [["No", "Materi"]],
            body: rows,
            startY: 50,
            theme: "grid",
            headStyles: { fillColor: [30, 136, 229] },
            styles: { fontSize: 11, cellPadding: 3 }
            });

            // Footer
            const finalY = (doc.lastAutoTable && doc.lastAutoTable.finalY) ? doc.lastAutoTable.finalY + 18 : 250;
            doc.setFontSize(10);
            doc.text("Disusun otomatis oleh SIAKAD", 105, finalY, { align: "center" });

            const safeName = (nama || "RPS").replace(/[\/\\:*?"<>|]/g, "_");
            doc.save(`RPS-${safeName}.pdf`);
        };

        // -------- fungsi download semua RPS (1 file gabungan) --------
        window.downloadSemuaRPS = function () {
            if (!window.jspdf || !window.jspdf.jsPDF) {
            alert("jsPDF belum dimuat. Pastikan library jsPDF & autoTable dimuat sebelum script ini.");
            return;
            }

            const { jsPDF } = window.jspdf;
            const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

            mkDipilih.forEach((mk, idx) => {
            const card = document.getElementById(`card-${mk.kode}`);
            const materiList = card ? Array.from(card.querySelectorAll("ul li")).map(li => li.innerText) : mk.materi.slice();

            // Judul MK
            doc.setFontSize(16);
            doc.text(`RPS - ${mk.nama}`, 105, 20, { align: "center" });

            doc.setFontSize(12);
            doc.text(`Kode Mata Kuliah : ${mk.kode}`, 20, 30);
            doc.text(`Nama Mata Kuliah  : ${mk.nama}`, 20, 38);

            const rows = materiList.map((m, i) => [i + 1, m]);

            doc.autoTable({
                head: [["No", "Materi"]],
                body: rows,
                startY: 50,
                theme: "grid",
                headStyles: { fillColor: [30, 136, 229] },
                styles: { fontSize: 11, cellPadding: 3 }
            });

            // Footer kecil tiap halaman (opsional)
            const finalY = (doc.lastAutoTable && doc.lastAutoTable.finalY) ? doc.lastAutoTable.finalY + 10 : 250;
            doc.setFontSize(10);
            doc.text("Disusun otomatis oleh SIAKAD", 105, finalY, { align: "center" });

            // jika masih ada MK berikutnya, tambahkan halaman baru
            if (idx !== mkDipilih.length - 1) doc.addPage();
            });

            doc.save("RPS-Semua-MataKuliah.pdf");
        };

        // -------- fungsi print per-matkul (membuka window baru kemudian print) --------
        window.printRPS = function (kode) {
            const card = document.getElementById(`card-${kode}`);
            if (!card) { alert("Kartu RPS tidak ditemukan."); return; }

            const win = window.open("", "", "width=700,height=900");
            win.document.write(`
            <html>
            <head>
                <title>Cetak RPS</title>
                <style>
                body { font-family: Arial, Helvetica, sans-serif; padding:20px; color:#222 }
                h2 { color:#1e88e5; margin-top:0 }
                ul { line-height:1.6; margin-left:18px }
                .meta { margin-bottom:8px; font-size:13px }
                </style>
            </head>
            <body>
                <h2>Rencana Pembelajaran Semester</h2>
                ${card.innerHTML}
            </body>
            </html>
            `);
            win.document.close();
            win.focus();
            // beri waktu singkat agar layout siap lalu print (umumnya cepat)
            setTimeout(() => win.print(), 200);
        };
        });
