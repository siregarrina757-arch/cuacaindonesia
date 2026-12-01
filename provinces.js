// ============================================================
// PROVINCES.JS - DROPDOWN BERTINGKAT (HALAMAN UTAMA)
// ============================================================

let provincesData = {};

async function loadProvincesFromAPI() {
    const selectProv = document.getElementById('mainProvinsi');
    const selectKab = document.getElementById('mainKabupaten');
    const selectKec = document.getElementById('mainKecamatan');

    if (!selectProv) return;

    try {
        selectProv.innerHTML = '<option value="">Memuat provinsi...</option>';
        const res = await fetch('api/provinces.php');
        const response = await res.json();
        const data = response.data || []; 

        selectProv.innerHTML = '<option value="">-- Pilih Provinsi --</option>';
        data.forEach(p => {
            selectProv.innerHTML += `<option value="${p.id}">${p.name}</option>`;
        });

        // Event: Pilih Provinsi -> Munculkan Kabupaten
        selectProv.addEventListener('change', async function() {
            const provId = this.value;
            selectKab.innerHTML = '<option value="">Memuat kabupaten...</option>';
            selectKec.innerHTML = '<option value="">-- Pilih Kecamatan --</option>';
            selectKab.disabled = true;
            selectKec.disabled = true;

            if (provId) {
                const resKab = await fetch(`api/regencies.php?province_id=${provId}`);
                const dataKab = await resKab.json();
                selectKab.innerHTML = '<option value="">-- Pilih Kabupaten/Kota --</option>';
                dataKab.forEach(kab => {
                    selectKab.innerHTML += `<option value="${kab.id}">${kab.name}</option>`;
                });
                selectKab.disabled = false;
            }
        });

        // Event: Pilih Kabupaten -> Munculkan Kecamatan
        selectKab.addEventListener('change', async function() {
            const kabId = this.value;
            selectKec.innerHTML = '<option value="">Memuat kecamatan...</option>';
            selectKec.disabled = true;

            if (kabId) {
                const resKec = await fetch(`api/districts.php?regency_id=${kabId}`);
                const dataKec = await resKec.json();
                selectKec.innerHTML = '<option value="">-- Pilih Kecamatan --</option>';
                dataKec.forEach(kec => {
                    selectKec.innerHTML += `<option value="${kec.id}">${kec.name}</option>`;
                });
                selectKec.disabled = false;
            }
        });
        
        // Event: Pilih Kecamatan -> Isi Otomatis Kotak Pencarian
        selectKec.addEventListener('change', function() {
            const selectedText = this.options[this.selectedIndex].text;
            if (this.value) document.getElementById('searchInput').value = selectedText;
        });

    } catch (err) {
        console.error('Gagal load dropdown:', err);
    }
}