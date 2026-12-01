const API_BASE = 'api/';
const loginScreen = document.getElementById('loginScreen');
const adminPanel = document.getElementById('adminPanel');
const loginForm = document.getElementById('loginForm');
const modalOverlay = document.getElementById('modalOverlay');

// SESSION
async function checkSession() {
    try {
        const res = await fetch(`${API_BASE}check_session.php`);
        const data = await res.json();
        if (data.logged_in) showAdminPanel(); else showLoginScreen();
    } catch (e) { showLoginScreen(); }
}
function showLoginScreen() { if(loginScreen) loginScreen.style.display = 'flex'; if(adminPanel) adminPanel.style.display = 'none'; }
async function showAdminPanel() {
    if(loginScreen) loginScreen.style.display = 'none'; 
    if(adminPanel) adminPanel.style.display = 'block';
    await loadTabelProvinsi(); await loadTabelKabupaten(); await loadTabelKecamatan();
}

loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('loginUser').value.trim();
    const password = document.getElementById('loginPass').value.trim();
    try {
        const res = await fetch(`${API_BASE}login.php`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) });
        const data = await res.json();
        if (data.success) showAdminPanel(); else alert('❌ ' + data.message);
    } catch (err) { alert('❌ Gagal koneksi'); }
});

document.getElementById('logoutBtn')?.addEventListener('click', async (e) => {
    e.preventDefault(); await fetch(`${API_BASE}logout.php`); showLoginScreen();
});

// TAB NAVIGATION
document.querySelectorAll('.admin-panel .nav-link[data-page]').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const page = link.dataset.page;
        document.querySelectorAll('.page-content').forEach(p => p.classList.remove('active'));
        document.getElementById('page-' + page)?.classList.add('active');
        document.querySelectorAll('.admin-panel .nav-link').forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        if (page === 'provinsi') loadTabelProvinsi();
        if (page === 'kabupaten') loadTabelKabupaten();
        if (page === 'kecamatan') loadTabelKecamatan();
    });
});

// LOAD TABLES
async function loadTabelProvinsi() {
    const tbody = document.getElementById('provinceTableBody');
    if (!tbody) return;
    const res = await fetch(`${API_BASE}provinces.php`);
    const response = await res.json();
    const data = response.data || response;
    tbody.innerHTML = data.length === 0 ? '<tr><td colspan="3" style="text-align:center;">Belum ada data</td></tr>' : '';
    data.forEach((prov, i) => {
        tbody.innerHTML += `<tr><td>${i+1}</td><td>${prov.name}</td><td><button onclick="hapusData('provinsi', ${prov.id})" style="color:red;border:none;background:none;cursor:pointer;"><i class="fas fa-trash"></i></button></td></tr>`;
    });
}

async function loadTabelKabupaten() {
    const tbody = document.getElementById('kabupatenTableBody');
    if (!tbody) return;
    const res = await fetch(`${API_BASE}all_regencies.php`);
    const data = await res.json();
    tbody.innerHTML = data.length === 0 ? '<tr><td colspan="4" style="text-align:center;">Belum ada data</td></tr>' : '';
    data.forEach((kab, i) => {
        tbody.innerHTML += `<tr><td>${i+1}</td><td>${kab.provinsi}</td><td>${kab.type} ${kab.name}</td><td><button onclick="hapusData('kabupaten', ${kab.id})" style="color:red;border:none;background:none;cursor:pointer;"><i class="fas fa-trash"></i></button></td></tr>`;
    });
}

async function loadTabelKecamatan() {
    const tbody = document.getElementById('kecamatanTableBody');
    if (!tbody) return;
    const res = await fetch(`${API_BASE}all_districts.php`);
    const data = await res.json();
    tbody.innerHTML = data.length === 0 ? '<tr><td colspan="4" style="text-align:center;">Belum ada data</td></tr>' : '';
    data.forEach((kec, i) => {
        tbody.innerHTML += `<tr><td>${i+1}</td><td>${kec.kabupaten}</td><td>${kec.name}</td><td><button onclick="hapusData('kecamatan', ${kec.id})" style="color:red;border:none;background:none;cursor:pointer;"><i class="fas fa-trash"></i></button></td></tr>`;
    });
}

