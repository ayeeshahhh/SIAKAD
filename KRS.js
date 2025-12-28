    // =========================================
    // 1. ADD MATA KULIAH
    // =========================================
    function addMK() {
        const select = document.getElementById("mkSelect");
        if (!select.value) return;

        const [kode, nama, sks] = select.value.split("|");
        const tbody = document.getElementById("krsBody");

        // Cegah duplikat MK
        if ([...document.querySelectorAll("#krsBody tr td:first-child")].some(td => td.textContent === kode)) {
            alert("Mata kuliah sudah ada dalam KRS!");
            return;
        }

        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${kode}</td>
            <td>${nama}</td>
            <td>${sks}</td>
            <td><button class="remove-btn" onclick="removeRow(this)">Hapus</button></td>
        `;

        tbody.appendChild(row);
        updateTotalSKS();
        saveKRS(); // Simpan otomatis setiap tambah
    }


    // =========================================
    // 2. HAPUS MK
    // =========================================
    function removeRow(btn) {
        btn.parentElement.parentElement.remove();
        updateTotalSKS();
        saveKRS(); // Simpan otomatis setelah hapus
    }


    // =========================================
    // 3. HITUNG TOTAL SKS
    // =========================================
    function updateTotalSKS() {
        let total = 0;

        document.querySelectorAll('#krsBody tr td:nth-child(3)').forEach(td => {
            total += parseInt(td.textContent) || 0;
        });

        document.getElementById('totalSks').textContent = total;
    }



    // =========================================
    // 4. SIMPAN KRS (LocalStorage)
    // =========================================
    function saveKRS() {
        const data = [];

        document.querySelectorAll("#krsBody tr").forEach(tr => {
            data.push({
                kode: tr.children[0].textContent,
                nama: tr.children[1].textContent,
                sks: tr.children[2].textContent
            });
        });

        localStorage.setItem("dataKRS", JSON.stringify(data));
        console.log("KRS tersimpan.");
    }



    // =========================================
    // 5. LOAD KRS SAAT HALAMAN DIBUKA
    // =========================================
    document.addEventListener("DOMContentLoaded", () => {
        const saved = JSON.parse(localStorage.getItem("dataKRS")) || [];

        saved.forEach(mk => {
            const tbody = document.getElementById("krsBody");

            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${mk.kode}</td>
                <td>${mk.nama}</td>
                <td>${mk.sks}</td>
                <td><button class="remove-btn" onclick="removeRow(this)">Hapus</button></td>
            `;
            tbody.appendChild(row);
        });

        updateTotalSKS();
    });



    // =========================================
    // 6. CETAK PDF (Nama – NIM – Prodi otomatis)
    // =========================================
    function downloadPDF() {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

        // Ambil profil mahasiswa dari localStorage (dari edit-profil.html)
        const nama = localStorage.getItem("namaMahasiswa") || "Nama Mahasiswa";
        const nim = localStorage.getItem("nimMahasiswa") || "NIM Mahasiswa";
        const prodi = localStorage.getItem("prodiMahasiswa") || "Prodi Mahasiswa";

        // Judul
        doc.setFontSize(16);
        doc.text("KARTU RENCANA STUDI (KRS)", 105, 15, { align: "center" });

        // Data mahasiswa
        doc.setFontSize(10);
        doc.text(`Nama : ${nama}`, 20, 30);
        doc.text(`NIM : ${nim}`, 20, 36);
        doc.text(`Program Studi : ${prodi}`, 20, 42);

        // Ambil isi tabel
        const rows = [];
        document.querySelectorAll('#krsBody tr').forEach(tr => {
            rows.push([
                tr.children[0].textContent,
                tr.children[1].textContent,
                tr.children[2].textContent
            ]);
        });

        // Tabel
        doc.autoTable({
            head: [["Kode MK", "Nama Mata Kuliah", "SKS"]],
            body: rows,
            startY: 50,
            theme: "grid",
            headStyles: { fillColor: [30, 136, 229] },
            styles: { fontSize: 10 },
        });

        const finalY = doc.lastAutoTable.finalY + 10;

        // Total SKS
        const totalSKS = document.getElementById("totalSks").textContent;
        doc.setFontSize(11);
        doc.text(`Total SKS: ${totalSKS}`, 20, finalY);

        // Tanda tangan
        const ttdY = finalY + 20;
        doc.setFontSize(10);

        doc.text("Mahasiswa", 30, ttdY);
        doc.text("Dosen Pembimbing Akademik", 110, ttdY);

        doc.text("(___________________)", 22, ttdY + 25);
        doc.text("(___________________)", 105, ttdY + 25);

        doc.text("Dekan Fakultas", 70, ttdY + 45);
        doc.text("(___________________)", 60, ttdY + 65);

        // Download file
        doc.save(`KRS_${nama}.pdf`);
    }



    // =========================================
    // 7. TOMBOL SIMPAN MANUAL (JIKA DIBUTUHKAN)
    // =========================================
    function simpanKRSManual() {
        saveKRS();
        alert("KRS berhasil disimpan!");
    }
