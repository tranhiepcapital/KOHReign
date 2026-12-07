/* ============================================================
 * KOH REIGN — BỘ MÁY MÔ PHỎNG TOÀN SỬ & GIAO DIỆN CHÍNH
 * ============================================================ */
(() => {
  'use strict';

  const DATA = window.KOH_REIGN_DATA;
  const MAP = window.KOH_REIGN_MAP;
  const {
    DO_KHO, PHE_PHAI, VUNG_GOC, NGU_TRUONG, CONG_TRINH, BINH_CHUNG, LOAI_THUYEN,
    CONG_NGHE, BAC_THE_CHE, QUOC_SACH, HANG_HOA, HIEN_TAI_GOC, MOC_DONG_SU,
    SU_KIEN_LICH_SU, SLIDE_MO_DAU
  } = DATA;

  /* 1. TIỆN ÍCH ĐỊNH DẠNG */
  function chuanHoaTimKiem(chuoi) {
    return String(chuoi || '').replace(/Đ/g, 'D').replace(/đ/g, 'd').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }
  function dinhDangSo(n) { return Math.round(n || 0).toLocaleString('vi-VN'); }
  function dinhDangVan(n) {
    const v = (n || 0) / 10000;
    return v >= 100 ? Math.round(v).toLocaleString('vi-VN') : v.toFixed(v < 10 ? 1 : 0).replace('.', ',');
  }
  function dinhDangNgan(n) {
    const v = Math.round(n || 0);
    if (Math.abs(v) >= 1000000) return (v / 1000000).toFixed(2).replace('.', ',') + ' triệu';
    if (Math.abs(v) >= 10000) return (v / 1000).toFixed(1).replace('.', ',') + ' nghìn';
    return v.toLocaleString('vi-VN');
  }
  function dinhDangNam(nam) { return nam < 0 ? `${Math.abs(nam)} TCN` : (nam === 0 ? '1 SCN' : `${nam}`); }
  function dinhDangNgayDayDu(t) { return `ngày ${t.ngay} tháng ${t.thang} năm ${dinhDangNam(t.nam)}`; }
  function gioiHan(v, min, max) { return Math.max(min, Math.min(max, v)); }

  function hienThongBao(noiDung) {
    const wrap = document.getElementById('toast-wrap');
    if (!wrap) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = noiDung;
    wrap.appendChild(el);
    setTimeout(() => el.remove(), 3800);
  }

  /* 2. NHẠC NỀN NGŨ CUNG WEB AUDIO API */
  const AmThanh = {
    bat: false, ctx: null, timer: null,
    tanSo: [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33],
    chuyenDoi() {
      this.bat = !this.bat;
      const btn = document.getElementById('btn-music');
      if (btn) btn.classList.toggle('active', this.bat);
      if (this.bat) {
        if (!this.ctx) {
          const Ctx = window.AudioContext || window.webkitAudioContext;
          if (Ctx) this.ctx = new Ctx();
        }
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
        this.chayNhac();
        hienThongBao('Đã bật nhạc nền ngũ cung.');
      } else {
        if (this.timer) clearInterval(this.timer);
        this.timer = null;
        hienThongBao('Đã tắt nhạc nền.');
      }
    },
    phatNot(freq) {
      if (!this.ctx || !this.bat) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.04, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.35);
      osc.connect(gain); gain.connect(this.ctx.destination);
      osc.start(now); osc.stop(now + 1.4);
    },
    chayNhac() {
      if (this.timer) clearInterval(this.timer);
      this.timer = setInterval(() => {
        if (!this.bat) return;
        this.phatNot(this.tanSo[Math.floor(Math.random() * this.tanSo.length)]);
      }, 1150);
    }
  };

  /* 3. TÀI KHOẢN, PHIÊN ĐĂNG NHẬP & LƯU TRỮ (localStorage) */
  const KHOA_LUU_AUTO_MAC_DINH = 'koh_reign_auto_v2';
  const KHOA_LUU_TAY_MAC_DINH = 'koh_reign_slot_v2_';
  const KHOA_TAI_KHOAN = 'koh_reign_accounts_v1';
  const KHOA_PHIEN = 'koh_reign_session_v1';

  let taiKhoanHienTai = null;
  let state = null;
  let dangChay = false;
  let tocDo = 4;
  let tabPhai = 'vung';
  let vungDangChon = 'songhong';
  let chonDoKhoTam = 'thuong';
  let vongLapTimer = null;
  let advisorDismissedId = null;

  function docDanhSachTaiKhoan() {
    try { const raw = localStorage.getItem(KHOA_TAI_KHOAN); return raw ? JSON.parse(raw) : {}; } catch (e) { return {}; }
  }
  function luuDanhSachTaiKhoan(ds) {
    try { localStorage.setItem(KHOA_TAI_KHOAN, JSON.stringify(ds)); } catch (e) {}
  }
  async function bamMatKhau(matKhau, muoi) {
    const chuoi = `${muoi}::koh_reign::${matKhau}`;
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      try {
        const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(chuoi));
        return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
      } catch (e) {}
    }
    let h = 2166136261;
    for (let i = 0; i < chuoi.length; i++) { h ^= chuoi.charCodeAt(i); h = Math.imul(h, 16777619); }
    return 'fb_' + (h >>> 0).toString(16);
  }
  function layKhoaAuto() { return taiKhoanHienTai ? `koh_reign_auto_u_${taiKhoanHienTai.username}` : KHOA_LUU_AUTO_MAC_DINH; }
  function layKhoaSlot(soO) { return taiKhoanHienTai ? `koh_reign_slot_u_${taiKhoanHienTai.username}_${soO}` : `${KHOA_LUU_TAY_MAC_DINH}${soO}`; }

  function khoiPhucPhienDangNhap() {
    try {
      const raw = localStorage.getItem(KHOA_PHIEN);
      if (!raw) return null;
      const phien = JSON.parse(raw);
      const ds = docDanhSachTaiKhoan();
      if (phien && phien.username && ds[phien.username]) { taiKhoanHienTai = ds[phien.username]; return taiKhoanHienTai; }
    } catch (e) {}
    return null;
  }

  function luuTuDong() {
    if (!state) return;
    state.luuLuc = new Date().toLocaleString('vi-VN');
    state.taiKhoan = taiKhoanHienTai ? taiKhoanHienTai.username : 'guest';
    try { localStorage.setItem(layKhoaAuto(), JSON.stringify(state)); } catch (e) {}
  }
  function luuVaoO(soO) {
    if (!state) return;
    state.luuLuc = new Date().toLocaleString('vi-VN');
    state.taiKhoan = taiKhoanHienTai ? taiKhoanHienTai.username : 'guest';
    try { localStorage.setItem(layKhoaSlot(soO), JSON.stringify(state)); hienThongBao(`Đã lưu ván vào Ô ${soO}.`); }
    catch (e) { hienThongBao('Không thể lưu vào trình duyệt.'); }
  }
  function taiTuKhoa(khoa) {
    try { const raw = localStorage.getItem(khoa); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }

  /* 4. KHỞI TẠO TRẠNG THÁI MỚI (V2 ĐẦY ĐỦ TÍNH NĂNG KIẾN TẠO SỬ) */
  const THANH_TUU = [
    { id: 'ach_thang1', ten: 'Khởi đầu vận nước', moTa: 'Trải qua tháng đầu tiên trị vì.', diem: 50, ktra: s => s.ngayDaChay >= 30 },
    { id: 'ach_xay1', ten: 'Kiến thiết non sông', moTa: 'Hoàn thành công trình đầu tiên.', diem: 50, ktra: s => s.thongKe.congTrinhDaXay >= 1 },
    { id: 'ach_nc1', ten: 'Khai mở trí tuệ', moTa: 'Hoàn thành nghiên cứu công nghệ đầu tiên.', diem: 50, ktra: s => s.congNgheDaXong.length >= 1 },
    { id: 'ach_biendao', ten: 'Chủ quyền Hoàng Sa – Trường Sa', moTa: 'Khai phá và giữ vững cả Hoàng Sa lẫn Trường Sa.', diem: 100, ktra: s => s.vung.some(v => v.id === 'hoangsa' && v.chu === 'ta') && s.vung.some(v => v.id === 'truongsa' && v.chu === 'ta') },
    { id: 'ach_vung13', ten: 'Non sông liền một dải', moTa: 'Kiểm soát từ 13 vùng đất trở lên.', diem: 80, ktra: s => demVungCuaTa(s) >= 13 },
    { id: 'ach_ngutruong', ten: 'Làm chủ Biển Đông', moTa: 'Có thuyền đánh cá hoạt động tại từ 3 Ngư trường trở lên.', diem: 60, ktra: s => Object.values(s.nguTruong || {}).filter(n => n > 0).length >= 3 },
    { id: 'ach_quan20k', ten: 'Hùng binh vạn chúng', moTa: 'Tổng quân số đạt 20.000 người.', diem: 60, ktra: s => tongQuanCuaTa(s) >= 20000 },
    { id: 'ach_dan1m', ten: 'Dân giàu nước mạnh', moTa: 'Tổng dân số đạt 1.000.000 người.', diem: 70, ktra: s => tongDanCuaTa(s) >= 1000000 },
    { id: 'ach_hientai3', ten: 'Triều đình tụ nghĩa', moTa: 'Bổ nhiệm đủ 3 ghế trọng thần.', diem: 50, ktra: s => Object.values(s.trieuDinh).filter(Boolean).length >= 3 },
    { id: 'ach_mattham', ten: 'Thiên la địa võng', moTa: 'Thiết lập mạng lưới mật thám tại nước láng giềng.', diem: 50, ktra: s => Object.values(s.ngoaiGiao || {}).some(ng => (ng.matTham || 0) >= 30) },
    { id: 'ach_chuhau', ten: 'Thiên triều phương Nam', moTa: 'Thu phục ít nhất 1 nước làm Chư hầu.', diem: 90, ktra: s => Object.values(s.ngoaiGiao || {}).some(ng => ng.chuHau) },
    { id: 'ach_thangtran', ten: 'Bách chiến bách thắng', moTa: 'Giành chiến thắng trận đầu tiên.', diem: 50, ktra: s => s.thongKe.tranThang >= 1 }
  ];

  function taoTrangThaiMoi(maDoKho) {
    const dk = DO_KHO[maDoKho] || DO_KHO.thuong;
    const vung = VUNG_GOC.map(v => {
      const laMay = v.chu !== 'ta' && v.chu !== 'trong';
      const ctMap = {};
      Object.entries(v.congTrinh || {}).forEach(([k, val]) => { ctMap[k] = val; });
      const dan = Math.round(v.dan * (laMay ? dk.danMay : 1));
      const don = Math.round(v.don * (laMay ? dk.donMay : 1));
      const tranLinh = Math.min(Math.round(dan * 0.1), 2000 + (ctMap.trailinh || 0) * 3000);
      return {
        ...v,
        dan, don,
        congTrinh: ctMap,
        sucChua: Math.round(dan * 1.45) + (ctMap.nhadan || 0) * 18000,
        nguonLinh: tranLinh,
        tranLinh,
        quyThuan: 100
      };
    });

    const ngoaiGiao = {};
    Object.values(PHE_PHAI).forEach(p => {
      if (!p.laTa && p.ma !== 'trong') {
        ngoaiGiao[p.ma] = { quanHe: p.quanHe || 0, hieuChien: 0, chienTranh: false, thongThuong: false, chuHau: false, matTham: 0, dinhChienDen: 0 };
      }
    });

    const hangKho = {};
    HANG_HOA.forEach(h => { hangKho[h.id] = h.moSan ? 10 : 0; });

    const nguTruong = {};
    NGU_TRUONG.forEach(nt => { nguTruong[nt.id] = 0; });

    return {
      phienBan: 2,
      batDauLuc: new Date().toLocaleString('vi-VN'),
      luuLuc: new Date().toLocaleString('vi-VN'),
      doKho: dk.ma,
      quocHieu: 'Văn Lang',
      quanChu: 'Hùng Vương thứ 1',
      trieuDai: 'HỒNG BÀNG – VĂN LANG',
      lechSu: 0,
      thoiGian: { ngay: 1, thang: 1, nam: -700 },
      ngayDaChay: 0,
      taiNguyen: { quan: 80000, luong: 204000, go: 4266, khoang: 320, thuongLo: 0, thuongLoToiDa: 4, danPhu: 1000 },
      binhChung: { bo: 2800, cung: 1400, ky: 800, tuong: 0 },
      haiQuan: { thuyenca: 2, thuyennho: 1, thuyentrung: 0, thuyenlon: 0 },
      nguTruong,
      chiSo: { longDan: 55, quanLuc: 35, kinhTe: 35, vanHien: 40, docLap: 70 },
      deltaNam: { longDan: 1.5, quanLuc: 0.4, kinhTe: 0.6, vanHien: 0.8, docLap: 0.0, dan: 0, quan: 0, nganKho: 0, luong: 0, go: 0 },
      lichSuChiSo: {
        dan: [390000, 394000, 397000, 400000],
        quan: [4800, 4900, 4950, 5000],
        nganKho: [76000, 78000, 79000, 80000],
        luong: [195000, 198000, 201000, 204000],
        go: [4100, 4150, 4210, 4266]
      },
      chinhQuyen: { bacTheChe: 1, quocSach: 'khuyennong', thueSuat: 18, phe: { tonThat: 55, vanThan: 50, voTuong: 50 } },
      trieuDinh: { lachau: null, lactuong: null, quanlang: null },
      hienTaiDaChieu: [],
      phuChinh: false,
      daThamBao: [],
      vung, ngoaiGiao, hangKho,
      hangDaMo: HANG_HOA.filter(h => h.moSan).map(h => h.id),
      congNgheDaXong: [],
      nghienCuuDangChay: null,
      hangChoXay: [],
      hangChoThuyen: [],
      suKienDaHien: [],
      thanhTuu: [],
      bienNien: [{ ngay: 'ngày 1 tháng 1 năm 700 TCN', noiDung: 'Khởi dựng quốc hiệu Văn Lang dưới thời Hùng Vương thứ 1. Bảy vùng đồng bằng và núi rừng hội tụ.' }],
      chienBao: [],
      thongKe: { congTrinhDaXay: 0, tranThang: 0, tranThua: 0 }
    };
  }

  function demVungCuaTa(s = state) { return s.vung.filter(v => v.chu === 'ta').length; }
  function tongDanCuaTa(s = state) { return s.vung.filter(v => v.chu === 'ta').reduce((a, b) => a + b.dan, 0); }
  function tongQuanCuaTa(s = state) { return s.vung.filter(v => v.chu === 'ta').reduce((a, b) => a + b.don, 0); }
  function tongDienTichCuaTa(s = state) { return s.vung.filter(v => v.chu === 'ta').reduce((a, b) => a + b.dienTich, 0); }
  function demNuocDaiLienMinh(s = state) {
    return Object.values(s.ngoaiGiao || {}).filter(ng => !ng.chuHau && (ng.hieuChien || 0) >= 50).length;
  }

  function tinhThuongTongHop() {
    const t = { thue: 1, luong: 1, tocDoNC: 1, sucDanh: 1, giamLuongQuan: 0, giamKhaiPha: 0, haiQuan: 1, nguTruong: 1, oQuyThuan: 2, tocDoQuyThuan: 1, giamHieuChien: 1 };
    state.congNgheDaXong.forEach(id => {
      const cn = CONG_NGHE.find(x => x.id === id);
      if (!cn || !cn.tacDung) return;
      if (cn.tacDung.heSoThue) t.thue += cn.tacDung.heSoThue;
      if (cn.tacDung.heSoLuong) t.luong += cn.tacDung.heSoLuong;
      if (cn.tacDung.tocDoNC) t.tocDoNC += cn.tacDung.tocDoNC;
      if (cn.tacDung.sucDanh) t.sucDanh += cn.tacDung.sucDanh;
      if (cn.tacDung.giamLuongQuan) t.giamLuongQuan += cn.tacDung.giamLuongQuan;
      if (cn.tacDung.giamKhaiPha) t.giamKhaiPha += cn.tacDung.giamKhaiPha;
      if (cn.tacDung.haiQuan) t.haiQuan += cn.tacDung.haiQuan;
      if (cn.tacDung.nguTruong) t.nguTruong += cn.tacDung.nguTruong;
      if (cn.tacDung.oQuyThuan) t.oQuyThuan += cn.tacDung.oQuyThuan;
      if (cn.tacDung.tocDoQuyThuan) t.tocDoQuyThuan += cn.tacDung.tocDoQuyThuan;
      if (cn.tacDung.giamHieuChien) t.giamHieuChien *= cn.tacDung.giamHieuChien;
    });
    Object.values(state.trieuDinh).forEach(nvId => {
      const nv = HIEN_TAI_GOC.find(x => x.id === nvId);
      if (!nv || !nv.tacDung) return;
      if (nv.tacDung.thue) t.thue += nv.tacDung.thue;
      if (nv.tacDung.luong) t.luong += nv.tacDung.luong;
      if (nv.tacDung.nc) t.tocDoNC += nv.tacDung.nc;
      if (nv.tacDung.sucDanh) t.sucDanh += nv.tacDung.sucDanh;
    });
    if (state.chinhQuyen.quocSach === 'khuyennong') t.luong += 0.15;
    if (state.chinhQuyen.quocSach === 'cuongbinh') t.sucDanh += 0.15;
    if (state.chinhQuyen.quocSach === 'thongthuong') t.nguTruong += 0.2;
    if (state.chinhQuyen.quocSach === 'hoahieu') t.giamHieuChien *= 1.4;
    if (state.chinhQuyen.quocSach === 'khaipha') { t.giamKhaiPha += 0.25; t.tocDoQuyThuan += 0.25; }
    return t;
  }

  function tinhThuChiThang() {
    const t = tinhThuongTongHop();
    let thuQuan = 0, thuLuong = 0, thuGo = 0, thuKhoang = 2, tlMax = 4;
    state.vung.forEach(v => {
      if (v.chu !== 'ta') return;
      const heSoQT = (v.quyThuan ?? 100) < 100 ? 0.25 : 1.0;
      thuQuan += (v.dan / 1000) * (state.chinhQuyen.thueSuat * 0.48) * t.thue * heSoQT;
      thuLuong += (v.dan * 0.045) * t.luong * heSoQT;
      thuGo += v.goNgay * 30 * heSoQT;
      if (v.moTaiNguyen) thuKhoang += 2;
      Object.entries(v.congTrinh || {}).forEach(([ctId, cap]) => {
        if (!cap) return;
        const ct = CONG_TRINH.find(x => x.id === ctId);
        if (!ct) return;
        if (ct.tacDung.luong) thuLuong += ct.tacDung.luong * cap * t.luong;
        if (ct.tacDung.goNgay) thuGo += ct.tacDung.goNgay * 30 * cap;
        if (ct.tacDung.quanThang) thuQuan += ct.tacDung.quanThang * cap;
        if (ct.tacDung.khoang) thuKhoang += ct.tacDung.khoang * cap;
        if (ct.tacDung.thuongLo) tlMax += ct.tacDung.thuongLo * cap;
      });
    });

    // Thu từ thương lộ, ngư trường & triều cống chư hầu
    thuQuan += state.taiNguyen.thuongLo * Math.round(850 * (state.chinhQuyen.quocSach === 'thongthuong' ? 1.2 : 1));
    NGU_TRUONG.forEach(nt => {
      const soThuyen = (state.nguTruong && state.nguTruong[nt.id]) || 0;
      if (soThuyen > 0) thuQuan += soThuyen * nt.thuThang * t.nguTruong;
    });
    Object.values(state.ngoaiGiao || {}).forEach(ng => {
      if (ng.chuHau) thuQuan += 2400;
    });

    state.taiNguyen.thuongLoToiDa = tlMax;
    const tongQuan = tongQuanCuaTa();
    const chiQuan = Math.round(tongQuan * 0.52 * (1 - t.giamLuongQuan) + ((state.haiQuan?.thuyennho || 0) * 120 + (state.haiQuan?.thuyentrung || 0) * 320 + (state.haiQuan?.thuyenlon || 0) * 750));
    const chiLuong = Math.round(tongQuan * 1.15 * (1 - t.giamLuongQuan));
    return {
      quanRong: Math.round(thuQuan - chiQuan),
      luongRong: Math.round(thuLuong - chiLuong),
      goRong: Math.round(thuGo),
      khoangRong: Math.round(thuKhoang)
    };
  }

  /* 5. BỘ MÁY MÔ PHỎNG THEO NGÀY */
  function ghiBienNien(noiDung) {
    state.bienNien.unshift({ ngay: dinhDangNgayDayDu(state.thoiGian), noiDung });
    if (state.bienNien.length > 140) state.bienNien.pop();
  }

  function kiemTraThanhTuu() {
    THANH_TUU.forEach(a => {
      if (!state.thanhTuu.includes(a.id) && a.ktra(state)) {
        state.thanhTuu.push(a.id);
        hienThongBao(`🏆 Đạt thành tựu: ${a.ten} (+${a.diem}đ)`);
      }
    });
  }

  function chayMotNgay(imLang = false) {
    if (!state) return;
    state.ngayDaChay += 1;
    state.thoiGian.ngay += 1;

    // 1. Tiến độ xây dựng công trình
    for (let i = state.hangChoXay.length - 1; i >= 0; i--) {
      const item = state.hangChoXay[i];
      item.conLai -= 1;
      if (item.conLai <= 0) {
        const v = state.vung.find(x => x.id === item.vungId);
        const ct = CONG_TRINH.find(x => x.id === item.ctId);
        if (v && ct) {
          v.congTrinh[ct.id] = (v.congTrinh[ct.id] || 0) + 1;
          if (ct.tacDung.sucChua) v.sucChua += ct.tacDung.sucChua;
          if (ct.tacDung.tranLinh) v.tranLinh += ct.tacDung.tranLinh;
          if (ct.tacDung.ld) { v.longDan = gioiHan(v.longDan + ct.tacDung.ld, 0, 100); state.chiSo.longDan = gioiHan(state.chiSo.longDan + 1, 0, 100); }
          if (ct.tacDung.ql) state.chiSo.quanLuc = gioiHan(state.chiSo.quanLuc + ct.tacDung.ql, 0, 100);
          if (ct.tacDung.kt) state.chiSo.kinhTe = gioiHan(state.chiSo.kinhTe + ct.tacDung.kt, 0, 100);
          if (ct.tacDung.vh) state.chiSo.vanHien = gioiHan(state.chiSo.vanHien + ct.tacDung.vh, 0, 100);
          if (ct.tacDung.dl) state.chiSo.docLap = gioiHan(state.chiSo.docLap + ct.tacDung.dl, 0, 100);
          state.thongKe.congTrinhDaXay += 1;
          ghiBienNien(`Hoàn thành ${ct.ten} cấp ${v.congTrinh[ct.id]} tại ${v.ten}.`);
          if (!imLang) hienThongBao(`🏗️ Hoàn thành ${ct.ten} cấp ${v.congTrinh[ct.id]} tại ${v.ten}!`);
        }
        state.hangChoXay.splice(i, 1);
      }
    }

    // 2. Tiến độ đóng thuyền
    for (let i = (state.hangChoThuyen || []).length - 1; i >= 0; i--) {
      const th = state.hangChoThuyen[i];
      th.conLai -= 1;
      if (th.conLai <= 0) {
        state.haiQuan[th.loaiId] = (state.haiQuan[th.loaiId] || 0) + 1;
        const lt = LOAI_THUYEN.find(x => x.id === th.loaiId);
        if (!imLang && lt) hienThongBao(`⚓ Hạ thủy thành công ${lt.ten}!`);
        state.hangChoThuyen.splice(i, 1);
      }
    }

    // 3. Tiến độ nghiên cứu
    if (state.nghienCuuDangChay) {
      const t = tinhThuongTongHop();
      state.nghienCuuDangChay.conLai -= t.tocDoNC;
      if (state.nghienCuuDangChay.conLai <= 0) {
        const cn = CONG_NGHE.find(x => x.id === state.nghienCuuDangChay.id);
        if (cn) {
          state.congNgheDaXong.push(cn.id);
          if (cn.tacDung && cn.tacDung.moHang && !state.hangDaMo.includes(cn.tacDung.moHang)) state.hangDaMo.push(cn.tacDung.moHang);
          state.chiSo.vanHien = gioiHan(state.chiSo.vanHien + 2, 0, 100);
          ghiBienNien(`Hoàn thành nghiên cứu công nghệ: ${cn.ten}.`);
          if (!imLang) hienThongBao(`🔬 Đã hoàn thành nghiên cứu: ${cn.ten}!`);
        }
        state.nghienCuuDangChay = null;
      }
    }

    // 4. Kết thúc tháng (30 ngày)
    if (state.thoiGian.ngay > 30) {
      state.thoiGian.ngay = 1;
      state.thoiGian.thang += 1;

      const tc = tinhThuChiThang();
      const t = tinhThuongTongHop();
      state.taiNguyen.quan = Math.max(0, state.taiNguyen.quan + tc.quanRong);
      state.taiNguyen.luong = Math.max(0, state.taiNguyen.luong + tc.luongRong);
      state.taiNguyen.go = Math.max(0, state.taiNguyen.go + tc.goRong);
      state.taiNguyen.khoang = Math.max(0, state.taiNguyen.khoang + tc.khoangRong);

      let tangDanTong = 0;
      let oQT = t.oQuyThuan;
      state.vung.forEach(v => {
        if (v.chu === 'ta') {
          const tangDan = state.taiNguyen.luong > 0 ? Math.round(v.dan * 0.0024) : -Math.round(v.dan * 0.001);
          v.dan = gioiHan(v.dan + tangDan, 5000, v.sucChua);
          tangDanTong += tangDan;
          // Đồn trú miễn phí hồi phục dần tới 3000 + thành lũy
          const tranMienPhi = 3000 + (v.congTrinh.thanhluy || 0) * 500;
          if (v.don < tranMienPhi && state.taiNguyen.luong > 10000) {
            v.don += Math.min(35, tranMienPhi - v.don);
          }
          // Hồi nguồn lính vùng
          const hoiLinh = 80 + (v.congTrinh.doanhtrai || 0) * 60 + (v.congTrinh.trailinh || 0) * 90;
          v.nguonLinh = Math.min(v.tranLinh, v.nguonLinh + hoiLinh);
          // Tiến độ Quy thuận (vùng mới chiếm)
          if ((v.quyThuan ?? 100) < 100 && oQT > 0) {
            oQT -= 1;
            v.quyThuan = Math.min(100, (v.quyThuan || 0) + 1.8 * t.tocDoQuyThuan);
            if (v.quyThuan >= 100 && !imLang) hienThongBao(`🕊️ Vùng ${v.ten} đã hoàn toàn quy thuận!`);
          }
        }
      });

      // Cập nhật biến động năm để hiển thị trên bảng trái
      state.deltaNam = {
        longDan: state.chinhQuyen.thueSuat > 25 ? -1.2 : (state.chinhQuyen.quocSach === 'khuyennong' ? 2.4 : 0.8),
        quanLuc: (state.chinhQuyen.quocSach === 'cuongbinh' ? 1.2 : 0.3),
        kinhTe: tc.quanRong > 0 ? 1.1 : -0.8,
        vanHien: state.nghienCuuDangChay ? 1.6 : 0.4,
        docLap: demNuocDaiLienMinh() >= 2 ? -0.6 : 0.2,
        dan: tangDanTong * 12,
        quan: 0,
        nganKho: tc.quanRong * 12,
        luong: tc.luongRong * 12,
        go: tc.goRong * 12
      };

      // Ghi lịch sử Sparkline
      const pushHist = (arr, val) => { arr.push(val); if (arr.length > 14) arr.shift(); };
      pushHist(state.lichSuChiSo.dan, tongDanCuaTa());
      pushHist(state.lichSuChiSo.quan, tongQuanCuaTa());
      pushHist(state.lichSuChiSo.nganKho, state.taiNguyen.quan);
      pushHist(state.lichSuChiSo.luong, state.taiNguyen.luong);
      pushHist(state.lichSuChiSo.go, state.taiNguyen.go);

      if (state.phuChinh) chayPhuChinhTuDong();

      // Kết thúc năm
      if (state.thoiGian.thang > 12) {
        state.thoiGian.thang = 1;
        state.thoiGian.nam += 1;
        if (state.thoiGian.nam === 0) state.thoiGian.nam = 1;

        // Giảm dần điểm hiếu chiến hằng năm
        Object.values(state.ngoaiGiao || {}).forEach(ng => {
          if (ng.hieuChien > 0) ng.hieuChien = Math.max(0, Math.round(ng.hieuChien - 3 * t.giamHieuChien));
        });

        // Kiểm tra sự kiện lịch sử
        const ev = SU_KIEN_LICH_SU.find(e => !state.suKienDaHien.includes(e.id) && state.thoiGian.nam >= e.namMin);
        if (ev && !imLang) {
          state.suKienDaHien.push(ev.id);
          tamDung();
          moHopThoaiSuKien(ev);
        }
      }

      kiemTraThanhTuu();
      luuTuDong();
    }

    if (!imLang) capNhatToanBoUI();
  }

  function chayPhuChinhTuDong() {
    if (!state.nghienCuuDangChay) {
      const tiepTheo = CONG_NGHE.find(c => !state.congNgheDaXong.includes(c.id) && (!c.can || state.congNgheDaXong.includes(c.can)));
      if (tiepTheo && state.taiNguyen.quan >= tiepTheo.quan * 1.4 && state.taiNguyen.luong >= tiepTheo.luong * 1.8) {
        batDauNghienCuu(tiepTheo.id, true);
      }
    }
    if (state.hangChoXay.length < 2 && state.taiNguyen.quan > 45000 && state.taiNguyen.go > 450) {
      const v = state.vung.find(x => x.chu === 'ta' && (x.quyThuan ?? 100) >= 100);
      if (v) batDauXayCongTrinh(v.id, Math.random() > 0.5 ? 'ruongde' : 'nhadan', true);
    }
  }

  /* 6. HÀNH ĐỘNG GAMEPLAY (XÂY DỰNG, QUÂN SỰ, NGOẠI GIAO, MẬT THÁM, HẢI QUÂN) */
  function batDauXayCongTrinh(vungId, ctId, imLang = false) {
    const v = state.vung.find(x => x.id === vungId);
    const ct = CONG_TRINH.find(x => x.id === ctId);
    if (!v || !ct || v.chu !== 'ta') return;
    if ((v.quyThuan ?? 100) < 100) return !imLang && hienThongBao('Vùng đang quy thuận, chưa thể xây công trình.');
    const capHienTai = v.congTrinh[ct.id] || 0;
    if (capHienTai >= ct.capToiDa) return !imLang && hienThongBao(`${ct.ten} tại ${v.ten} đã đạt cấp tối đa.`);
    const phiQuan = Math.round(ct.quan * (1 + capHienTai * 0.55));
    const phiGo = Math.round(ct.go * (1 + capHienTai * 0.45));
    if (state.taiNguyen.quan < phiQuan || state.taiNguyen.go < phiGo) {
      return !imLang && hienThongBao(`Cần ${dinhDangSo(phiQuan)} quan và ${phiGo} gỗ.`);
    }
    state.taiNguyen.quan -= phiQuan;
    state.taiNguyen.go -= phiGo;
    const tongNgay = ct.ngay * (capHienTai + 1);
    state.hangChoXay.push({ vungId: v.id, ctId: ct.id, tenVung: v.ten, tenCT: ct.ten, capMoi: capHienTai + 1, conLai: tongNgay, tongNgay });
    if (!imLang) { hienThongBao(`Khởi công ${ct.ten} cấp ${capHienTai + 1} tại ${v.ten} (${tongNgay} ngày).`); capNhatToanBoUI(); luuTuDong(); }
  }

  function batDauNghienCuu(cnId, imLang = false) {
    if (state.nghienCuuDangChay) return !imLang && hienThongBao('Đang có một công nghệ đang nghiên cứu.');
    const cn = CONG_NGHE.find(x => x.id === cnId);
    if (!cn || state.congNgheDaXong.includes(cn.id)) return;
    if (cn.can && !state.congNgheDaXong.includes(cn.can)) return !imLang && hienThongBao('Cần hoàn thành công nghệ tiền đề.');
    if (state.taiNguyen.quan < cn.quan || state.taiNguyen.luong < cn.luong) return !imLang && hienThongBao('Chưa đủ ngân khố hoặc lương thực.');
    state.taiNguyen.quan -= cn.quan;
    state.taiNguyen.luong -= cn.luong;
    state.nghienCuuDangChay = { id: cn.id, ten: cn.ten, conLai: cn.ngay, tongNgay: cn.ngay };
    if (!imLang) { hienThongBao(`Bắt đầu nghiên cứu ${cn.ten}.`); capNhatToanBoUI(); luuTuDong(); }
  }

  function chieuQuanTheoChung(vungId, chungId) {
    const v = state.vung.find(x => x.id === vungId);
    const bc = BINH_CHUNG.find(x => x.id === chungId);
    if (!v || !bc || v.chu !== 'ta') return;
    if ((v.quyThuan ?? 100) < 100) return hienThongBao('Vùng đang quy thuận, chưa thể chiêu quân.');
    if (bc.canCongTrinh && !(v.congTrinh[bc.canCongTrinh] > 0)) return hienThongBao(`Cần xây ${bc.canCongTrinh === 'chuongvoi' ? 'Chuồng voi' : bc.canCongTrinh} tại ${v.ten}.`);
    if (v.nguonLinh < bc.sl) return hienThongBao(`Nguồn lính tại ${v.ten} chỉ còn ${dinhDangSo(v.nguonLinh)}. Hãy xây thêm Trại lính.`);
    const giam = (v.congTrinh.trailinh || 0) * 0.08;
    const phiQuan = Math.round(bc.quan * (1 - Math.min(0.4, giam)));
    if (state.taiNguyen.quan < phiQuan || state.taiNguyen.luong < bc.luong || state.taiNguyen.go < bc.go) {
      return hienThongBao(`Cần ${dinhDangSo(phiQuan)} quan, ${dinhDangSo(bc.luong)} lương và ${bc.go} gỗ.`);
    }
    state.taiNguyen.quan -= phiQuan;
    state.taiNguyen.luong -= bc.luong;
    state.taiNguyen.go -= bc.go;
    v.nguonLinh -= bc.sl;
    v.don += bc.sl;
    state.binhChung[bc.id] = (state.binhChung[bc.id] || 0) + bc.sl;
    hienThongBao(`Đã chiêu ${dinhDangSo(bc.sl)} ${bc.ten} tại ${v.ten}!`);
    capNhatToanBoUI();
    luuTuDong();
  }

  function chieuDuDoiHinh(vungId) {
    chieuQuanTheoChung(vungId, 'bo');
    chieuQuanTheoChung(vungId, 'cung');
    chieuQuanTheoChung(vungId, 'ky');
  }

  function khaiPhaVung(vungId) {
    const v = state.vung.find(x => x.id === vungId);
    if (!v || v.chu !== 'trong') return;
    if (v.laDao) {
      const coBen = state.vung.some(x => x.chu === 'ta' && (x.congTrinh.benthuyen || 0) > 0);
      if (!coBen) return hienThongBao('Cần xây Bến thuyền tại vùng duyên hải trước khi ra khai phá Hoàng Sa / Trường Sa.');
    } else {
      const giapTa = v.giap.some(id => state.vung.find(x => x.id === id)?.chu === 'ta');
      if (!giapTa) return hienThongBao('Chỉ có thể khai phá vùng đất hoang giáp ranh lãnh thổ ta.');
    }
    const t = tinhThuongTongHop();
    const phiQuan = Math.round(8000 * (1 - t.giamKhaiPha));
    const phiLuong = Math.round(12000 * (1 - t.giamKhaiPha));
    if (state.taiNguyen.quan < phiQuan || state.taiNguyen.luong < phiLuong) return hienThongBao(`Cần ${dinhDangSo(phiQuan)} quan và ${dinhDangSo(phiLuong)} lương.`);
    state.taiNguyen.quan -= phiQuan;
    state.taiNguyen.luong -= phiLuong;
    v.chu = 'ta';
    v.don = 450;
    v.quyThuan = 100;
    ghiBienNien(`Khai phá và sáp nhập vùng ${v.ten} vào bản đồ nước ta.`);
    hienThongBao(`🌾 Khai phá thành công ${v.ten}!`);
    kiemTraThanhTuu();
    capNhatToanBoUI();
    luuTuDong();
  }

  function thamBaoVung(vungId) {
    const v = state.vung.find(x => x.id === vungId);
    if (!v) return;
    if (state.taiNguyen.quan < 1000) return hienThongBao('Cần 1.000 quan để cử thám báo.');
    state.taiNguyen.quan -= 1000;
    if (!state.daThamBao.includes(v.id)) state.daThamBao.push(v.id);
    hienThongBao(`🔭 Thám báo đã trinh sát rõ tình hình tại ${v.ten}!`);
    capNhatToanBoUI();
    luuTuDong();
  }

  function tuyenChien(pheMa) {
    const ng = state.ngoaiGiao[pheMa];
    const p = PHE_PHAI[pheMa];
    if (!ng || !p || ng.chienTranh) return;
    ng.chienTranh = true;
    ng.chuHau = false;
    ng.thongThuong = false;
    ng.quanHe = gioiHan(ng.quanHe - 40, -100, 100);
    ng.hieuChien = Math.min(100, (ng.hieuChien || 0) + 15);
    state.lechSu += 1;
    ghiBienNien(`Ban hịch Tuyên chiến với ${p.ten}!`);
    hienThongBao(`⚔️ Đã chính thức Tuyên chiến với ${p.ten}!`);
    capNhatToanBoUI();
    luuTuDong();
  }

  function tienDanhVung(vungId) {
    const dich = state.vung.find(x => x.id === vungId);
    if (!dich || dich.chu === 'ta' || dich.chu === 'trong') return;
    const ng = state.ngoaiGiao[dich.chu];
    if (ng && !ng.chienTranh) {
      return hienThongBao(`Đang hòa bình với ${PHE_PHAI[dich.chu].ten}. Hãy bấm "Tuyên chiến" trước khi xuất binh!`);
    }
    const vungXuatQuan = state.vung.filter(v => v.chu === 'ta' && (v.giap.includes(dich.id) || (dich.coBien && v.coBien && (state.haiQuan?.thuyentrung || 0) + (state.haiQuan?.thuyenlon || 0) > 0)));
    if (!vungXuatQuan.length) return hienThongBao('Không có vùng giáp ranh (hoặc chiến thuyền đổ bộ) để tiến đánh.');

    const quanTa = vungXuatQuan.reduce((a, b) => a + Math.floor(b.don * 0.7), 0);
    if (quanTa < 500) return hienThongBao('Lực lượng xuất kích quá mỏng (<500 quân). Hãy chiêu quân thêm.');

    // Kiểm tra hậu cần Dân phu nếu xuất binh > 5000
    let heSoHauCan = 1.0;
    if (quanTa > 5000 && (state.taiNguyen.danPhu || 0) < Math.floor(quanTa / 5)) {
      heSoHauCan = 0.85;
      hienThongBao('⚠️ Thiếu Dân phu hậu cần cho đại quân >5.000 người (-15% sức đánh).');
    }

    const t = tinhThuongTongHop();
    // Thưởng phối hợp 3 binh chủng (Bộ - Cung - Kỵ)
    const bc = state.binhChung || {};
    const phoiHop = (bc.bo > 300 && bc.cung > 200 && bc.ky > 200) ? 1.15 : 1.0;
    const sucTa = quanTa * t.sucDanh * phoiHop * heSoHauCan * (0.9 + Math.random() * 0.25);
    const danBinhDich = Math.round(dich.dan * 0.008);
    const sucDich = (dich.don + danBinhDich) * (1 + (dich.congTrinh.thanhluy || 0) * 0.25) * (0.9 + Math.random() * 0.2);

    const tenDich = PHE_PHAI[dich.chu]?.ten || dich.chu;
    if (sucTa >= sucDich) {
      const tonThatTa = Math.round(quanTa * 0.24);
      vungXuatQuan.forEach(v => { v.don = Math.max(250, v.don - Math.round(tonThatTa / vungXuatQuan.length)); });
      const chuCu = dich.chu;
      dich.chu = 'ta';
      dich.don = Math.max(600, Math.round(quanTa * 0.45));
      dich.quyThuan = dich.lichSuViet ? 60 : 20; // Vùng mới chiếm phải Quy thuận
      state.thongKe.tranThang += 1;
      state.lechSu += 2;

      // Tính Điểm hiếu chiến (Belligerence)
      const dk = DO_KHO[state.doKho];
      const tangHC = Math.round((dich.lichSuViet ? 18 : 30) * dk.heSoHieuChien);
      if (state.ngoaiGiao[chuCu]) state.ngoaiGiao[chuCu].hieuChien = Math.min(100, (state.ngoaiGiao[chuCu].hieuChien || 0) + tangHC);
      if (!dich.lichSuViet) {
        Object.entries(state.ngoaiGiao).forEach(([ma, o]) => {
          if (ma !== chuCu && !o.chuHau) o.hieuChien = Math.min(100, (o.hieuChien || 0) + Math.round(tangHC * 0.35));
        });
      }

      const bao = `Đại thắng tại ${dich.ten} (hạ ${tenDich})! Tổn thất ${dinhDangSo(tonThatTa)} quân. Vùng bắt đầu Quy thuận (${dich.quyThuan}%).`;
      state.chienBao.unshift({ ngay: dinhDangNgayDayDu(state.thoiGian), noiDung: bao });
      ghiBienNien(bao);
      hienThongBao(`⚔️ ${bao}`);
    } else {
      const tonThatTa = Math.round(quanTa * 0.38);
      vungXuatQuan.forEach(v => { v.don = Math.max(150, v.don - Math.round(tonThatTa / vungXuatQuan.length)); });
      dich.don = Math.max(200, dich.don - Math.round(quanTa * 0.28));
      state.thongKe.tranThua += 1;
      const bao = `Tiến đánh ${dich.ten} bất thành trước ${tenDich}. Tổn thất ${dinhDangSo(tonThatTa)} quân.`;
      state.chienBao.unshift({ ngay: dinhDangNgayDayDu(state.thoiGian), noiDung: bao });
      ghiBienNien(bao);
      hienThongBao(`🛡️ ${bao}`);
    }
    kiemTraThanhTuu();
    capNhatToanBoUI();
    luuTuDong();
  }

  window.chieuAnVung = vungId => {
    const v = state.vung.find(x => x.id === vungId);
    if (!v || v.chu !== 'ta' || (v.quyThuan ?? 100) >= 100) return;
    if (state.taiNguyen.quan < 3000) return hienThongBao('Cần 3.000 quan để chiêu an.');
    state.taiNguyen.quan -= 3000;
    v.quyThuan = Math.min(100, (v.quyThuan || 0) + 15);
    hienThongBao(`🕊️ Đã chiêu an ${v.ten} (+15% quy thuận → ${Math.round(v.quyThuan)}%).`);
    capNhatToanBoUI();
    luuTuDong();
  };

  /* 7. HỆ THỐNG CẬP NHẬT GIAO DIỆN (SPARKLINES, DELTAS, BẢNG PHẢI, TIMELINE, NHẮC VIỆC) */
  function taoSparklineSVG(arr, color = '#e2b95d') {
    if (!arr || arr.length < 2) return '';
    const min = Math.min(...arr), max = Math.max(...arr);
    const span = max - min || 1;
    const pts = arr.map((v, i) => {
      const x = (i / (arr.length - 1)) * 100;
      const y = 14 - ((v - min) / span) * 11;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
    return `<svg class="spark-svg" viewBox="0 0 100 16" preserveAspectRatio="none"><polyline fill="none" stroke="${color}" stroke-width="1.3" points="${pts}" /></svg>`;
  }

  function dinhDangDelta(val, unit = '/năm') {
    if (Math.abs(val) < 0.05) return `<span class="stat-delta flat">± 0${unit}</span>`;
    const cls = val > 0 ? 'up' : 'down';
    const arrow = val > 0 ? '▲' : '▼';
    const num = Math.abs(val) >= 100 ? dinhDangNgan(Math.abs(val)) : Math.abs(val).toFixed(1).replace('.', ',');
    return `<span class="stat-delta ${cls}">${arrow} ${num}${unit}</span>`;
  }

  function tinhDiemHienTai() {
    const dk = DO_KHO[state.doKho];
    const diemCoBan = demVungCuaTa() * 120 + state.congNgheDaXong.length * 80 + state.thanhTuu.length * 50 + Math.round(tongDanCuaTa() / 5000);
    return Math.round(diemCoBan * dk.diemHeSo);
  }

  function capNhatNhacViec() {
    const card = document.getElementById('advisor-card');
    if (!card) return;
    let tip = null;
    const bienGioiMong = state.vung.find(v => v.chu === 'ta' && v.don < 900 && v.giap.some(gid => {
      const g = state.vung.find(x => x.id === gid);
      return g && g.chu !== 'ta' && g.chu !== 'trong';
    }));
    if (bienGioiMong && advisorDismissedId !== 'bg_' + bienGioiMong.id) {
      tip = {
        id: 'bg_' + bienGioiMong.id,
        text: `Biên giới ${bienGioiMong.ten} giáp đất địch mà quân ta còn mỏng (${dinhDangSo(bienGioiMong.don)} quân). Nên chiêu thêm quân hoặc xây Thành lũy.`,
        btn: `Xem ${bienGioiMong.ten}`,
        act: () => chonVung(bienGioiMong.id, true)
      };
    } else if (!state.nghienCuuDangChay && state.taiNguyen.quan > 10000 && advisorDismissedId !== 'nc_idle') {
      tip = {
        id: 'nc_idle',
        text: 'Quốc khố dồi dào nhưng Học viện đang nhàn rỗi. Hãy chọn một công nghệ để nghiên cứu.',
        btn: 'Mở Nghiên cứu',
        act: () => moCuaSo('nghiencuu')
      };
    }
    if (!tip) { card.classList.add('hidden'); return; }
    card.classList.remove('hidden');
    document.getElementById('advisor-text').textContent = tip.text;
    const btnGo = document.getElementById('btn-advisor-go');
    btnGo.textContent = tip.btn;
    btnGo.onclick = tip.act;
    document.getElementById('btn-advisor-dismiss').onclick = () => { advisorDismissedId = tip.id; card.classList.add('hidden'); };
  }

  function capNhatTimeline() {
    const track = document.getElementById('ui-timeline-track');
    if (!track) return;
    track.innerHTML = MOC_DONG_SU.map(m => {
      const daQua = state.thoiGian.nam >= m.nam;
      const clsDot = daQua ? (state.lechSu > 3 && m.nam > -700 ? 'branch' : 'history') : 'future';
      const isCur = daQua && m === [...MOC_DONG_SU].reverse().find(x => state.thoiGian.nam >= x.nam);
      return `
        <div class="tl-node ${isCur ? 'current' : ''}" title="${m.moTa}" onclick="hienThongBao('${m.ten} (${dinhDangNam(m.nam)}): ${m.moTa}')">
          <span class="tl-dot ${clsDot}"></span>
          <span>${dinhDangNam(m.nam)} · ${m.ten}</span>
        </div>
      `;
    }).join('');
  }

  function capNhatToanBoUI() {
    if (!state) return;
    const dk = DO_KHO[state.doKho];
    const nuocHC = demNuocDaiLienMinh();

    // Topbar
    document.getElementById('ui-nation').textContent = state.quocHieu;
    document.getElementById('ui-ruler').textContent = `${state.quanChu} · ${dinhDangNgayDayDu(state.thoiGian)} · ${dk.ten}`;
    document.getElementById('ui-year-big').textContent = dinhDangNam(state.thoiGian.nam);
    document.getElementById('ui-era-sub').textContent = state.trieuDai || 'HỒNG BÀNG – VĂN LANG';
    document.getElementById('ui-wm-nation').textContent = state.quocHieu.toUpperCase();
    document.getElementById('ui-wm-year').textContent = dinhDangNam(state.thoiGian.nam);
    document.getElementById('ui-kpi-gold').textContent = dinhDangVan(state.taiNguyen.quan) + ' vạn';
    document.getElementById('ui-kpi-status').textContent = state.chiSo.docLap >= 30 ? 'Độc lập' : 'Nguy cơ';
    document.getElementById('ui-kpi-div').textContent = `${state.lechSu} · ${nuocHC}/${dk.nguongLienMinhNuoc}`;

    const accPill = document.getElementById('ui-account-pill');
    if (accPill) accPill.textContent = taiKhoanHienTai ? `👑 ${taiKhoanHienTai.displayName}` : '👤 Khách';

    const btnRegent = document.getElementById('btn-regent');
    btnRegent.classList.toggle('active', state.phuChinh);
    btnRegent.title = `Phụ chính tự động: ${state.phuChinh ? 'Đang Bật' : 'Đang Tắt'}`;

    const pauseBanner = document.getElementById('pause-banner');
    if (pauseBanner) pauseBanner.classList.toggle('hidden', dangChay);

    // Bảng Trái: Vận nước
    const d = state.deltaNam || {};
    const stats = [
      ['Lòng dân', state.chiSo.longDan, d.longDan || 0, '#e2b95d', 'Ảnh hưởng tốc độ tăng dân, dân binh giữ làng và nguy cơ nổi loạn.'],
      ['Quân lực', state.chiSo.quanLuc, d.quanLuc || 0, '#d87a58', 'Tăng sức mạnh tác chiến của toàn quân và uy thế ngoại giao.'],
      ['Kinh tế', state.chiSo.kinhTe, d.kinhTe || 0, '#d9b55c', 'Nâng nguồn thu thuế, thương lộ và sản lượng hàng hoá.'],
      ['Văn hiến', state.chiSo.vanHien, d.vanHien || 0, '#78b0d8', 'Đẩy nhanh tốc độ nghiên cứu và thu hút hiền tài.'],
      ['Độc lập', state.chiSo.docLap, d.docLap || 0, '#9e84d1', 'Giữ vững chủ quyền trước áp lực ngoại bang và mật thám địch.']
    ];
    document.getElementById('ui-stats-bars').innerHTML = stats.map(([ten, val, dl, mau, tip]) => `
      <div class="stat-row" onclick="hienThongBao('${ten}: ${tip}')">
        <div class="stat-head">
          <span>${ten}</span>
          ${dinhDangDelta(dl)}
          <strong>${Math.round(val)}</strong>
        </div>
        <div class="stat-bar"><div class="stat-fill" style="width:${Math.round(val)}%; background:${mau};"></div></div>
      </div>
    `).join('');

    // Bảng Trái: Quốc khố với Sparkline
    const ls = state.lichSuChiSo || {};
    const qk = [
      ['Dân số', dinhDangNgan(tongDanCuaTa()), 'người', ls.dan, d.dan || 0, ' người/năm'],
      ['Lãnh thổ', dinhDangNgan(tongDienTichCuaTa()), 'km²', null, 0, '/năm'],
      ['Quân số', dinhDangSo(tongQuanCuaTa()), 'quân', ls.quan, d.quan || 0, ' quân/năm'],
      ['Ngân khố', dinhDangVan(state.taiNguyen.quan), 'vạn quan', ls.nganKho, d.nganKho || 0, ' quan/năm'],
      ['Lương thực', dinhDangNgan(state.taiNguyen.luong), 'suất', ls.luong, d.luong || 0, ' suất/năm'],
      ['Gỗ xây dựng', dinhDangSo(state.taiNguyen.go), 'gỗ', ls.go, d.go || 0, ' gỗ/năm']
    ];
    document.getElementById('ui-treasury-cards').innerHTML = qk.map(([lbl, val, unit, hist, dl, dUnit]) => `
      <div class="treasury-item">
        <div class="treasury-top">
          <span class="treasury-lbl">${lbl}</span>
          <span class="treasury-val">${val} <small>${unit}</small></span>
        </div>
        ${hist ? taoSparklineSVG(hist) : ''}
        <div class="treasury-delta">${dinhDangDelta(dl, dUnit)}</div>
      </div>
    `).join('');

    document.getElementById('badge-tech').textContent = `${state.congNgheDaXong.length}/${CONG_NGHE.length}`;
    document.getElementById('badge-build').textContent = state.hangChoXay.length;
    document.getElementById('badge-ach').textContent = `${state.thanhTuu.length}/${THANH_TUU.length}`;

    MAP.renderAll(state, DATA, vungDangChon, id => chonVung(id, false), ntId => moModalNguTruong(ntId));
    veBangPhai();
    capNhatNhacViec();
    capNhatTimeline();
  }

  function chonVung(id, focusMap = false) {
    vungDangChon = id;
    tabPhai = 'vung';
    document.querySelectorAll('.right-tabs .tab-btn').forEach(b => b.classList.toggle('active', b.dataset.rtab === 'vung'));
    if (focusMap) MAP.focusRegion(state.vung.find(x => x.id === id), document.getElementById('map-viewport'));
    capNhatToanBoUI();
  }

  window.chonTabPhai = tab => {
    tabPhai = tab;
    document.querySelectorAll('.right-tabs .tab-btn').forEach(b => b.classList.toggle('active', b.dataset.rtab === tab));
    veBangPhai();
  };

  function veKimCuong(cap, max) {
    let s = '';
    for (let i = 0; i < Math.min(max, 5); i++) s += i < cap ? '◆' : '◇';
    return s;
  }

  function veBangPhai() {
    const box = document.getElementById('ui-right-content');
    if (!box || !state) return;

    if (tabPhai === 'vung') {
      const v = state.vung.find(x => x.id === vungDangChon) || state.vung[0];
      const phe = PHE_PHAI[v.chu] || PHE_PHAI.trong;
      const laSuongMu = !!v.biAn && !state.daThamBao.includes(v.id) && v.chu !== 'ta';

      if (laSuongMu) {
        box.innerHTML = `
          <div class="region-header">
            <h3 class="region-title">${v.ten}</h3>
            <div class="tag-row"><span class="tag-pill">Vùng đất bí ẩn</span><span class="tag-pill">${v.diaHinh}</span></div>
          </div>
          <div class="card-item">
            <div class="card-title">🌫️ Sương mù chiến tranh</div>
            <div class="card-desc">Chưa rõ quân số và tài nguyên vùng này. Hãy cử Thám báo trinh sát (1.000 quan).</div>
            <button class="primary" onclick="thamBao('${v.id}')">🔭 Cử Thám báo (1.000 quan)</button>
          </div>
        `;
        return;
      }

      const ng = state.ngoaiGiao[v.chu];
      const danBinh = Math.round(v.dan * 0.02 * (v.longDan / 100));
      const mucLongDan = v.longDan >= 60 ? 'Một lòng' : (v.longDan >= 40 ? 'Yên ổn' : 'Bất ổn');

      // Danh sách xây dựng nhanh có biểu tượng kim cương ◇◇◇ giống Screenshot 1
      const dsXayNhanh = v.chu === 'ta' ? ['ruongde', 'thanhluy', 'truonghoc', 'nhadan', 'traigo', 'trailinh', 'benthuyen'].map(ctId => {
        const ct = CONG_TRINH.find(x => x.id === ctId);
        const cap = v.congTrinh[ctId] || 0;
        const phiQuan = Math.round(ct.quan * (1 + cap * 0.55));
        const phiVan = dinhDangVan(phiQuan);
        const dangXay = state.hangChoXay.some(x => x.vungId === v.id && x.ctId === ctId);
        return `
          <div class="build-row">
            <div class="build-info">
              <div class="build-name">${ct.ico} ${ct.ten}</div>
              <div class="build-sub">${ct.tomTat}</div>
              <div class="build-effect">→ Cấp ${cap + 1}: ${ct.moTa}</div>
            </div>
            <div class="build-right">
              <span class="diamonds">${veKimCuong(cap, ct.capToiDa)}</span>
              <button class="build-btn" ${cap >= ct.capToiDa || dangXay ? 'disabled' : ''} onclick="xayNhanh('${v.id}','${ct.id}')">${dangXay ? '⏳' : (cap >= ct.capToiDa ? 'Tối đa' : `Xây · ${phiVan}`)}</button>
            </div>
          </div>
        `;
      }).join('') : '';

      box.innerHTML = `
        <div class="region-header">
          <h3 class="region-title">${v.ten}</h3>
          <div class="tag-row">
            <span class="tag-pill ${v.chu === 'ta' ? 'mine' : (ng?.chienTranh ? 'war' : '')}">${v.chu === 'ta' ? 'Đất ta' : phe.ten}</span>
            <span class="tag-pill">${v.diaHinh}</span>
            ${v.moTaiNguyen ? `<span class="tag-pill mine">💎 ${v.moTaiNguyen}</span>` : ''}
          </div>
        </div>

        <div class="stat-card-2">
          <div class="mini-card">
            <div class="lbl">DÂN SỐ</div>
            <div class="val">${dinhDangNgan(v.dan)}</div>
            <div class="sub">Chứa ${dinhDangNgan(v.sucChua)}</div>
          </div>
          <div class="mini-card">
            <div class="lbl">ĐỒN TRÚ</div>
            <div class="val">${dinhDangSo(v.don)}</div>
            <div class="sub">Dân binh: +${dinhDangSo(danBinh)}</div>
          </div>
        </div>

        <div class="stat-row" style="margin-bottom:10px;">
          <div class="stat-head">
            <span style="color:var(--text-muted); font-size:11px; letter-spacing:0.8px;">LÒNG DÂN VÙNG · <strong style="color:var(--text-main);">${mucLongDan}</strong></span>
            <strong>${Math.round(v.longDan)}</strong>
          </div>
          <div class="stat-bar"><div class="stat-fill" style="width:${Math.round(v.longDan)}%; background:var(--gold);"></div></div>
        </div>

        ${v.chu === 'ta' && (v.quyThuan ?? 100) < 100 ? `
          <div class="card-item" style="margin-bottom:10px; border-color:var(--amber);">
            <div class="card-title">🕊️ Đang Quy thuận: ${Math.round(v.quyThuan)}%</div>
            <div class="card-desc">Thuế chỉ đạt 25% và chưa thể xây/chiêu quân tới khi quy thuận 100%.</div>
            <button class="primary" onclick="chieuAnVung('${v.id}')">Chiêu an (+15% · 3.000 quan)</button>
          </div>
        ` : ''}

        ${v.chu === 'ta' ? `
          <div style="display:flex; gap:6px; margin-bottom:10px; flex-wrap:wrap;">
            <button class="primary" style="flex:1;" onclick="moVaoThanh('${v.id}')">🏯 Vào thành (16 loại)</button>
            <button style="flex:1;" onclick="chieuDu('${v.id}')">⚔️ Chiêu đủ đội hình</button>
          </div>
          <div class="panel-title"><span>XÂY DỰNG NHANH</span><span class="panel-hint">Ngân khố ${dinhDangVan(state.taiNguyen.quan)} vạn</span></div>
          <div>${dsXayNhanh}</div>
        ` : v.chu === 'trong' ? `
          <div class="card-item">
            <div class="card-title">🌾 Vùng đất chưa khai phá</div>
            <div class="card-desc">${v.laDao ? 'Cần Bến thuyền ở vùng duyên hải để đưa dân ra giữ đảo.' : 'Khai phá để mở rộng bờ cõi và thu thuế.'}</div>
            <button class="primary" onclick="khaiPha('${v.id}')">🌾 Khai phá vùng này</button>
          </div>
        ` : `
          <div class="card-item">
            <div class="card-title">${ng?.chienTranh ? '⚔️ Đang giao chiến' : '🕊️ Đang hòa bình'} với ${phe.ten}</div>
            <div class="card-desc">Quan hệ: <strong>${ng?.quanHe ?? 0}</strong> · Hiếu chiến: <strong>${ng?.hieuChien ?? 0}/100</strong>${ng?.chuHau ? ' · 👑 Chư hầu của ta' : ''}</div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              ${ng?.chienTranh
                ? `<button class="danger" style="flex:1;" onclick="tienDanh('${v.id}')">⚔️ Xuất chinh đánh chiếm</button>`
                : `<button class="danger-outline" style="flex:1;" onclick="tuyenChienPhe('${v.chu}')">📜 Tuyên chiến</button>`}
              <button onclick="moCuaSo('ngoaigiao')">🤝 Ngoại giao</button>
            </div>
          </div>
        `}
      `;
    } else if (tabPhai === 'quan') {
      const bc = state.binhChung || {};
      const tong = tongQuanCuaTa();
      const canDanPhu = tong > 5000 ? Math.floor(tong / 5) : 0;
      box.innerHTML = `
        <div class="stat-card-2">
          <div class="mini-card"><div class="lbl">TỔNG QUÂN</div><div class="val">${dinhDangSo(tong)}</div><div class="sub">Bộ ${dinhDangSo(bc.bo)} · Cung ${dinhDangSo(bc.cung)}</div></div>
          <div class="mini-card"><div class="lbl">DÂN PHU HẬU CẦN</div><div class="val">${dinhDangSo(state.taiNguyen.danPhu || 0)}</div><div class="sub">Cần: ${dinhDangSo(canDanPhu)}</div></div>
        </div>
        <button class="primary" style="width:100%; margin-bottom:10px;" onclick="tuyenDanPhu()">📦 Tuyển +1.000 Dân phu (3.000 quan, 500 gỗ)</button>
        <div class="panel-title"><span>CHIÊU QUÂN TẠI ${state.vung.find(x => x.id === vungDangChon)?.ten || 'Sông Hồng'}</span></div>
        <div style="display:flex; flex-direction:column; gap:7px; margin-bottom:10px;">
          ${BINH_CHUNG.map(b => `
            <div class="card-item">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span class="card-title">${b.ico} ${b.ten} (+${b.sl})</span>
                <button onclick="chieuChung('${vungDangChon}','${b.id}')">${dinhDangSo(b.quan)}q</button>
              </div>
              <div class="card-desc">${b.moTa}</div>
            </div>
          `).join('')}
        </div>
      `;
    } else if (tabPhai === 'nhanvat') {
      const gheList = [['lachau', 'Lạc Hầu (Nội trị)'], ['lactuong', 'Lạc Tướng (Quân sự)'], ['quanlang', 'Quan Lang (Nông tang)']];
      box.innerHTML = `
        <div class="panel-title"><span>GHẾ TRỌNG THẦN</span></div>
        ${gheList.map(([k, ten]) => {
          const nv = HIEN_TAI_GOC.find(x => x.id === state.trieuDinh[k]);
          return `<div class="card-item" style="margin-bottom:8px;"><div class="card-title">${ten}</div><div class="card-desc">${nv ? `👑 ${nv.ten} — ${nv.moTa}` : 'Chưa bổ nhiệm'}</div></div>`;
        }).join('')}
        <button class="primary" style="width:100%;" onclick="moCuaSo('cauhien')">📜 Mở Cầu hiền & Bổ nhiệm</button>
      `;
    } else if (tabPhai === 'trieuchinh') {
      box.innerHTML = `
        <div class="card-item" style="margin-bottom:10px;">
          <div class="card-title">Thuế suất hiện hành: <span id="lbl-thue-side">${state.chinhQuyen.thueSuat}%</span></div>
          <input type="range" min="8" max="35" value="${state.chinhQuyen.thueSuat}" oninput="doiThueSuat(this.value)" />
          <div class="card-desc">Thuế cao tăng ngân khố nhưng làm giảm Lòng dân.</div>
        </div>
        <div style="display:flex; gap:6px; margin-bottom:10px;">
          <button style="flex:1;" onclick="khaoDan()">🎉 Khao dân (8k)</button>
          <button style="flex:1;" onclick="phongGian()">🛡️ Phòng gian (6k)</button>
        </div>
        <div class="panel-title"><span>QUỐC SÁCH</span></div>
        ${QUOC_SACH.map(q => `
          <div class="card-item ${state.chinhQuyen.quocSach === q.id ? 'done' : ''}" style="margin-bottom:7px;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span class="card-title">${q.ten}</span>
              <button onclick="doiQuocSach('${q.id}')">${state.chinhQuyen.quocSach === q.id ? 'Đang dùng' : 'Chọn'}</button>
            </div>
            <div class="card-desc">${q.moTa}</div>
          </div>
        `).join('')}
      `;
    } else if (tabPhai === 'biennien') {
      box.innerHTML = state.bienNien.slice(0, 24).map(b => `
        <div class="card-item" style="margin-bottom:7px;">
          <div style="font-size:11px; color:var(--gold-soft);">${b.ngay}</div>
          <div style="font-size:12.5px;">${b.noiDung}</div>
        </div>
      `).join('');
    }
  }

  /* 8. CÁC CỬA SỔ CHỨC NĂNG (MODALS) */
  function moHopThoai(tieuDe, bodyHtml, footerHtml = '') {
    const root = document.getElementById('modal-root');
    root.classList.remove('hidden');
    root.innerHTML = `
      <div class="modal-card" onclick="event.stopPropagation()">
        <div class="modal-header">
          <h2>${tieuDe}</h2>
          <button onclick="dongModal()">✕ Đóng</button>
        </div>
        <div class="modal-body">${bodyHtml}</div>
        ${footerHtml ? `<div class="modal-footer">${footerHtml}</div>` : ''}
      </div>
    `;
    root.onclick = dongModal;
  }
  window.dongModal = () => { document.getElementById('modal-root').classList.add('hidden'); };

  function moHopThoaiSuKien(ev) {
    const body = `<p style="font-size:14.5px; margin-top:0;">${ev.moTa}</p><div style="display:flex; flex-direction:column; gap:8px;">
      ${ev.luaChon.map((lc, idx) => `<button class="primary" style="text-align:left; padding:10px 14px;" onclick="chonSuKien('${ev.id}', ${idx})">${lc.ten}</button>`).join('')}
    </div>`;
    moHopThoai(`📜 Sự kiện lịch sử: ${ev.tieuDe}`, body);
  }
  window.chonSuKien = (evId, idx) => {
    const ev = SU_KIEN_LICH_SU.find(x => x.id === evId);
    if (ev && ev.luaChon[idx]) { ev.luaChon[idx].tacDung(state); ghiBienNien(`Sự kiện "${ev.tieuDe}": ${ev.luaChon[idx].ten}`); }
    dongModal(); capNhatToanBoUI(); luuTuDong();
  };

  window.moVaoThanh = vungId => {
    const v = state.vung.find(x => x.id === vungId);
    if (!v) return;
    const html = `
      <div class="disclaimer-bar" style="margin-bottom:12px;">
        <strong>${v.ten}</strong> · Dân số ${dinhDangSo(v.dan)}/${dinhDangSo(v.sucChua)} · Đồn trú ${dinhDangSo(v.don)} · Nguồn lính ${dinhDangSo(v.nguonLinh)}/${dinhDangSo(v.tranLinh)}
      </div>
      <div class="city-grid">
        ${CONG_TRINH.map(ct => {
          const cap = v.congTrinh[ct.id] || 0;
          const phiQ = Math.round(ct.quan * (1 + cap * 0.55));
          const phiG = Math.round(ct.go * (1 + cap * 0.45));
          return `
            <div class="city-plot">
              <div class="ico">${ct.ico}</div>
              <div class="card-title">${ct.ten}</div>
              <div class="diamonds">${veKimCuong(cap, ct.capToiDa)}</div>
              <div class="card-desc">${ct.moTa}</div>
              <div style="font-size:11px; color:var(--gold-soft);">${dinhDangSo(phiQ)}q · ${phiG} gỗ</div>
              <button style="width:100%; margin-top:auto;" ${cap >= ct.capToiDa ? 'disabled' : ''} onclick="xayTuThanh('${v.id}','${ct.id}')">${cap >= ct.capToiDa ? 'Tối đa' : `Xây cấp ${cap + 1}`}</button>
            </div>
          `;
        }).join('')}
      </div>
    `;
    moHopThoai(`🏯 Nội thành ${v.ten} — 16 Công trình`, html);
  };
  window.xayTuThanh = (vId, cId) => { batDauXayCongTrinh(vId, cId); moVaoThanh(vId); };

  function moModalNguTruong(ntId) {
    const nt = NGU_TRUONG.find(x => x.id === ntId);
    if (!nt) return;
    const dangCo = (state.nguTruong && state.nguTruong[nt.id]) || 0;
    const ranh = (state.haiQuan?.thuyenca || 0) - Object.values(state.nguTruong || {}).reduce((a, b) => a + b, 0);
    const body = `
      <div class="card-item">
        <div class="card-title">🐟 ${nt.ten}</div>
        <div class="card-desc">Thu nhập: <strong>${dinhDangSo(nt.thuThang)} quan/tháng/thuyền</strong> · Độ xa bờ: Cấp ${nt.xaBo}</div>
        <div class="card-desc">Thuyền đánh cá đang hoạt động tại đây: <strong>${dangCo}</strong> · Thuyền nhàn rỗi: <strong>${Math.max(0, ranh)}</strong></div>
        <div style="display:flex; gap:8px; margin-top:6px;">
          <button class="primary" ${ranh <= 0 ? 'disabled' : ''} onclick="dieuThuyenCa('${nt.id}', 1)">+ Phái 1 thuyền đánh cá</button>
          <button ${dangCo <= 0 ? 'disabled' : ''} onclick="dieuThuyenCa('${nt.id}', -1)">- Rút 1 thuyền</button>
          <button onclick="moCuaSo('haiquan')">⚓ Đóng thêm thuyền</button>
        </div>
      </div>
    `;
    moHopThoai(`🌊 Ngư trường: ${nt.ten}`, body);
  }
  window.dieuThuyenCa = (ntId, delta) => {
    const cur = (state.nguTruong[ntId] || 0);
    const used = Object.values(state.nguTruong).reduce((a, b) => a + b, 0);
    if (delta > 0 && used >= (state.haiQuan.thuyenca || 0)) return hienThongBao('Hết thuyền đánh cá nhàn rỗi. Hãy đóng thêm ở mục Hải quân!');
    if (delta < 0 && cur <= 0) return;
    state.nguTruong[ntId] = cur + delta;
    capNhatToanBoUI();
    moModalNguTruong(ntId);
    luuTuDong();
  };

  window.moCuaSo = function(loai) {
    if (loai === 'chinhquyen') {
      const bac = BAC_THE_CHE.find(x => x.bac === state.chinhQuyen.bacTheChe) || BAC_THE_CHE[0];
      const body = `
        <div class="card-item" style="margin-bottom:12px;">
          <div class="card-title">Thể chế hiện hành: Bậc ${bac.bac} — ${bac.ten}</div>
          <div class="card-desc">${bac.moTa}</div>
        </div>
        <div class="grid-2">
          ${QUOC_SACH.map(q => `
            <div class="card-item ${state.chinhQuyen.quocSach === q.id ? 'done' : ''}">
              <div class="card-title">${q.ten}</div>
              <div class="card-desc">${q.moTa}</div>
              <button onclick="doiQuocSach('${q.id}')">${state.chinhQuyen.quocSach === q.id ? '✓ Đang áp dụng' : 'Áp dụng'}</button>
            </div>
          `).join('')}
        </div>
        <div class="panel-title" style="margin-top:14px;"><span>CHIẾN BÁO GẦN ĐÂY</span></div>
        ${state.chienBao.length ? state.chienBao.slice(0, 8).map(b => `<div class="card-item" style="margin-bottom:6px;"><div class="card-desc">${b.ngay} — ${b.noiDung}</div></div>`).join('') : '<div class="card-desc">Chưa có chiến sự nào.</div>'}
      `;
      moHopThoai('🏛️ Chính quyền & Triều chính', body);
    } else if (loai === 'cauhien') {
      const body = `<div class="grid-2">${HIEN_TAI_GOC.map(nv => {
        const daChieu = state.hienTaiDaChieu.includes(nv.id);
        const dangGiu = state.trieuDinh[nv.ghe] === nv.id;
        return `
          <div class="card-item ${dangGiu ? 'done' : ''}">
            <div class="card-title">${nv.loai === 'vo' ? '⚔️' : '📜'} ${nv.ten}</div>
            <div class="card-desc">${nv.moTa}</div>
            ${!daChieu
              ? `<button class="primary" onclick="chieuHien('${nv.id}')">Chiêu mộ (${dinhDangSo(nv.phi)} quan)</button>`
              : `<button onclick="boNhiem('${nv.ghe}','${nv.id}')">${dangGiu ? '✓ Đang tại vị' : 'Bổ nhiệm vào triều'}</button>`}
          </div>
        `;
      }).join('')}</div>`;
      moHopThoai('📜 Cầu hiền & Bổ nhiệm trọng thần', body);
    } else if (loai === 'nghiencuu') {
      const dang = state.nghienCuuDangChay;
      const body = `
        ${dang ? `<div class="disclaimer-bar" style="margin-bottom:12px;">⏳ Đang nghiên cứu: <strong>${dang.ten}</strong> (còn ${Math.ceil(dang.conLai)} ngày)</div>` : ''}
        <div class="grid-2">
          ${CONG_NGHE.map(cn => {
            const xong = state.congNgheDaXong.includes(cn.id);
            const dangChayCN = dang && dang.id === cn.id;
            const duDK = !cn.can || state.congNgheDaXong.includes(cn.can);
            return `
              <div class="card-item ${xong ? 'done' : ''}">
                <div class="card-title">${cn.nhanh} · ${cn.kyNguyen} — ${cn.ten}</div>
                <div class="card-desc">${cn.moTa}</div>
                <div style="font-size:11.5px; color:var(--gold-soft);">${dinhDangSo(cn.quan)}q · ${dinhDangSo(cn.luong)} lương · ${cn.ngay} ngày</div>
                ${xong ? '<span style="color:var(--green); font-size:12px;">✓ Đã hoàn thành</span>' :
                  dangChayCN ? '<span style="color:var(--gold); font-size:12px;">⏳ Đang tiến hành...</span>' :
                  `<button ${!duDK || dang ? 'disabled' : ''} onclick="chonNghienCuu('${cn.id}')">${duDK ? 'Nghiên cứu' : 'Cần công nghệ trước'}</button>`}
              </div>
            `;
          }).join('')}
        </div>
      `;
      moHopThoai(`🔬 Nghiên cứu Công nghệ (${state.congNgheDaXong.length}/${CONG_NGHE.length})`, body);
    } else if (loai === 'cho') {
      const body = `
        <div class="grid-3" style="margin-bottom:14px;">
          <div class="card-item"><div class="card-title">Lương thực (${dinhDangSo(state.taiNguyen.luong)})</div><div style="display:flex;gap:6px;"><button onclick="giaoDichCho('mua_luong')">Mua 5k (3.5k q)</button><button onclick="giaoDichCho('ban_luong')">Bán 5k</button></div></div>
          <div class="card-item"><div class="card-title">Gỗ (${dinhDangSo(state.taiNguyen.go)})</div><div style="display:flex;gap:6px;"><button onclick="giaoDichCho('mua_go')">Mua 300 (2.4k q)</button><button onclick="giaoDichCho('ban_go')">Bán 300</button></div></div>
          <div class="card-item"><div class="card-title">Khoáng quý (${dinhDangSo(state.taiNguyen.khoang)})</div><div style="display:flex;gap:6px;"><button onclick="giaoDichCho('mua_khoang')">Mua 50 (3k q)</button><button onclick="giaoDichCho('ban_khoang')">Bán 50</button></div></div>
        </div>
        <div class="panel-title"><span>HÀNG HOÁ CHIẾN LƯỢC (Thương lộ: ${state.taiNguyen.thuongLo}/${state.taiNguyen.thuongLoToiDa})</span></div>
        <div class="grid-2">
          ${HANG_HOA.map(h => {
            const mo = state.hangDaMo.includes(h.id);
            return `
              <div class="card-item">
                <div class="card-title">${h.ten} (Kho: ${state.hangKho[h.id] || 0})</div>
                <div class="card-desc">${h.moTa} · Giá ${h.gia} quan</div>
                ${mo ? `<div style="display:flex;gap:6px;"><button onclick="giaoDichHang('${h.id}',5,'mua')">Mua 5</button><button onclick="giaoDichHang('${h.id}',5,'ban')">Bán 5</button></div>` : '<span style="font-size:11.5px;color:var(--text-dim);">🔒 Cần công nghệ mở khoá</span>'}
              </div>
            `;
          }).join('')}
        </div>
      `;
      moHopThoai('⚖️ Chợ & Hàng hoá chiến lược', body);
    } else if (loai === 'congtrinh') {
      const body = `<div class="grid-2">${state.vung.filter(v => v.chu === 'ta').map(v => `
        <div class="card-item">
          <div class="card-title">${v.ten} (${v.diaHinh})</div>
          <div class="card-desc">Dân ${dinhDangNgan(v.dan)} · Công trình: ${Object.values(v.congTrinh).reduce((a, b) => a + b, 0)} cấp</div>
          <button class="primary" onclick="moVaoThanh('${v.id}')">🏯 Vào thành xây dựng</button>
        </div>
      `).join('')}</div>`;
      moHopThoai('🏗️ Quản lý Công trình theo Vùng', body);
    } else if (loai === 'dangxay') {
      const body = state.hangChoXay.length ? state.hangChoXay.map(x => `
        <div class="card-item" style="margin-bottom:8px;">
          <div class="card-title">${x.tenVung} · ${x.tenCT} (Cấp ${x.capMoi})</div>
          <div class="card-desc">Còn lại: <strong>${x.conLai}/${x.tongNgay} ngày</strong></div>
        </div>
      `).join('') : '<div class="card-desc">Hiện không có công trình nào đang thi công.</div>';
      moHopThoai('🔨 Công trình đang thi công', body);
    } else if (loai === 'ngoaigiao') {
      const nuocHC = demNuocDaiLienMinh();
      const dk = DO_KHO[state.doKho];
      const quanTa = tongQuanCuaTa();
      const body = `
        <div class="disclaimer-bar" style="margin-bottom:12px;">
          <strong>Đại liên minh:</strong> ${nuocHC}/${dk.nguongLienMinhNuoc} nước đạt ≥50 điểm Hiếu chiến · <strong>Thương lộ:</strong> ${state.taiNguyen.thuongLo}/${state.taiNguyen.thuongLoToiDa}
        </div>
        <div class="grid-2">
          ${Object.entries(state.ngoaiGiao).map(([ma, ng]) => {
            const p = PHE_PHAI[ma];
            const quanDich = state.vung.filter(v => v.chu === ma).reduce((a, b) => a + b.don, 0);
            if (!p || quanDich === 0) return '';
            const duChuHau = quanTa >= quanDich * 2 && !ng.chuHau;
            return `
              <div class="card-item ${ng.chuHau ? 'done' : ''}">
                <div class="card-title">${p.ten} ${ng.chuHau ? '👑 (Chư hầu)' : (ng.chienTranh ? '⚔️ (Chiến tranh)' : '')}</div>
                <div class="card-desc">Quan hệ: <strong>${ng.quanHe}</strong> · Hiếu chiến: <strong style="color:${ng.hieuChien >= 50 ? 'var(--red)' : 'var(--gold)'};">${ng.hieuChien}/100</strong> · Mật thám: <strong>${ng.matTham || 0}%</strong></div>
                <div style="display:flex; gap:5px; flex-wrap:wrap; margin-top:4px;">
                  <button onclick="ngoaiGiaoAction('${ma}','sugi')">🤝 Sứ giả (2k)</button>
                  ${!ng.thongThuong && !ng.chienTranh ? `<button onclick="ngoaiGiaoAction('${ma}','thuong')">⛵ Thương lộ</button>` : ''}
                  ${!ng.chienTranh && !ng.chuHau ? `<button class="danger-outline" onclick="ngoaiGiaoAction('${ma}','tuyenchien')">📜 Tuyên chiến</button>` : ''}
                  ${ng.chienTranh ? `<button class="primary" onclick="ngoaiGiaoAction('${ma}','cauhoa')">🕊️ Cầu hoà (5k)</button>` : ''}
                  ${duChuHau ? `<button class="primary" onclick="ngoaiGiaoAction('${ma}','chuhau')">👑 Đòi Chư hầu</button>` : ''}
                  <button onclick="ngoaiGiaoAction('${ma}','mattham')">🕵️ Gài mật thám (2k)</button>
                  ${(ng.matTham || 0) >= 30 ? `<button class="danger-outline" onclick="ngoaiGiaoAction('${ma}','dotkho')">🔥 Đốt kho địch</button>` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
      moHopThoai('🤝 Liên minh, Ngoại giao & Mật thám', body);
    } else if (loai === 'haiquan') {
      const hq = state.haiQuan || {};
      const usedCa = Object.values(state.nguTruong || {}).reduce((a, b) => a + b, 0);
      const body = `
        <div class="disclaimer-bar" style="margin-bottom:12px;">
          🎣 Thuyền đánh cá: <strong>${hq.thuyenca || 0}</strong> (đang ra khơi: ${usedCa}) · ⛵ Nhỏ: <strong>${hq.thuyennho || 0}</strong> · 🚤 Trung: <strong>${hq.thuyentrung || 0}</strong> · 🚢 Lớn: <strong>${hq.thuyenlon || 0}</strong>
        </div>
        <div class="panel-title"><span>ĐÓNG THUYỀN TẠI BẾN THUYỀN</span></div>
        <div class="grid-2" style="margin-bottom:14px;">
          ${LOAI_THUYEN.map(lt => `
            <div class="card-item">
              <div class="card-title">${lt.ico} ${lt.ten}</div>
              <div class="card-desc">${lt.moTa}</div>
              <div style="font-size:11.5px; color:var(--gold-soft);">${dinhDangSo(lt.quan)}q · ${lt.go} gỗ · ${lt.ngay} ngày</div>
              <button class="primary" onclick="dongThuyen('${lt.id}')">Đóng mới</button>
            </div>
          `).join('')}
        </div>
        <div class="panel-title"><span>16 NGƯ TRƯỜNG BIỂN ĐÔNG & NAM DƯƠNG</span></div>
        <div class="grid-3">
          ${NGU_TRUONG.map(nt => `
            <div class="card-item">
              <div class="card-title">🐟 ${nt.ten}</div>
              <div class="card-desc">+${dinhDangSo(nt.thuThang)}q/th · Đang có: <strong>${state.nguTruong[nt.id] || 0}</strong></div>
              <button onclick="dieuThuyenCa('${nt.id}', 1)">+ Phái thuyền</button>
            </div>
          `).join('')}
        </div>
      `;
      moHopThoai('⚓ Hải quân & 16 Ngư trường Biển Đông', body);
    } else if (loai === 'quandoi') {
      const body = `
        <div class="disclaimer-bar" style="margin-bottom:12px;">
          Tổng quân: <strong>${dinhDangSo(tongQuanCuaTa())}</strong> · Bộ ${dinhDangSo(state.binhChung.bo)} · Cung ${dinhDangSo(state.binhChung.cung)} · Kỵ ${dinhDangSo(state.binhChung.ky)} · Tượng ${dinhDangSo(state.binhChung.tuong)} · Dân phu: <strong>${dinhDangSo(state.taiNguyen.danPhu || 0)}</strong>
        </div>
        <div class="grid-2">
          ${state.vung.filter(v => v.chu === 'ta').map(v => `
            <div class="card-item">
              <div class="card-title">${v.ten} — Đồn trú ${dinhDangSo(v.don)}</div>
              <div class="card-desc">Nguồn lính: ${dinhDangSo(v.nguonLinh)}/${dinhDangSo(v.tranLinh)}</div>
              <button class="primary" onclick="chieuDu('${v.id}')">⚔️ Chiêu đủ đội hình</button>
            </div>
          `).join('')}
        </div>
      `;
      moHopThoai('⚔️ Quân đội & Hậu cần Dân phu', body);
    } else if (loai === 'thanhtuu') {
      const body = `
        <div class="disclaimer-bar" style="margin-bottom:12px;">Điểm xếp hạng hiện tại: <strong>${dinhDangSo(tinhDiemHienTai())}</strong> · Đã mở: ${state.thanhTuu.length}/${THANH_TUU.length}</div>
        <div class="grid-2">
          ${THANH_TUU.map(a => {
            const mo = state.thanhTuu.includes(a.id);
            return `<div class="card-item ${mo ? 'done' : ''}"><div class="card-title">${mo ? '🏆' : '🔒'} ${a.ten} (+${a.diem}đ)</div><div class="card-desc">${a.moTa}</div></div>`;
          }).join('')}
        </div>
      `;
      moHopThoai('🏆 Thành tựu & Xếp hạng', body);
    } else if (loai === 'trinhdon') {
      const slots = [1, 2, 3, 4, 5].map(i => {
        const s = taiTuKhoa(layKhoaSlot(i));
        return `
          <div class="card-item">
            <div class="card-title">Ô lưu tay ${i}</div>
            <div class="card-desc">${s ? `${s.quocHieu} · ${dinhDangNgayDayDu(s.thoiGian)} (${s.luuLuc})` : 'Trống'}</div>
            <div style="display:flex; gap:6px;">
              <button class="primary" onclick="luuO(${i})">Lưu vào ô ${i}</button>
              ${s ? `<button onclick="taiO(${i})">Tải ô ${i}</button>` : ''}
            </div>
          </div>
        `;
      }).join('');
      const accInfo = taiKhoanHienTai
        ? `👑 Đang đăng nhập: <strong>${taiKhoanHienTai.displayName}</strong> (@${taiKhoanHienTai.username}) — Tự động lưu khi thoát.`
        : `👤 Chế độ Khách — Dữ liệu lưu tạm trên trình duyệt này.`;
      const body = `
        <div class="disclaimer-bar" style="margin-bottom:12px;">${accInfo}</div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:14px;">
          <button onclick="AmThanh.chuyenDoi()">🎵 Bật/Tắt nhạc ngũ cung</button>
          <button onclick="xuatTepLuu()">💾 Xuất tệp sao lưu (.json)</button>
          <button onclick="nhapTepLuu()">📂 Nhập tệp sao lưu (.json)</button>
          <button onclick="moHuongDanNhanh()">📖 Luật chơi nhanh</button>
          <button class="danger" onclick="veManHinhChinh()">🚪 Lưu & Về màn hình chính</button>
          ${taiKhoanHienTai ? `<button class="danger-outline" onclick="dangXuatTrongGame()">🔒 Lưu & Đăng xuất</button>` : ''}
        </div>
        <div class="grid-2">${slots}</div>
      `;
      moHopThoai('☰ Trình đơn Koh Reign & Lưu / Tải ván', body);
    }
  };

  /* 9. GLOBAL HANDLERS */
  window.hienThongBao = hienThongBao;
  window.xayNhanh = (vId, cId) => batDauXayCongTrinh(vId, cId);
  window.chieuChung = (vId, bId) => chieuQuanTheoChung(vId, bId);
  window.chieuDu = vId => chieuDuDoiHinh(vId);
  window.khaiPha = vId => khaiPhaVung(vId);
  window.thamBao = vId => thamBaoVung(vId);
  window.tuyenChienPhe = ma => tuyenChien(ma);
  window.tienDanh = vId => tienDanhVung(vId);
  window.tuyenDanPhu = () => {
    if (state.taiNguyen.quan < 3000 || state.taiNguyen.go < 500) return hienThongBao('Cần 3.000 quan và 500 gỗ để tuyển 1.000 Dân phu.');
    state.taiNguyen.quan -= 3000; state.taiNguyen.go -= 500;
    state.taiNguyen.danPhu = (state.taiNguyen.danPhu || 0) + 1000;
    hienThongBao('📦 Đã tuyển thêm 1.000 Dân phu hậu cần!');
    capNhatToanBoUI(); luuTuDong();
  };
  window.dongThuyen = loaiId => {
    const coBen = state.vung.some(v => v.chu === 'ta' && (v.congTrinh.benthuyen || 0) > 0);
    if (!coBen) return hienThongBao('Cần ít nhất 1 Bến thuyền để đóng tàu.');
    const lt = LOAI_THUYEN.find(x => x.id === loaiId);
    if (!lt) return;
    if (state.taiNguyen.quan < lt.quan || state.taiNguyen.go < lt.go) return hienThongBao(`Cần ${dinhDangSo(lt.quan)} quan và ${lt.go} gỗ.`);
    state.taiNguyen.quan -= lt.quan; state.taiNguyen.go -= lt.go;
    state.hangChoThuyen.push({ loaiId: lt.id, conLai: lt.ngay });
    hienThongBao(`⚓ Đang đóng ${lt.ten} (${lt.ngay} ngày)...`);
    capNhatToanBoUI(); moCuaSo('haiquan'); luuTuDong();
  };
  window.doiThueSuat = v => { state.chinhQuyen.thueSuat = Number(v); const el = document.getElementById('lbl-thue-side'); if (el) el.textContent = v + '%'; capNhatToanBoUI(); };
  window.doiQuocSach = id => { state.chinhQuyen.quocSach = id; hienThongBao('Đã đổi Quốc sách.'); capNhatToanBoUI(); luuTuDong(); };
  window.khaoDan = () => {
    if (state.taiNguyen.quan < 8000) return hienThongBao('Cần 8.000 quan.');
    state.taiNguyen.quan -= 8000; state.chiSo.longDan = gioiHan(state.chiSo.longDan + 6, 0, 100);
    hienThongBao('Đã khao dân (+6 Lòng dân).'); capNhatToanBoUI(); luuTuDong();
  };
  window.phongGian = () => {
    if (state.taiNguyen.quan < 6000) return hienThongBao('Cần 6.000 quan.');
    state.taiNguyen.quan -= 6000; state.chiSo.docLap = gioiHan(state.chiSo.docLap + 5, 0, 100);
    hienThongBao('Đã tăng cường phòng gian (+5 Độc lập).'); capNhatToanBoUI(); luuTuDong();
  };
  window.chieuHien = id => {
    const nv = HIEN_TAI_GOC.find(x => x.id === id);
    if (!nv || state.taiNguyen.quan < nv.phi) return hienThongBao('Chưa đủ ngân khố.');
    state.taiNguyen.quan -= nv.phi; state.hienTaiDaChieu.push(nv.id);
    ghiBienNien(`Chiêu mộ hiền tài ${nv.ten}.`);
    hienThongBao(`Đã chiêu mộ ${nv.ten}!`); capNhatToanBoUI(); moCuaSo('cauhien'); luuTuDong();
  };
  window.boNhiem = (ghe, id) => {
    state.trieuDinh[ghe] = id;
    const nv = HIEN_TAI_GOC.find(x => x.id === id);
    hienThongBao(`Đã bổ nhiệm ${nv.ten}.`); kiemTraThanhTuu(); capNhatToanBoUI(); moCuaSo('cauhien'); luuTuDong();
  };
  window.chonNghienCuu = id => { batDauNghienCuu(id); moCuaSo('nghiencuu'); };
  window.giaoDichCho = loai => {
    const tn = state.taiNguyen;
    if (loai === 'mua_luong' && tn.quan >= 3500) { tn.quan -= 3500; tn.luong += 5000; }
    else if (loai === 'ban_luong' && tn.luong >= 5000) { tn.luong -= 5000; tn.quan += 3500; }
    else if (loai === 'mua_go' && tn.quan >= 2400) { tn.quan -= 2400; tn.go += 300; }
    else if (loai === 'ban_go' && tn.go >= 300) { tn.go -= 300; tn.quan += 2400; }
    else if (loai === 'mua_khoang' && tn.quan >= 3000) { tn.quan -= 3000; tn.khoang += 50; }
    else if (loai === 'ban_khoang' && tn.khoang >= 50) { tn.khoang -= 50; tn.quan += 3000; }
    else return hienThongBao('Không đủ tài nguyên.');
    capNhatToanBoUI(); moCuaSo('cho'); luuTuDong();
  };
  window.giaoDichHang = (id, sl, kieu) => {
    const h = HANG_HOA.find(x => x.id === id); if (!h) return;
    if (kieu === 'mua') {
      if (state.taiNguyen.quan < h.gia * sl) return hienThongBao('Không đủ ngân khố.');
      state.taiNguyen.quan -= h.gia * sl; state.hangKho[id] = (state.hangKho[id] || 0) + sl;
    } else {
      if ((state.hangKho[id] || 0) < sl) return hienThongBao('Không đủ hàng.');
      const giaBan = Math.round(h.gia * (state.taiNguyen.thuongLo > 0 ? 1.15 : 1));
      state.hangKho[id] -= sl; state.taiNguyen.quan += giaBan * sl;
    }
    capNhatToanBoUI(); moCuaSo('cho'); luuTuDong();
  };
  window.ngoaiGiaoAction = (ma, act) => {
    const ng = state.ngoaiGiao[ma]; const p = PHE_PHAI[ma];
    if (!ng || !p) return;
    if (act === 'sugi') {
      if (state.taiNguyen.quan < 2000) return hienThongBao('Cần 2.000 quan.');
      state.taiNguyen.quan -= 2000; ng.quanHe = gioiHan(ng.quanHe + 15, -100, 100);
      ng.hieuChien = Math.max(0, (ng.hieuChien || 0) - 5);
      hienThongBao(`Sứ giả sang ${p.ten} thành công (+15 quan hệ, -5 hiếu chiến).`);
    } else if (act === 'thuong') {
      if (state.taiNguyen.thuongLo >= state.taiNguyen.thuongLoToiDa) return hienThongBao('Đã đạt thương lộ tối đa. Hãy xây thêm Bến thuyền.');
      ng.thongThuong = true; state.taiNguyen.thuongLo += 1;
      hienThongBao(`Đã mở thương lộ với ${p.ten}!`);
    } else if (act === 'tuyenchien') {
      tuyenChien(ma);
    } else if (act === 'cauhoa') {
      if (state.taiNguyen.quan < 5000) return hienThongBao('Cần 5.000 quan.');
      state.taiNguyen.quan -= 5000; ng.chienTranh = false; ng.quanHe = Math.max(-10, ng.quanHe + 25);
      hienThongBao(`Đã ký hoà ước với ${p.ten}.`);
    } else if (act === 'chuhau') {
      ng.chuHau = true; ng.chienTranh = false;
      ghiBienNien(`${p.ten} chấp nhận thần phục làm Chư hầu, tiến cống hằng tháng!`);
      hienThongBao(`👑 ${p.ten} đã thần phục làm Chư hầu!`);
      kiemTraThanhTuu();
    } else if (act === 'mattham') {
      if (state.taiNguyen.quan < 2000) return hienThongBao('Cần 2.000 quan để gài mật thám.');
      state.taiNguyen.quan -= 2000; ng.matTham = Math.min(100, (ng.matTham || 0) + 20);
      hienThongBao(`🕵️ Mạng lưới mật thám tại ${p.ten} đạt ${ng.matTham}%!`);
      kiemTraThanhTuu();
    } else if (act === 'dotkho') {
      if ((ng.matTham || 0) < 30) return hienThongBao('Cần mạng lưới mật thám ≥30%.');
      ng.matTham -= 25;
      state.vung.filter(v => v.chu === ma).forEach(v => { v.don = Math.max(200, Math.round(v.don * 0.85)); });
      ghiBienNien(`Mật thám tập kích đốt kho lương của ${p.ten}, làm suy yếu 15% đồn trú địch!`);
      hienThongBao(`🔥 Mật thám đốt kho thành công tại ${p.ten}!`);
    }
    capNhatToanBoUI(); moCuaSo('ngoaigiao'); luuTuDong();
  };

  window.luuO = i => { luuVaoO(i); moCuaSo('trinhdon'); };
  window.taiO = i => {
    const s = taiTuKhoa(layKhoaSlot(i));
    if (!s) return;
    state = s; luuTuDong(); dongModal(); capNhatToanBoUI(); hienThongBao(`Đã tải ván từ Ô ${i}.`);
  };
  window.xuatTepLuu = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `koh-reign-${state.quocHieu.toLowerCase().replace(/\s+/g, '-')}.json`; a.click();
  };
  window.nhapTepLuu = () => document.getElementById('input-import-save').click();
  document.getElementById('input-import-save').addEventListener('change', e => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || !parsed.thoiGian || !Array.isArray(parsed.vung)) throw new Error('Sai định dạng');
        state = parsed; luuTuDong(); dongModal(); capNhatToanBoUI(); hienThongBao('Đã nạp tệp sao lưu thành công!');
      } catch (err) { hienThongBao('Tệp sao lưu không hợp lệ.'); }
    };
    reader.readAsText(file); e.target.value = '';
  });

  window.veManHinhChinh = () => { tamDung(); luuTuDong(); dongModal(); document.getElementById('app').classList.add('hidden'); hienManHinhKhoiTao(); };
  window.AmThanh = AmThanh;

  /* 10. SLIDE MỞ ĐẦU & HƯỚNG DẪN */
  function moSlideMoDau(idx = 0) {
    const sl = SLIDE_MO_DAU[idx];
    const html = `<div style="text-align:center; padding:12px 6px;"><div style="color:var(--gold-soft); font-size:12px; letter-spacing:2px;">KHỞI ĐẦU · ${sl.so}</div><h3 style="font-family:var(--font-serif); color:var(--gold-bright); font-size:22px; margin:8px 0 12px;">${sl.tieuDe}</h3><p style="font-size:14.5px; color:var(--text-main); max-width:560px; margin:0 auto;">${sl.noiDung}</p></div>`;
    const nut = `<button onclick="dongModal()">Bỏ qua</button>${idx < SLIDE_MO_DAU.length - 1 ? `<button class="primary" onclick="chuyenSlide(${idx + 1})">Tiếp theo →</button>` : `<button class="primary" onclick="dongModal()">Bắt đầu trị quốc</button>`}`;
    moHopThoai('🥁 Koh Reign — Biên niên khởi dựng', html, nut);
  }
  window.chuyenSlide = idx => moSlideMoDau(idx);

  window.moHuongDanNhanh = () => {
    const html = `
      <div class="grid-2">
        <div class="card-item"><div class="card-title">1. Bản đồ Địa hình & Thủy mặc</div><div class="card-desc">Chuyển chế độ Địa hình / Tranh thủy mặc ngay trên bản đồ. Bấm vào 16 Ngư trường ngoài Biển Đông để phái thuyền đánh cá thu lợi hằng tháng.</div></div>
        <div class="card-item"><div class="card-title">2. Tuyên chiến, Hiếu chiến & Mật thám</div><div class="card-desc">Cần Tuyên chiến trước khi xuất binh. Mở rộng quá nhanh đẩy Điểm hiếu chiến ≥50 sẽ tạo Đại liên minh. Dùng Mật thám đốt kho và đòi làm Chư hầu.</div></div>
        <div class="card-item"><div class="card-title">3. 3 Binh chủng khắc chế & Quy thuận</div><div class="card-desc">Bộ > Kỵ > Cung > Bộ. Vùng mới chiếm cần thời gian Quy thuận (hoặc Chiêu an). Đại quân >5.000 cần Dân phu hậu cần.</div></div>
        <div class="card-item"><div class="card-title">4. Tài khoản & Tự động lưu khi thoát</div><div class="card-desc">Đăng nhập tài khoản để lưu riêng tiến trình. Hệ thống tự động lưu khi thoát/đóng tab và tự động tiếp tục khi bạn quay lại.</div></div>
      </div>
    `;
    moHopThoai('📖 Luật chơi nhanh — Koh Reign', html);
  };

  /* 11. ĐIỀU KHIỂN THỜI GIAN & NGĂN DI ĐỘNG */
  function batDauChay() {
    if (dangChay) return;
    dangChay = true;
    document.getElementById('btn-play').textContent = '⏸';
    document.getElementById('pause-banner').classList.add('hidden');
    vongLapTimer = setInterval(() => {
      const buoc = Math.max(1, Math.floor(tocDo / 2));
      for (let i = 0; i < buoc; i++) chayMotNgay(i < buoc - 1);
    }, Math.max(45, 280 / tocDo));
  }
  function tamDung() {
    dangChay = false;
    document.getElementById('btn-play').textContent = '▶';
    if (document.getElementById('pause-banner')) document.getElementById('pause-banner').classList.remove('hidden');
    if (vongLapTimer) { clearInterval(vongLapTimer); vongLapTimer = null; }
  }
  window.moNganDiDong = ben => {
    document.getElementById('panel-left').classList.toggle('open', ben === 'left');
    document.getElementById('panel-right').classList.toggle('open', ben === 'right');
  };
  window.dongNganDiDong = () => {
    document.getElementById('panel-left').classList.remove('open');
    document.getElementById('panel-right').classList.remove('open');
  };

  /* 12. KHỞI ĐỘNG ỨNG DỤNG & TÀI KHOẢN */
  function capNhatKhoiTaiKhoanUI() {
    const loggedInEl = document.getElementById('account-logged-in');
    const authEl = document.getElementById('account-auth');
    if (taiKhoanHienTai) {
      loggedInEl.classList.remove('hidden'); authEl.classList.add('hidden');
      document.getElementById('ui-acc-name').textContent = taiKhoanHienTai.displayName;
      document.getElementById('ui-acc-meta').textContent = `@${taiKhoanHienTai.username} · Đã đăng nhập (tự động lưu khi thoát)`;
      document.getElementById('chk-auto-resume').checked = !!taiKhoanHienTai.autoResume;
    } else {
      loggedInEl.classList.add('hidden'); authEl.classList.remove('hidden');
    }
  }

  function hienManHinhKhoiTao() {
    document.getElementById('screen-start').classList.remove('hidden');
    capNhatKhoiTaiKhoanUI();
    const autoSave = taiTuKhoa(layKhoaAuto());
    const resumeBox = document.getElementById('resume-box');
    if (autoSave && autoSave.thoiGian && autoSave.phienBan === 2) {
      resumeBox.classList.remove('hidden');
      const chuNhan = taiKhoanHienTai ? `của ${taiKhoanHienTai.displayName}` : '(Chế độ Khách)';
      document.getElementById('resume-info').textContent = `${autoSave.quocHieu} ${chuNhan} · ${dinhDangNgayDayDu(autoSave.thoiGian)} · Lưu lúc ${autoSave.luuLuc}`;
    } else resumeBox.classList.add('hidden');

    document.getElementById('diff-list').innerHTML = Object.values(DO_KHO).map(d => `
      <div class="diff-item ${chonDoKhoTam === d.ma ? 'selected' : ''}" onclick="chonDoKho('${d.ma}')">
        <div class="diff-head">
          <span class="diff-radio"></span>
          <span>${d.ten}</span>
          <span style="font-weight:400; color:var(--text-muted); font-size:12.5px;">${d.tomTat}</span>
        </div>
        ${chonDoKhoTam === d.ma ? `<ul class="diff-details">${d.chiTiet.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}
      </div>
    `).join('');
  }
  window.chonDoKho = ma => { chonDoKhoTam = ma; hienManHinhKhoiTao(); };

  function vaoManChoi(laVanMoi) {
    document.getElementById('screen-start').classList.add('hidden');
    document.getElementById('app').classList.remove('hidden');
    MAP.fitVietnam(document.getElementById('map-viewport'));
    capNhatToanBoUI();
    if (laVanMoi) moSlideMoDau(0);
  }

  function chuyenTabAuth(tab) {
    const laLogin = tab === 'login';
    document.getElementById('tab-login').classList.toggle('active', laLogin);
    document.getElementById('tab-register').classList.toggle('active', !laLogin);
    document.getElementById('form-login').classList.toggle('hidden', !laLogin);
    document.getElementById('form-register').classList.toggle('hidden', laLogin);
    document.getElementById('login-error').classList.add('hidden');
    document.getElementById('reg-error').classList.add('hidden');
  }
  document.getElementById('tab-login').onclick = () => chuyenTabAuth('login');
  document.getElementById('tab-register').onclick = () => chuyenTabAuth('register');

  document.getElementById('form-register').addEventListener('submit', async e => {
    e.preventDefault();
    const errEl = document.getElementById('reg-error');
    const username = document.getElementById('reg-username').value.trim().toLowerCase();
    const displayName = document.getElementById('reg-display').value.trim() || username;
    const pass = document.getElementById('reg-password').value;
    const pass2 = document.getElementById('reg-password2').value;
    const baoLoi = msg => { errEl.textContent = msg; errEl.classList.remove('hidden'); };
    if (!/^[a-z0-9_]{3,24}$/.test(username)) return baoLoi('Tên đăng nhập 3–24 ký tự (chữ thường, số, _).');
    if (pass.length < 4) return baoLoi('Mật khẩu cần tối thiểu 4 ký tự.');
    if (pass !== pass2) return baoLoi('Mật khẩu xác nhận không khớp.');
    const ds = docDanhSachTaiKhoan();
    if (ds[username]) return baoLoi('Tên đăng nhập này đã tồn tại.');
    const hash = await bamMatKhau(pass, username);
    const acc = { username, displayName, passwordHash: hash, autoResume: true, createdAt: new Date().toISOString(), lastLoginAt: new Date().toISOString() };
    ds[username] = acc; luuDanhSachTaiKhoan(ds); taiKhoanHienTai = acc;
    try { localStorage.setItem(KHOA_PHIEN, JSON.stringify({ username, loggedInAt: acc.lastLoginAt })); } catch (err) {}
    errEl.classList.add('hidden'); e.target.reset();
    hienThongBao(`Đã lập tài khoản "${displayName}" thành công!`);
    hienManHinhKhoiTao();
  });

  document.getElementById('form-login').addEventListener('submit', async e => {
    e.preventDefault();
    const errEl = document.getElementById('login-error');
    const username = document.getElementById('login-username').value.trim().toLowerCase();
    const pass = document.getElementById('login-password').value;
    const baoLoi = msg => { errEl.textContent = msg; errEl.classList.remove('hidden'); };
    const ds = docDanhSachTaiKhoan(); const acc = ds[username];
    if (!acc) return baoLoi('Không tìm thấy tài khoản này.');
    if (await bamMatKhau(pass, username) !== acc.passwordHash) return baoLoi('Mật khẩu chưa chính xác.');
    acc.lastLoginAt = new Date().toISOString(); ds[username] = acc; luuDanhSachTaiKhoan(ds); taiKhoanHienTai = acc;
    try { localStorage.setItem(KHOA_PHIEN, JSON.stringify({ username, loggedInAt: acc.lastLoginAt })); } catch (err) {}
    errEl.classList.add('hidden'); e.target.reset();
    hienThongBao(`Chào mừng ${acc.displayName} hồi triều!`);
    hienManHinhKhoiTao();
  });

  function thucHienDangXuat() {
    tamDung(); if (state) luuTuDong();
    state = null; taiKhoanHienTai = null;
    try { localStorage.removeItem(KHOA_PHIEN); } catch (e) {}
    dongModal(); document.getElementById('app').classList.add('hidden');
    hienManHinhKhoiTao(); hienThongBao('Đã lưu tiến trình và đăng xuất.');
  }
  document.getElementById('btn-logout').onclick = thucHienDangXuat;
  window.dangXuatTrongGame = thucHienDangXuat;

  document.getElementById('chk-auto-resume').onchange = e => {
    if (!taiKhoanHienTai) return;
    const ds = docDanhSachTaiKhoan();
    if (ds[taiKhoanHienTai.username]) {
      ds[taiKhoanHienTai.username].autoResume = e.target.checked;
      taiKhoanHienTai.autoResume = e.target.checked;
      luuDanhSachTaiKhoan(ds);
    }
  };

  /* Gắn sự kiện điều khiển bản đồ & thanh công cụ */
  document.getElementById('btn-start-new').onclick = () => { state = taoTrangThaiMoi(chonDoKhoTam); luuTuDong(); vaoManChoi(true); };
  document.getElementById('btn-resume-auto').onclick = () => { const s = taiTuKhoa(layKhoaAuto()); if (!s) return; state = s; vaoManChoi(false); };
  document.getElementById('btn-open-guide-start').onclick = () => moHuongDanNhanh();

  document.getElementById('btn-music').onclick = () => AmThanh.chuyenDoi();
  document.getElementById('btn-play').onclick = () => dangChay ? tamDung() : batDauChay();
  document.getElementById('btn-pause-resume').onclick = () => batDauChay();
  document.getElementById('btn-step').onclick = () => {
    const buoc = Number(document.getElementById('sel-step').value || 365);
    tamDung();
    for (let i = 0; i < buoc; i++) chayMotNgay(i < buoc - 1);
    luuTuDong();
    hienThongBao(`Đã tua nhanh ${buoc} ngày đến ${dinhDangNgayDayDu(state.thoiGian)}.`);
  };
  document.querySelectorAll('.spd-btn').forEach(btn => {
    btn.onclick = () => {
      tocDo = Number(btn.dataset.spd);
      document.querySelectorAll('.spd-btn').forEach(b => b.classList.toggle('active', b === btn));
      if (dangChay) { tamDung(); batDauChay(); }
    };
  });
  document.getElementById('btn-regent').onclick = () => {
    state.phuChinh = !state.phuChinh; luuTuDong(); capNhatToanBoUI();
    hienThongBao(state.phuChinh ? 'Đã bật Phụ chính tự động hỗ trợ.' : 'Đã tắt Phụ chính.');
  };
  document.getElementById('btn-menu').onclick = () => moCuaSo('trinhdon');
  document.getElementById('btn-toggle-left').onclick = () => moNganDiDong('left');
  document.getElementById('btn-toggle-right').onclick = () => moNganDiDong('right');

  // Nút chuyển chế độ bản đồ Địa hình <-> Thủy mặc & các lớp bản đồ
  document.getElementById('btn-map-mode').onclick = function() {
    const next = MAP.getMode() === 'diahinh' ? 'thuymac' : 'diahinh';
    MAP.setMode(next);
    this.textContent = next === 'diahinh' ? '⛰️ Địa hình' : '🖌️ Thủy mặc';
    capNhatToanBoUI();
    hienThongBao(next === 'diahinh' ? 'Đã chuyển bản đồ Địa hình sơn hà.' : 'Đã chuyển bản đồ Tranh thủy mặc cổ điển.');
  };
  [['btn-layer-names', 'ten'], ['btn-layer-roads', 'duongBo'], ['btn-layer-sea', 'duongBien'], ['btn-layer-city', 'nhaThanh']].forEach(([id, key]) => {
    const el = document.getElementById(id);
    if (el) el.onclick = () => { el.classList.toggle('active', MAP.toggleLayer(key)); capNhatToanBoUI(); };
  });

  window.addEventListener('beforeunload', () => { if (state) luuTuDong(); });
  window.addEventListener('pagehide', () => { if (state) luuTuDong(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && state) luuTuDong(); });
  window.addEventListener('keydown', e => {
    if (e.code === 'Space' && !document.getElementById('app').classList.contains('hidden') && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
      e.preventDefault(); dangChay ? tamDung() : batDauChay();
    }
  });

  MAP.setupInteractions(document.getElementById('map-viewport'));
  khoiPhucPhienDangNhap();
  const autoSaveKhoiDong = taiTuKhoa(layKhoaAuto());
  if (taiKhoanHienTai && taiKhoanHienTai.autoResume && autoSaveKhoiDong && autoSaveKhoiDong.thoiGian && autoSaveKhoiDong.phienBan === 2) {
    state = autoSaveKhoiDong;
    vaoManChoi(false);
    hienThongBao(`Chào mừng ${taiKhoanHienTai.displayName} quay lại! Đã tự động tiếp tục ván gần nhất.`);
  } else {
    hienManHinhKhoiTao();
  }
})();