// MODAL & FORM
let currentFormType = '';
function openModal(type) {
    currentFormType = type;
    if (!modalOverlay) return alert("Elemen modal tidak ditemukan!");
    modalOverlay.style.display = 'flex';
    document.getElementById('dynamicForm').reset();
    
    const groupProv = document.getElementById('groupSelectProvinsi');
    const groupKab = document.getElementById('groupSelectKabupaten');
    const groupProvFields = document.getElementById('groupProvinsiFields');
    const selProv = document.getElementById('selectProvinsiInduk');
    const selKab = document.getElementById('selectKabupatenInduk');
    
    // Reset visibility & required
    [groupProv, groupKab, groupProvFields].forEach(el => { if(el) el.style.display = 'none'; });
    [selProv, selKab].forEach(el => { if(el) el.removeAttribute('required'); });

    if (type === 'provinsi') {
        document.getElementById('modalTitle').innerText = 'Tambah Provinsi';
        document.getElementById('labelNama').innerText = 'Nama Provinsi';
        if(groupProvFields) groupProvFields.style.display = 'block';
    } else if (type === 'kabupaten') {
        document.getElementById('modalTitle').innerText = 'Tambah Kabupaten';
        document.getElementById('labelNama').innerText = 'Nama Kabupaten/Kota';
        if(groupProv) groupProv.style.display = 'block';
        if(groupProvFields) groupProvFields.style.display = 'block';
        if(selProv) selProv.setAttribute('required', 'required');
        loadProvinsiDropdown('selectProvinsiInduk');
    } else if (type === 'kecamatan') {
        document.getElementById('modalTitle').innerText = 'Tambah Kecamatan';
        document.getElementById('labelNama').innerText = 'Nama Kecamatan';
        if(groupProv) groupProv.style.display = 'block';
        if(groupKab) groupKab.style.display = 'block';
        if(selProv) selProv.setAttribute('required', 'required');
        if(selKab) selKab.setAttribute('required', 'required');
        loadProvinsiDropdown('selectProvinsiInduk');
        if(selKab) selKab.innerHTML = '<option value="">-- Pilih Kabupaten --</option>';
    }
}

function closeModal() { if(modalOverlay) modalOverlay.style.display = 'none'; }

function loadProvinsiDropdown(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = '<option value="">Loading...</option>';
    fetch(`${API_BASE}provinces.php`).then(r => r.json()).then(res => {
        const data = res.data || res;
        el.innerHTML = '<option value="">-- Pilih Provinsi --</option>';
        data.forEach(p => el.innerHTML += `<option value="${p.id}">${p.name}</option>`);
    });
}

document.getElementById('selectProvinsiInduk')?.addEventListener('change', function() {
    const selectKab = document.getElementById('selectKabupatenInduk');
    if (currentFormType === 'kecamatan' && this.value && selectKab) {
        selectKab.innerHTML = '<option value="">Loading...</option>';
        fetch(`${API_BASE}regencies.php?province_id=${this.value}`).then(r => r.json()).then(data => {
            selectKab.innerHTML = '<option value="">-- Pilih Kabupaten --</option>';
            data.forEach(k => selectKab.innerHTML += `<option value="${k.id}">${k.name}</option>`);
        });
    }
});

document.getElementById('dynamicForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const formData = {
        type: currentFormType,
        name: document.getElementById('formName').value,
        capital: document.getElementById('formCapital')?.value || '-',
        adm4: document.getElementById('formAdm4')?.value || '-'
    };
    if (currentFormType === 'kabupaten') formData.province_id = document.getElementById('selectProvinsiInduk').value;
    if (currentFormType === 'kecamatan') {
        formData.province_id = document.getElementById('selectProvinsiInduk').value;
        formData.regency_id = document.getElementById('selectKabupatenInduk').value;
    }

    fetch(`${API_BASE}simpan_wilayah.php`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData)
    }).then(r => r.text()).then(text => {
        try {
            const res = JSON.parse(text);
            if (res.success) {
                alert('✅ ' + res.message); closeModal();
                if (currentFormType === 'provinsi') loadTabelProvinsi();
                if (currentFormType === 'kabupaten') loadTabelKabupaten();
                if (currentFormType === 'kecamatan') loadTabelKecamatan();
            } else alert('❌ ' + res.message);
        } catch(err) { alert('❌ Server Error: ' + text); }
    });
});

async function hapusData(type, id) {
    if (!confirm('Hapus data ini?')) return;
    const res = await fetch(`${API_BASE}hapus_wilayah.php`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type, id }) });
    const data = await res.json();
    if (data.success) {
        alert('🗑️ Dihapus'); 
        if (type === 'provinsi') loadTabelProvinsi();
        if (type === 'kabupaten') loadTabelKabupaten();
        if (type === 'kecamatan') loadTabelKecamatan();
    }
}

document.addEventListener('DOMContentLoaded', checkSession);