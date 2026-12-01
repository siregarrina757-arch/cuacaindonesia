const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const locationBtn = document.getElementById('locationBtn');
const cityName = document.getElementById('cityName');
const weatherTemp = document.getElementById('weatherTemp');
const weatherCondition = document.getElementById('weatherCondition');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');
const rainfall = document.getElementById('rainfall');
const weatherCode = document.getElementById('weatherCode');
const weatherIconBig = document.getElementById('weatherIconBig');
const forecastList = document.getElementById('forecastList');
const historyList = document.getElementById('historyList');
const currentDate = document.getElementById('currentDate');

let currentAdm4 = null;
let currentLocationName = 'Jakarta';
let autoRefreshTimer = null;

// Navigasi Tab
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', e => {
        if (link.dataset.page) {
            e.preventDefault();
            document.querySelectorAll('.page-content').forEach(p => p.classList.remove('active'));
            document.getElementById('page-' + link.dataset.page)?.classList.add('active');
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        }
    });
});

function formatDate(date) {
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const bulan = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    const d = new Date(date);
    return days[d.getDay()] + ', ' + d.getDate() + ' ' + bulan[d.getMonth()] + ' ' + d.getFullYear();
}

async function showWeatherByAdm4(adm4, namaWilayah) {
    currentAdm4 = adm4;
    currentLocationName = namaWilayah;
    
    if (cityName) cityName.textContent = namaWilayah;
    if (currentDate) currentDate.textContent = formatDate(new Date());
    if (typeof showLoading === 'function') showLoading();

    try {
        const raw = await fetchBMKGWeather(adm4);
        const parsed = parseBMKGData(raw);

        if (parsed && parsed.current) {
            const c = parsed.current;
            if (weatherTemp) weatherTemp.innerHTML = c.temp + '<sup>°C</sup>';
            if (weatherCondition) weatherCondition.textContent = c.condition;
            if (humidity) humidity.textContent = c.humidity + '%';
            if (windSpeed) windSpeed.textContent = c.wind;
            if (rainfall) rainfall.textContent = c.rainfall;
            if (weatherCode) weatherCode.textContent = c.code;
            if (weatherIconBig) weatherIconBig.innerHTML = '<i class="fas ' + c.icon + '"></i>';
            updateTimestamp(c.updatedAt, c.isToday);
            if (parsed.forecast) renderForecast(parsed.forecast);
            showNotification('✅ Cuaca ' + namaWilayah + ' dari BMKG', 'success');
        } else {
            useFallback({ capital: namaWilayah, name: namaWilayah });
        }
    } catch (err) {
        console.error(err);
        useFallback({ capital: namaWilayah, name: namaWilayah });
    } finally {
        if (typeof hideLoading === 'function') hideLoading();
    }
}

function updateTimestamp(timeStr, isToday) {
    let info = document.getElementById('updateInfo');
    if (!info) {
        info = document.createElement('div');
        info.id = 'updateInfo';
        info.style.cssText = 'font-size:12px;color:#64748b;margin-top:4px;display:flex;align-items:center;gap:6px;';
        const cityDate = document.getElementById('currentDate');
        if (cityDate && cityDate.parentNode) cityDate.parentNode.insertBefore(info, cityDate.nextSibling);
    }
    info.innerHTML = '<i class="fas fa-clock" style="color:#4A90E2;"></i> ' + (isToday ? 'Diperbarui pukul' : 'Data untuk pukul') + ' <strong>' + timeStr + '</strong> WIB';
}

function useFallback(provinceData) {
    const temp = 26 + Math.floor(Math.random() * 8);
    const conditions = ['Cerah', 'Berawan', 'Cerah Berawan', 'Hujan Ringan'];
    const cond = conditions[Math.floor(Math.random() * conditions.length)];
    const icon = getWeatherIconFromBMKG(cond);
    if (weatherTemp) weatherTemp.innerHTML = temp + '<sup>°C</sup>';
    if (weatherCondition) weatherCondition.textContent = cond;
    if (humidity) humidity.textContent = (70 + Math.floor(Math.random() * 20)) + '%';
    if (windSpeed) windSpeed.textContent = (5 + Math.floor(Math.random() * 15)) + ' km/j';
    if (rainfall) rainfall.textContent = (Math.random() * 5).toFixed(1) + ' mm';
    if (weatherCode) weatherCode.textContent = '801';
    if (weatherIconBig) weatherIconBig.innerHTML = '<i class="fas ' + icon + '"></i>';
    updateTimestamp(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }), true);
    
    const forecast = [];
    const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    for (let i = 0; i < 7; i++) {
        const d = new Date(); d.setDate(d.getDate() + i);
        forecast.push({ day: dayNames[d.getDay()], icon: cond, high: temp + 2, low: temp - 3, rain: '0 mm' });
    }
    renderForecast(forecast);
}

function renderForecast(forecastData) {
    if (!forecastList) return;
    forecastList.innerHTML = '';
    forecastData.forEach(item => {
        const icon = item.icon && item.icon.startsWith('fa-') ? item.icon : getWeatherIconFromBMKG(item.icon);
        forecastList.insertAdjacentHTML('beforeend',
            `<div class="forecast-item"><span class="forecast-day">${item.day}</span><span class="forecast-icon"><i class="fas ${icon}"></i></span><div class="forecast-temps"><span class="forecast-temp-high">${item.high}°</span><span class="forecast-temp-low">${item.low}°</span></div><span class="forecast-rain"><i class="fas fa-droplet"></i> ${item.rain}</span></div>`
        );
    });
}

// PENCARIAN DINAMIS (KE DATABASE)
async function handleSearch() {
    const query = searchInput.value.trim();
    if (!query) return showNotification('Masukkan nama wilayah!', 'warning');

    const originalText = searchBtn.innerHTML;
    searchBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Mencari...';
    searchBtn.disabled = true;

    try {
        const response = await fetch(`api/search_location.php?q=${encodeURIComponent(query)}`);
        const data = await response.json();
        
        if (data && data.length > 0) {
            const lokasi = data[0];
            await showWeatherByAdm4(lokasi.adm4, lokasi.name);
            searchInput.value = lokasi.name;
        } else {
            showNotification(`"${query}" tidak ditemukan`, 'error');
        }
    } catch (err) {
        showNotification('Gagal mencari data ke server', 'error');
    } finally {
        searchBtn.innerHTML = originalText;
        searchBtn.disabled = false;
    }
}

if (searchBtn) searchBtn.addEventListener('click', handleSearch);
if (searchInput) searchInput.addEventListener('keydown', e => { if (e.key === 'Enter') handleSearch(); });
if (locationBtn) locationBtn.addEventListener('click', () => { showWeatherByAdm4('31.71.03.1001', 'Jakarta, DKI Jakarta'); searchInput.value = 'Jakarta'; });

document.addEventListener('DOMContentLoaded', async () => {
    if (typeof loadProvincesFromAPI === 'function') await loadProvincesFromAPI();
    showWeatherByAdm4('31.71.03.1001', 'Jakarta, DKI Jakarta');
    console.log('🚀 WeatherApp siap!');
});