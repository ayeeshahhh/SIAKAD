// ========================
// IDENTITAS MAHASISWA
// (nanti dari login)
// ========================
const nimAktif = "123"; 

// ========================
// AMBIL DATA
// ========================
const dataKRS = JSON.parse(localStorage.getItem("dataKRS")) || [];
const dataNilai = JSON.parse(localStorage.getItem("dataNilai")) || [];

// ========================
// KONVERSI NILAI → BOBOT
// ========================
function bobotNilai(nilai){
    switch(nilai){
        case "A": return 4.0;
        case "A-": return 3.7;
        case "B+": return 3.3;
        case "B": return 3.0;
        case "C": return 2.0;
        case "D": return 1.0;
        case "E": return 0;
        default: return 0;
    }
}

// ========================
// TAMPILKAN KHS
// ========================
const tbody = document.getElementById("khsBody");
let totalSKS = 0;
let totalBobot = 0;
let no = 1;

// cari mahasiswa
const mahasiswa = dataKRS.find(m => m.nim === nimAktif);

if(mahasiswa){
    mahasiswa.krs.forEach(mk => {

        // cari nilai dari dosen
        const nilaiObj = dataNilai.find(n =>
            n.nim === nimAktif && n.kode === mk.kode
        );

        const nilai = nilaiObj ? nilaiObj.nilai : "-";
        const bobot = bobotNilai(nilai);

        totalSKS += mk.sks;
        totalBobot += mk.sks * bobot;

        tbody.innerHTML += `
            <tr>
                <td>${no++}</td>
                <td>${mk.kode}</td>
                <td>${mk.nama}</td>
                <td>${mk.sks}</td>
                <td>${nilai}</td>
                <td>${bobot.toFixed(2)}</td>
            </tr>
        `;
    });
}

// ========================
// HITUNG IPS
// ========================
document.getElementById("totalSKS").innerText = totalSKS;
document.getElementById("ips").innerText =
    totalSKS ? (totalBobot / totalSKS).toFixed(2) : "0.00";
