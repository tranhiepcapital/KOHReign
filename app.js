/* ============================================================
 * KOH REIGN — BỘ MÁY MÔ PHỎNG & GIAO DIỆN CHÍNH
 * ============================================================ */
(() => {
  'use strict';

  const {
    DO_KHO, PHE_PHAI, VUNG_GOC, NGU_TRUONG, CONG_TRINH, CONG_NGHE,
    BAC_THE_CHE, QUOC_SACH, HANG_HOA, HIEN_TAI_GOC, SU_KIEN_LICH_SU, SLIDE_MO_DAU
  } = window.KOH_REIGN_DATA;

  /* 1. TIỆN ÍCH CHUẨN HOÁ TIẾNG VIỆT (Đ/đ -> d trước khi bỏ dấu) */
  function chuanHoaTimKiem(chuoi) {
    return String(chuoi || '')
      .replace(/Đ/g, 'D')
      .replace(/đ/g, 'd')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  function dinhDangSo(n) { return Math.round(n || 0).toLocaleString('vi-VN'); }
  function dinhDangNgan(n) {
    const v = Math.round(n || 0);
    if (Math.abs(v) >= 1000000) return (v / 1000000).toFixed(2).replace('.', ',') + ' triệu';
    if (Math.abs(v) >= 10000) return (v / 1000).toFixed(1).replace('.', ',') + ' nghìn';
    return v.toLocaleString('vi-VN');
  }
  function dinhDangNam(nam) {
    if (nam < 0) return `${Math.abs(nam)} TCN`;
    if (nam === 0) return '1 SCN';
    return `${nam}`;
  }
  function dinhDangNgayDayDu(t) { return `ngày ${t.ngay} tháng ${t.thang} năm ${dinhDangNam(t.nam)}`; }
  function gioiHan(v, min, max) { return Math.max(min, Math.min(max, v)); }

  function hienThongBao(noiDung) {
    const wrap = document.getElementById('toast-wrap');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = noiDung;
    wrap.appendChild(el);
    setTimeout(() => el.remove(), 3800);
  }

  /* 2. NHẠC NỀN NGŨ CUNG WEB AUDIO API */
  const AmThanh = {
    bat: false, ctx: null, timer: null,
    tanSoNguCung: [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33],
    chuyenDoi() {
      this.bat = !this.bat;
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
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.4);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 1.45);
    },
    chayNhac() {
      if (this.timer) clearInterval(this.timer);
      this.phatNot(this.tanSoNguCung[0]);
      this.timer = setInterval(() => {
        if (!this.bat) return;
        const f = this.tanSoNguCung[Math.floor(Math.random() * this.tanSoNguCung.length)];
        this.phatNot(f);
      }, 1900);
    }
  };

  /* 3. TRẠNG THÁI, TÀI KHOẢN & LƯU TRỮ (localStorage) */
  const KHOA_LUU_AUTO_MAC_DINH = 'koh_reign_auto_v1';
  const KHOA_LUU_TAY_MAC_DINH = 'koh_reign_slot_';
  const KHOA_TAI_KHOAN = 'koh_reign_accounts_v1';
  const KHOA_PHIEN = 'koh_reign_session_v1';

  let taiKhoanHienTai = null;

  function docDanhSachTaiKhoan() {
    try {
      const raw = localStorage.getItem(KHOA_TAI_KHOAN);
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
  }

  function luuDanhSachTaiKhoan(ds) {
    try { localStorage.setItem(KHOA_TAI_KHOAN, JSON.stringify(ds)); } catch (e) {}
  }

  async function bamMatKhau(matKhau, muoi) {
    const chuoi = `${muoi}::koh_reign::${matKhau}`;
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      try {
        const data = new TextEncoder().encode(chuoi);
        const buf = await window.crypto.subtle.digest('SHA-256', data);
        return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
      } catch (e) {}
    }
    let h = 2166136261;
    for (let i = 0; i < chuoi.length; i++) {
      h ^= chuoi.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'fb_' + (h >>> 0).toString(16);
  }

  function layKhoaAuto() {
    return taiKhoanHienTai ? `koh_reign_auto_u_${taiKhoanHienTai.username}` : KHOA_LUU_AUTO_MAC_DINH;
  }

  function layKhoaSlot(soO) {
    return taiKhoanHienTai ? `koh_reign_slot_u_${taiKhoanHienTai.username}_${soO}` : `${KHOA_LUU_TAY_MAC_DINH}${soO}`;
  }

  function khoiPhucPhienDangNhap() {
    try {
      const raw = localStorage.getItem(KHOA_PHIEN);
      if (!raw) return null;
      const phien = JSON.parse(raw);
      const ds = docDanhSachTaiKhoan();
      if (phien && phien.username && ds[phien.username]) {
        taiKhoanHienTai = ds[phien.username];
        return taiKhoanHienTai;
      }
    } catch (e) {}
    return null;
  }

  let state = null;
  let dangChay = false;
  let tocDo = 4;
  let tabPhai = 'vung';
  let vungDangChon = 'songhong';
  let chonDoKhoTam = 'thuong';
  let vongLapTimer = null;
  let lopBanDo = { ten: true, duongBo: true, duongBien: true, donTru: true };
  let mapView = { x: 0, y: 0, scale: 1 };

  const THANH_TUU = [
    { id: 'ach_thang1', ten: 'Khởi đầu vận nước', moTa: 'Trải qua tháng đầu tiên trị vì.', diem: 50, ktra: s => s.ngayDaChay >= 30 },
    { id: 'ach_xay1', ten: 'Kiến thiết non sông', moTa: 'Hoàn thành công trình đầu tiên.', diem: 50, ktra: s => s.thongKe.congTrinhDaXay >= 1 },
    { id: 'ach_nc1', ten: 'Khai mở trí tuệ', moTa: 'Hoàn thành nghiên cứu công nghệ đầu tiên.', diem: 50, ktra: s => s.congNgheDaXong.length >= 1 },
    { id: 'ach_vung10', ten: 'Mở mang bờ cõi', moTa: 'Kiểm soát từ 10 vùng đất trở lên.', diem: 50, ktra: s => demVungCuaTa(s) >= 10 },
    { id: 'ach_vung13', ten: 'Non sông liền một dải', moTa: 'Mở rộng đủ 13 vùng đất Việt từ Bắc chí Nam.', diem: 50, ktra: s => demVungCuaTa(s) >= 13 },
    { id: 'ach_quan20k', ten: 'Hùng binh vạn chúng', moTa: 'Tổng quân số đạt 20.000 người.', diem: 50, ktra: s => tongQuanCuaTa(s) >= 20000 },
    { id: 'ach_dan1m', ten: 'Dân giàu nước mạnh', moTa: 'Tổng dân số đạt 1.000.000 người.', diem: 50, ktra: s => tongDanCuaTa(s) >= 1000000 },
    { id: 'ach_hientai3', ten: 'Triều đình tụ nghĩa', moTa: 'Bổ nhiệm đủ 3 ghế trọng thần.', diem: 50, ktra: s => Object.values(s.trieuDinh).filter(Boolean).length >= 3 },
    { id: 'ach_nc10', ten: 'Văn hiến rạng rỡ', moTa: 'Hoàn thành 10 công nghệ bất kỳ.', diem: 50, ktra: s => s.congNgheDaXong.length >= 10 },
    { id: 'ach_khongno', ten: 'Quốc khố sung túc', moTa: 'Tích lũy ngân khố đạt 300.000 quan.', diem: 50, ktra: s => s.taiNguyen.quan >= 300000 },
    { id: 'ach_thangtran', ten: 'Bách chiến bách thắng', moTa: 'Giành chiến thắng trận đầu tiên.', diem: 50, ktra: s => s.thongKe.tranThang >= 1 },
    { id: 'ach_100nam', ten: 'Trăm năm bền vững', moTa: 'Dẫn dắt đất nước vượt qua 100 năm lịch sử.', diem: 50, ktra: s => s.ngayDaChay >= 36500 }
  ];

  function taoTrangThaiMoi(maDoKho) {
    const dk = DO_KHO[maDoKho] || DO_KHO.thuong;
    const vung = VUNG_GOC.map(v => {
      const laMay = v.chu !== 'ta' && v.chu !== 'trong';
      return {
        ...v,
        dan: Math.round(v.dan * (laMay ? dk.danMay : 1)),
        don: Math.round(v.don * (laMay ? dk.donMay : 1)),
        sucChua: Math.round(v.dan * 1.45),
        nguonLinh: Math.round(v.dan * 0.012),
        congTrinh: [...v.congTrinh]
      };
    });

    const ngoaiGiao = {};
    Object.values(PHE_PHAI).forEach(p => {
      if (!p.laTa && p.ma !== 'trong') {
        ngoaiGiao[p.ma] = { quanHe: p.quanHe || 0, chienTranh: false, thongThuong: false };
      }
    });

    const hangKho = {};
    HANG_HOA.forEach(h => { hangKho[h.id] = h.moSan ? 10 : 0; });

    return {
      phienBan: 1,
      batDauLuc: new Date().toLocaleString('vi-VN'),
      luuLuc: new Date().toLocaleString('vi-VN'),
      doKho: dk.ma,
      quocHieu: 'Văn Lang',
      quanChu: 'Hùng Vương thứ 1',
      lechSu: 0,
      thoiGian: { ngay: 1, thang: 1, nam: -700 },
      ngayDaChay: 0,
      taiNguyen: { quan: 80000, luong: 204000, go: 4266, khoang: 320, thuongLo: 0, thuongLoToiDa: 4 },
      chiSo: { longDan: 55, quanLuc: 35, kinhTe: 35, vanHien: 40, docLap: 70 },
      chinhQuyen: { bacTheChe: 1, quocSach: 'khuyennong', thueSuat: 18, phe: { tonThat: 55, vanThan: 50, voTuong: 50 } },
      trieuDinh: { lachau: null, lactuong: null, quanlang: null },
      hienTaiDaChieu: [],
      phuChinh: false,
      vung, ngoaiGiao, hangKho,
      hangDaMo: HANG_HOA.filter(h => h.moSan).map(h => h.id),
      congNgheDaXong: [],
      nghienCuuDangChay: null,
      hangChoXay: [],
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
    try {
      localStorage.setItem(layKhoaSlot(soO), JSON.stringify(state));
      hienThongBao(`Đã lưu ván vào Ô ${soO}.`);
    } catch (e) {
      hienThongBao('Không thể lưu vào trình duyệt (hết bộ nhớ cục bộ).');
    }
  }

  function taiTuKhoa(khoa) {
    try {
      const raw = localStorage.getItem(khoa);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  /* 4. BỘ MÁY MÔ PHỎNG THEO NGÀY */
  function tinhThuongTongHop() {
    const t = { thue: 1, luong: 1, tocDoNC: 1, sucDanh: 1, giamLuongQuan: 0, giamKhaiPha: 0 };
    state.congNgheDaXong.forEach(id => {
      const cn = CONG_NGHE.find(x => x.id === id);
      if (!cn || !cn.tacDung) return;
      if (cn.tacDung.heSoThue) t.thue += cn.tacDung.heSoThue;
      if (cn.tacDung.heSoLuong) t.luong += cn.tacDung.heSoLuong;
      if (cn.tacDung.tocDoNC) t.tocDoNC += cn.tacDung.tocDoNC;
      if (cn.tacDung.sucDanh) t.sucDanh += cn.tacDung.sucDanh;
      if (cn.tacDung.giamLuongQuan) t.giamLuongQuan += cn.tacDung.giamLuongQuan;
      if (cn.tacDung.giamKhaiPha) t.giamKhaiPha += cn.tacDung.giamKhaiPha;
    });
    if (state.chinhQuyen.quocSach === 'khuyennong') t.luong += 0.2;
    if (state.chinhQuyen.quocSach === 'luyenbinh') t.sucDanh += 0.15;
    if (state.chinhQuyen.quocSach === 'hochanh') t.tocDoNC += 0.25;
    if (state.chinhQuyen.quocSach === 'khaihoang') t.giamKhaiPha += 0.3;
    const soTruong = state.vung.filter(v => v.chu === 'ta').reduce((a, v) => a + v.congTrinh.filter(c => c === 'truonghoc').length, 0);
    t.tocDoNC += soTruong * 0.12;
    Object.values(state.trieuDinh).forEach(id => {
      if (!id) return;
      const nv = HIEN_TAI_GOC.find(x => x.id === id);
      if (!nv || !nv.thuong) return;
      if (nv.thuong.thue) t.thue += nv.thuong.thue;
      if (nv.thuong.luong) t.luong += nv.thuong.luong;
      if (nv.thuong.tocDoNC) t.tocDoNC += nv.thuong.tocDoNC;
      if (nv.thuong.sucDanh) t.sucDanh += nv.thuong.sucDanh;
    });
    return t;
  }

  function tinhThuChiThang() {
    const b = tinhThuongTongHop();
    const vungTa = state.vung.filter(v => v.chu === 'ta');
    const tongDan = vungTa.reduce((a, v) => a + v.dan, 0);
    const tongQuan = vungTa.reduce((a, v) => a + v.don, 0);
    const thuePct = state.chinhQuyen.thueSuat / 100;

    let thuQuan = Math.round(tongDan * 0.022 * thuePct * b.thue * (1 + state.chiSo.kinhTe / 150));
    let thuLuong = Math.round(tongDan * 0.018 * b.luong);
    let thuGo = 0;
    let thuKhoang = 8;

    vungTa.forEach(v => {
      thuGo += v.goNgay * 30;
      v.congTrinh.forEach(cid => {
        const ct = CONG_TRINH.find(x => x.id === cid);
        if (!ct) return;
        if (ct.tacDung.luong) thuLuong += ct.tacDung.luong;
        if (ct.tacDung.quanThang) thuQuan += ct.tacDung.quanThang;
        if (ct.tacDung.khoangThang) thuKhoang += ct.tacDung.khoangThang;
      });
    });

    thuQuan += state.taiNguyen.thuongLo * Math.round(750 * (state.chinhQuyen.quocSach === 'hoahieu' ? 1.15 : 1));
    const chiQuan = Math.round(tongQuan * 0.35 * (1 - b.giamLuongQuan));
    const chiLuong = Math.round(tongDan * 0.011 + tongQuan * 0.55 * (1 - b.giamLuongQuan));

    return { quanRong: thuQuan - chiQuan, luongRong: thuLuong - chiLuong, goRong: Math.round(thuGo), khoangRong: thuKhoang };
  }

  function chayMotNgay(khongCapNhatUI = false) {
    if (!state) return;
    const t = state.thoiGian;
    const b = tinhThuongTongHop();

    t.ngay += 1;
    state.ngayDaChay += 1;
    let sangThangMoi = false;
    let sangNamMoi = false;

    if (t.ngay > 30) {
      t.ngay = 1;
      t.thang += 1;
      sangThangMoi = true;
      if (t.thang > 12) {
        t.thang = 1;
        t.nam += 1;
        if (t.nam === 0) t.nam = 1;
        sangNamMoi = true;
      }
    }

    for (let i = state.hangChoXay.length - 1; i >= 0; i--) {
      const item = state.hangChoXay[i];
      item.conLai -= 1;
      if (item.conLai <= 0) {
        const v = state.vung.find(x => x.id === item.vungId);
        const ct = CONG_TRINH.find(x => x.id === item.ctId);
        if (v && ct) {
          v.congTrinh.push(ct.id);
          if (ct.tacDung.sucChua) v.sucChua += ct.tacDung.sucChua;
          if (ct.tacDung.goNgay) v.goNgay = +(v.goNgay + ct.tacDung.goNgay).toFixed(1);
          if (ct.tacDung.ld) v.longDan = gioiHan(v.longDan + ct.tacDung.ld, 0, 100);
          if (ct.tacDung.thuongLo) state.taiNguyen.thuongLoToiDa += ct.tacDung.thuongLo;
          if (ct.tacDung.ql) state.chiSo.quanLuc = gioiHan(state.chiSo.quanLuc + ct.tacDung.ql, 0, 100);
          if (ct.tacDung.kt) state.chiSo.kinhTe = gioiHan(state.chiSo.kinhTe + ct.tacDung.kt, 0, 100);
          if (ct.tacDung.vh) state.chiSo.vanHien = gioiHan(state.chiSo.vanHien + ct.tacDung.vh, 0, 100);
          if (ct.tacDung.dl) state.chiSo.docLap = gioiHan(state.chiSo.docLap + ct.tacDung.dl, 0, 100);
          state.thongKe.congTrinhDaXay += 1;
          ghiBienNien(`Hoàn thành ${ct.ten} tại ${v.ten}.`);
          if (!khongCapNhatUI) hienThongBao(`🏗️ Đã xây xong ${ct.ten} tại ${v.ten}!`);
        }
        state.hangChoXay.splice(i, 1);
      }
    }

    if (state.nghienCuuDangChay) {
      state.nghienCuuDangChay.conLai -= b.tocDoNC;
      if (state.nghienCuuDangChay.conLai <= 0) {
        const cn = CONG_NGHE.find(x => x.id === state.nghienCuuDangChay.id);
        if (cn && !state.congNgheDaXong.includes(cn.id)) {
          state.congNgheDaXong.push(cn.id);
          const td = cn.tacDung || {};
          if (td.moHang && !state.hangDaMo.includes(td.moHang)) state.hangDaMo.push(td.moHang);
          if (td.thuongLo) state.taiNguyen.thuongLoToiDa += td.thuongLo;
          if (td.theChe && td.theChe > state.chinhQuyen.bacTheChe) state.chinhQuyen.bacTheChe = td.theChe;
          if (td.ld) state.chiSo.longDan = gioiHan(state.chiSo.longDan + td.ld, 0, 100);
          if (td.ql) state.chiSo.quanLuc = gioiHan(state.chiSo.quanLuc + td.ql, 0, 100);
          if (td.kt) state.chiSo.kinhTe = gioiHan(state.chiSo.kinhTe + td.kt, 0, 100);
          if (td.vh) state.chiSo.vanHien = gioiHan(state.chiSo.vanHien + td.vh, 0, 100);
          if (td.dl) state.chiSo.docLap = gioiHan(state.chiSo.docLap + td.dl, 0, 100);
          ghiBienNien(`Hoàn thành nghiên cứu công nghệ: ${cn.ten}.`);
          if (!khongCapNhatUI) hienThongBao(`🔬 Hoàn thành công nghệ: ${cn.ten}!`);
        }
        state.nghienCuuDangChay = null;
      }
    }

    if (sangThangMoi) {
      const tc = tinhThuChiThang();
      state.taiNguyen.quan = Math.max(0, state.taiNguyen.quan + tc.quanRong);
      state.taiNguyen.luong = Math.max(0, state.taiNguyen.luong + tc.luongRong);
      state.taiNguyen.go = Math.max(0, state.taiNguyen.go + tc.goRong);
      state.taiNguyen.khoang = Math.max(0, state.taiNguyen.khoang + tc.khoangRong);

      const heSoLinh = state.chinhQuyen.quocSach === 'luyenbinh' ? 1.3 : 1;
      state.vung.forEach(v => {
        if (v.chu === 'ta') {
          const tangDan = state.taiNguyen.luong > 0 ? Math.round(v.dan * 0.0022) : -Math.round(v.dan * 0.001);
          v.dan = Math.max(5000, Math.min(v.sucChua, v.dan + tangDan));
          const soDoanhTrai = v.congTrinh.filter(c => c === 'doanhtrai').length;
          v.nguonLinh = Math.min(Math.round(v.dan * 0.05), v.nguonLinh + Math.round((65 + soDoanhTrai * 45) * heSoLinh));
          if (v.nguonLinh > 12 && state.taiNguyen.luong > 10000) {
            const them = Math.min(10, Math.floor(v.nguonLinh * 0.06));
            v.don += them;
            v.nguonLinh -= them;
          }
        } else if (v.chu !== 'trong') {
          const dk = DO_KHO[state.doKho];
          v.dan = Math.round(v.dan * 1.0012);
          v.don = Math.min(Math.round(v.dan * 0.045), v.don + Math.round(12 * dk.moQuanMay));
        }
      });

      const thue = state.chinhQuyen.thueSuat;
      if (thue <= 20) state.chiSo.longDan = gioiHan(state.chiSo.longDan + 0.8, 0, 100);
      else if (thue >= 38) state.chiSo.longDan = gioiHan(state.chiSo.longDan - (thue - 32) * 0.12, 0, 100);

      if (state.phuChinh) chayPhuChinh();
      kiemTraThanhTuu();
      luuTuDong();
    }

    if (sangNamMoi) {
      if (state.chinhQuyen.quocSach === 'khuyennong') state.chiSo.longDan = gioiHan(state.chiSo.longDan + 1, 0, 100);
      if (state.chinhQuyen.quocSach === 'hochanh') state.chiSo.vanHien = gioiHan(state.chiSo.vanHien + 2, 0, 100);
      if (state.chinhQuyen.quocSach === 'hoahieu') {
        Object.values(state.ngoaiGiao).forEach(ng => {
          if (!ng.chienTranh) ng.quanHe = gioiHan(ng.quanHe + 2, -100, 100);
        });
      }
      if (t.nam >= -257 && state.quocHieu === 'Văn Lang') {
        state.quocHieu = 'Âu Lạc';
        state.quanChu = 'An Dương Vương';
        ghiBienNien('Đổi quốc hiệu thành Âu Lạc, xây thành Cổ Loa phòng thủ phương Bắc.');
      } else if (t.nam >= 968 && state.quocHieu !== 'Đại Cồ Việt' && state.quocHieu !== 'Đại Việt') {
        state.quocHieu = 'Đại Cồ Việt';
        state.quanChu = 'Đinh Tiên Hoàng';
      } else if (t.nam >= 1054 && state.quocHieu !== 'Đại Việt') {
        state.quocHieu = 'Đại Việt';
        state.quanChu = 'Lý Thánh Tông';
      }

      const sk = SU_KIEN_LICH_SU.find(x => x.nam === t.nam && !state.suKienDaHien.includes(x.id));
      if (sk) {
        state.suKienDaHien.push(sk.id);
        tamDung();
        hienHopThoaiSuKien(sk);
      }
    }

    if (!khongCapNhatUI) capNhatToanBoUI();
  }

  function chayPhuChinh() {
    if (!state.nghienCuuDangChay) {
      const tiepTheo = CONG_NGHE.find(c => !state.congNgheDaXong.includes(c.id) && (!c.yeuCau || state.congNgheDaXong.includes(c.yeuCau)));
      if (tiepTheo && state.taiNguyen.quan >= tiepTheo.quan * 1.5 && state.taiNguyen.luong >= tiepTheo.luong * 2) {
        batDauNghienCuu(tiepTheo.id, true);
      }
    }
    if (state.hangChoXay.length < 2 && state.taiNguyen.quan > 45000 && state.taiNguyen.go > 400) {
      const vungTa = state.vung.filter(v => v.chu === 'ta');
      const v = vungTa[Math.floor(Math.random() * vungTa.length)];
      if (v) batDauXayCongTrinh(v.id, Math.random() > 0.5 ? 'ruongde' : 'nhadan', true);
    }
  }

  function kiemTraThanhTuu() {
    THANH_TUU.forEach(a => {
      if (!state.thanhTuu.includes(a.id) && a.ktra(state)) {
        state.thanhTuu.push(a.id);
        hienThongBao(`🏆 Mở khóa thành tựu: ${a.ten} (+${a.diem} điểm)`);
      }
    });
  }

  function ghiBienNien(noiDung) {
    state.bienNien.unshift({ ngay: dinhDangNgayDayDu(state.thoiGian), noiDung });
    if (state.bienNien.length > 120) state.bienNien.pop();
  }

  /* 5. HÀNH ĐỘNG NGƯỜI CHƠI */
  function batDauXayCongTrinh(vungId, ctId, imLang = false) {
    const v = state.vung.find(x => x.id === vungId);
    const ct = CONG_TRINH.find(x => x.id === ctId);
    if (!v || !ct || v.chu !== 'ta') return;
    const giam = state.chinhQuyen.quocSach === 'khaihoang' ? 0.7 : 1;
    const phiQuan = Math.round(ct.quan * giam);
    const phiGo = Math.round(ct.go * giam);
    if (state.taiNguyen.quan < phiQuan || state.taiNguyen.go < phiGo) {
      if (!imLang) hienThongBao(`Chưa đủ tài nguyên (cần ${dinhDangSo(phiQuan)} quan và ${dinhDangSo(phiGo)} gỗ).`);
      return;
    }
    state.taiNguyen.quan -= phiQuan;
    state.taiNguyen.go -= phiGo;
    state.hangChoXay.push({ vungId: v.id, tenVung: v.ten, ctId: ct.id, tenCT: ct.ten, conLai: ct.ngay, tongNgay: ct.ngay });
    if (!imLang) {
      hienThongBao(`Đã khởi công ${ct.ten} tại ${v.ten} (${ct.ngay} ngày).`);
      capNhatToanBoUI();
    }
  }

  function chieuQuan(vungId, soLuong) {
    const v = state.vung.find(x => x.id === vungId);
    if (!v || v.chu !== 'ta') return;
    const sl = Math.min(soLuong, v.nguonLinh);
    if (sl <= 0) return hienThongBao('Vùng này hiện đã hết nguồn lính sẵn sàng.');
    const giam = v.congTrinh.includes('trailinh') ? 0.9 : 1;
    const phiQuan = Math.round(sl * 4 * giam);
    const phiLuong = Math.round(sl * 6 * giam);
    if (state.taiNguyen.quan < phiQuan || state.taiNguyen.luong < phiLuong) {
      return hienThongBao(`Không đủ ngân khố hoặc lương thực (cần ${dinhDangSo(phiQuan)} quan, ${dinhDangSo(phiLuong)} lương).`);
    }
    state.taiNguyen.quan -= phiQuan;
    state.taiNguyen.luong -= phiLuong;
    v.nguonLinh -= sl;
    v.don += sl;
    hienThongBao(`Đã chiêu mộ ${dinhDangSo(sl)} binh sĩ tại ${v.ten} (50% Bộ · 30% Cung · 20% Kỵ/Voi).`);
    capNhatToanBoUI();
  }

  function batDauNghienCuu(cnId, imLang = false) {
    if (state.nghienCuuDangChay) {
      if (!imLang) hienThongBao('Đang có một công nghệ khác được nghiên cứu.');
      return;
    }
    const cn = CONG_NGHE.find(x => x.id === cnId);
    if (!cn || state.congNgheDaXong.includes(cn.id)) return;
    if (cn.yeuCau && !state.congNgheDaXong.includes(cn.yeuCau)) {
      if (!imLang) hienThongBao('Cần hoàn thành công nghệ tiền đề trước.');
      return;
    }
    if (state.taiNguyen.quan < cn.quan || state.taiNguyen.luong < cn.luong) {
      if (!imLang) hienThongBao(`Chưa đủ tài nguyên (${dinhDangSo(cn.quan)} quan, ${dinhDangSo(cn.luong)} lương).`);
      return;
    }
    state.taiNguyen.quan -= cn.quan;
    state.taiNguyen.luong -= cn.luong;
    state.nghienCuuDangChay = { id: cn.id, ten: cn.ten, conLai: cn.ngay, tongNgay: cn.ngay };
    if (!imLang) {
      hienThongBao(`Bắt đầu nghiên cứu: ${cn.ten} (${cn.ngay} ngày).`);
      capNhatToanBoUI();
    }
  }

  function khaiPhaHoacTienDanh(mucTieuId) {
    const v = state.vung.find(x => x.id === mucTieuId);
    if (!v || v.chu === 'ta') return;
    const vungGiapTa = v.giap.map(id => state.vung.find(x => x.id === id)).filter(x => x && x.chu === 'ta');
    if (vungGiapTa.length === 0) {
      return hienThongBao('Cần sở hữu ít nhất một vùng đất giáp ranh trước khi tiến quân hoặc khai phá.');
    }

    if (v.chu === 'trong') {
      const b = tinhThuongTongHop();
      const phiQuan = Math.round(6500 * (1 - b.giamKhaiPha));
      const phiLuong = Math.round(9000 * (1 - b.giamKhaiPha));
      if (state.taiNguyen.quan < phiQuan || state.taiNguyen.luong < phiLuong) {
        return hienThongBao(`Cần ${dinhDangSo(phiQuan)} quan và ${dinhDangSo(phiLuong)} lương để khai phá ${v.ten}.`);
      }
      state.taiNguyen.quan -= phiQuan;
      state.taiNguyen.luong -= phiLuong;
      v.chu = 'ta';
      v.don = 500;
      v.longDan = 55;
      v.congTrinh = ['phu'];
      state.chiSo.kinhTe = gioiHan(state.chiSo.kinhTe + 2, 0, 100);
      ghiBienNien(`Khai phá và sáp nhập vùng ${v.ten} vào lãnh thổ ${state.quocHieu}.`);
      hienThongBao(`🚩 Đã khai phá thành công vùng ${v.ten}!`);
      kiemTraThanhTuu();
      capNhatToanBoUI();
      return;
    }

    const tongQuanGiap = vungGiapTa.reduce((a, x) => a + Math.max(0, x.don - 200), 0);
    if (tongQuanGiap < 500) {
      return hienThongBao('Các vùng giáp ranh cần ít nhất 500 quân cơ động (sau khi giữ lại 200 quân đồn trú) để tiến đánh.');
    }
    const b = tinhThuongTongHop();
    const sucTa = tongQuanGiap * b.sucDanh * (1 + state.chiSo.quanLuc / 140);
    const heSoDiaHinh = v.diaHinh === 'Rừng núi' ? 1.2 : (v.diaHinh === 'Cao nguyên' ? 1.15 : 1);
    const heSoThanh = v.congTrinh.includes('thanhluy') ? 1.35 : 1;
    const sucDich = v.don * heSoDiaHinh * heSoThanh;

    const pheDich = v.chu;
    if (state.ngoaiGiao[pheDich]) {
      state.ngoaiGiao[pheDich].chienTranh = true;
      state.ngoaiGiao[pheDich].quanHe = gioiHan(state.ngoaiGiao[pheDich].quanHe - 35, -100, 100);
    }

    if (sucTa >= sucDich) {
      const tonThatTa = Math.round(tongQuanGiap * Math.min(0.45, (sucDich / sucTa) * 0.42));
      let conTru = tonThatTa;
      vungGiapTa.forEach(x => {
        const lay = Math.min(Math.max(0, x.don - 200), conTru);
        x.don -= lay;
        conTru -= lay;
      });
      v.chu = 'ta';
      v.don = Math.max(400, Math.round((tongQuanGiap - tonThatTa) * 0.25));
      v.longDan = 45;
      state.thongKe.tranThang += 1;
      state.chiSo.quanLuc = gioiHan(state.chiSo.quanLuc + 3, 0, 100);
      const tin = `Đại thắng tại ${v.ten}! Đánh bại quân ${PHE_PHAI[pheDich].ten} (tổn thất ${dinhDangSo(tonThatTa)} binh sĩ).`;
      state.chienBao.unshift({ ngay: dinhDangNgayDayDu(state.thoiGian), noiDung: tin });
      ghiBienNien(tin);
      hienThongBao(`⚔️ ${tin}`);
    } else {
      const tonThatTa = Math.round(tongQuanGiap * 0.38);
      let conTru = tonThatTa;
      vungGiapTa.forEach(x => {
        const lay = Math.min(Math.max(0, x.don - 150), conTru);
        x.don -= lay;
        conTru -= lay;
      });
      v.don = Math.max(300, v.don - Math.round(v.don * 0.28));
      state.thongKe.tranThua += 1;
      const tin = `Tiến công ${v.ten} thất bại trước phòng tuyến ${PHE_PHAI[pheDich].ten} (tổn thất ${dinhDangSo(tonThatTa)} quân).`;
      state.chienBao.unshift({ ngay: dinhDangNgayDayDu(state.thoiGian), noiDung: tin });
      ghiBienNien(tin);
      hienThongBao(`💥 ${tin}`);
    }
    kiemTraThanhTuu();
    capNhatToanBoUI();
  }

  /* 6. BẢN ĐỒ SVG TƯƠNG TÁC */
  function veBanDo() {
    const gSea = document.getElementById('layer-sea');
    const gReg = document.getElementById('layer-regions');
    const gRoads = document.getElementById('layer-roads');
    const gLabels = document.getElementById('layer-labels');

    if (lopBanDo.duongBien) {
      let seaHtml = `
        <path d="M500,335 Q545,420 510,540 T440,645" fill="none" stroke="#3b6e8c" stroke-width="1.5" stroke-dasharray="5,5" opacity="0.7" />
        <path d="M500,335 Q575,380 605,495 T615,615" fill="none" stroke="#3b6e8c" stroke-width="1.3" stroke-dasharray="4,5" opacity="0.6" />
      `;
      NGU_TRUONG.forEach(nt => {
        seaHtml += `<circle cx="${nt.x}" cy="${nt.y}" r="4" fill="#5da6ce" opacity="0.85" />
                    <text x="${nt.x}" y="${nt.y + 14}" class="sea-label">${nt.ten}</text>`;
      });
      gSea.innerHTML = seaHtml;
    } else gSea.innerHTML = '';

    gReg.innerHTML = state.vung.map(v => {
      const phe = PHE_PHAI[v.chu] || PHE_PHAI.trong;
      const selClass = v.id === vungDangChon ? 'selected' : '';
      return `<polygon class="region-poly ${selClass}" data-id="${v.id}" points="${v.pts}" fill="${phe.mau}" opacity="${v.chu === 'ta' ? '0.94' : '0.78'}" />`;
    }).join('');

    if (lopBanDo.duongBo) {
      let roadHtml = '';
      const daVe = new Set();
      state.vung.forEach(v => {
        if (v.chu !== 'ta') return;
        v.giap.forEach(gid => {
          const g = state.vung.find(x => x.id === gid);
          if (!g || g.chu !== 'ta') return;
          const key = [v.id, g.id].sort().join('-');
          if (daVe.has(key)) return;
          daVe.add(key);
          roadHtml += `<line x1="${v.cx}" y1="${v.cy}" x2="${g.cx}" y2="${g.cy}" stroke="#f0d599" stroke-width="1.4" stroke-dasharray="3,3" opacity="0.7" pointer-events="none" />`;
        });
      });
      gRoads.innerHTML = roadHtml;
    } else gRoads.innerHTML = '';

    gLabels.innerHTML = state.vung.map(v => {
      let s = '';
      if (lopBanDo.ten) s += `<text x="${v.cx}" y="${v.cy}" class="region-label">${v.ten}</text>`;
      if (lopBanDo.donTru) s += `<text x="${v.cx}" y="${v.cy + 13}" class="region-sublabel">🛡️ ${dinhDangSo(v.don)}</text>`;
      return s;
    }).join('');

    gReg.querySelectorAll('.region-poly').forEach(poly => {
      poly.addEventListener('click', (e) => {
        e.stopPropagation();
        vungDangChon = poly.dataset.id;
        tabPhai = 'vung';
        veBanDo();
        veBangPhai();
        if (window.innerWidth <= 1024) moNganDiDong('right');
      });
    });

    apDungBienDoiBanDo();
  }

  function apDungBienDoiBanDo() {
    document.getElementById('map-world').setAttribute('transform', `translate(${mapView.x} ${mapView.y}) scale(${mapView.scale})`);
  }

  function thietLapTuongTacBanDo() {
    const svg = document.getElementById('map-svg');
    let pointerDown = false, lx = 0, ly = 0;

    svg.addEventListener('pointerdown', e => {
      if (e.target.classList.contains('region-poly')) return;
      pointerDown = true; lx = e.clientX; ly = e.clientY;
      svg.setPointerCapture(e.pointerId);
    });
    svg.addEventListener('pointermove', e => {
      if (!pointerDown) return;
      mapView.x += e.clientX - lx; mapView.y += e.clientY - ly;
      lx = e.clientX; ly = e.clientY;
      apDungBienDoiBanDo();
    });
    svg.addEventListener('pointerup', () => { pointerDown = false; });
    svg.addEventListener('wheel', e => {
      e.preventDefault();
      mapView.scale = gioiHan(mapView.scale * (e.deltaY < 0 ? 1.12 : 0.89), 0.65, 2.8);
      apDungBienDoiBanDo();
    }, { passive: false });

    document.getElementById('btn-zoom-in').onclick = () => { mapView.scale = gioiHan(mapView.scale * 1.18, 0.65, 2.8); apDungBienDoiBanDo(); };
    document.getElementById('btn-zoom-out').onclick = () => { mapView.scale = gioiHan(mapView.scale * 0.85, 0.65, 2.8); apDungBienDoiBanDo(); };
    document.getElementById('btn-zoom-reset').onclick = () => { mapView = { x: 0, y: 0, scale: 1 }; apDungBienDoiBanDo(); };

    const toggleLop = (id, key) => {
      document.getElementById(id).onclick = (e) => {
        lopBanDo[key] = !lopBanDo[key];
        e.currentTarget.classList.toggle('active', lopBanDo[key]);
        veBanDo();
      };
    };
    toggleLop('btn-layer-names', 'ten');
    toggleLop('btn-layer-roads', 'duongBo');
    toggleLop('btn-layer-sea', 'duongBien');
    toggleLop('btn-layer-garrison', 'donTru');
  }

  /* 7. CẬP NHẬT GIAO DIỆN CHÍNH */
  function tinhDiemHienTai() {
    const dk = DO_KHO[state.doKho];
    const diemCoBan = demVungCuaTa() * 120 + state.congNgheDaXong.length * 80 + state.thanhTuu.length * 50 + Math.round(tongDanCuaTa() / 5000);
    return Math.round(diemCoBan * dk.diemHeSo);
  }

  function capNhatToanBoUI() {
    if (!state) return;
    const dk = DO_KHO[state.doKho];
    document.getElementById('ui-nation').textContent = state.quocHieu;
    document.getElementById('ui-ruler').textContent = ` · ${state.quanChu} · Lệch sử ${state.lechSu}`;
    document.getElementById('ui-date').textContent = `${dinhDangNgayDayDu(state.thoiGian)} · ${dk.ten}`;
    const accPill = document.getElementById('ui-account-pill');
    if (accPill) {
      accPill.textContent = taiKhoanHienTai ? `👑 ${taiKhoanHienTai.displayName}` : '👤 Khách';
    }

    const btnRegent = document.getElementById('btn-regent');
    btnRegent.textContent = `🤖 Phụ chính: ${state.phuChinh ? 'Bật' : 'Tắt'}`;
    btnRegent.classList.toggle('active', state.phuChinh);

    document.getElementById('ui-res-strip').innerHTML = [
      ['Ngân khố', dinhDangNgan(state.taiNguyen.quan) + ' quan'],
      ['Lương thực', dinhDangNgan(state.taiNguyen.luong)],
      ['Gỗ', dinhDangSo(state.taiNguyen.go)],
      ['Dân số', dinhDangNgan(tongDanCuaTa())],
      ['Quân số', dinhDangSo(tongQuanCuaTa())],
      ['Lãnh thổ', dinhDangNgan(tongDienTichCuaTa()) + ' km²'],
      ['Thương lộ', `${state.taiNguyen.thuongLo}/${state.taiNguyen.thuongLoToiDa}`],
      ['Điểm', dinhDangSo(tinhDiemHienTai())]
    ].map(([l, v]) => `<div class="res-chip"><span class="lbl">${l}</span><span class="val">${v}</span></div>`).join('');

    document.getElementById('ui-stats-bars').innerHTML = [
      ['Lòng dân', state.chiSo.longDan, 'var(--green)'],
      ['Quân lực', state.chiSo.quanLuc, 'var(--red)'],
      ['Kinh tế', state.chiSo.kinhTe, 'var(--gold)'],
      ['Văn hiến', state.chiSo.vanHien, 'var(--blue)'],
      ['Độc lập', state.chiSo.docLap, 'var(--purple)']
    ].map(([ten, val, mau]) => `
      <div class="stat-row">
        <div class="stat-head"><span>${ten}</span><strong>${Math.round(val)}/100</strong></div>
        <div class="stat-bar"><div class="stat-fill" style="width:${Math.round(val)}%; background:${mau};"></div></div>
      </div>
    `).join('');

    const tc = tinhThuChiThang();
    const dau = n => (n >= 0 ? `+${dinhDangSo(n)}` : dinhDangSo(n));
    document.getElementById('ui-treasury-kv').innerHTML = `
      <div class="kv-item"><span>Ngân khố / tháng</span><strong style="color:${tc.quanRong>=0?'var(--green)':'var(--red)'}">${dau(tc.quanRong)} quan</strong></div>
      <div class="kv-item"><span>Lương thực / tháng</span><strong style="color:${tc.luongRong>=0?'var(--green)':'var(--red)'}">${dau(tc.luongRong)}</strong></div>
      <div class="kv-item"><span>Gỗ khai thác / tháng</span><strong>+${dinhDangSo(tc.goRong)}</strong></div>
      <div class="kv-item"><span>Khoáng quý</span><strong>${dinhDangSo(state.taiNguyen.khoang)} (+${tc.khoangRong}/th)</strong></div>
      <div class="kv-item"><span>Thể chế</span><strong>Bậc ${state.chinhQuyen.bacTheChe}/6</strong></div>
    `;

    const todos = [];
    if (!state.nghienCuuDangChay && state.congNgheDaXong.length < CONG_NGHE.length) todos.push('🔬 Chưa chọn công nghệ nghiên cứu.');
    else if (state.nghienCuuDangChay) todos.push(`🔬 Đang nghiên cứu ${state.nghienCuuDangChay.ten} (còn ${Math.ceil(state.nghienCuuDangChay.conLai)} ngày).`);
    if (state.hangChoXay.length === 0) todos.push('🏗️ Có thể xây thêm công trình tại các vùng.');
    if (Object.values(state.trieuDinh).filter(Boolean).length < 3) todos.push('📜 Ghế triều đình còn trống — vào Cầu hiền để chiêu mộ.');
    document.getElementById('ui-todos').innerHTML = todos.map(x => `<div class="kv-item" style="display:block; color:var(--text-main);">${x}</div>`).join('');

    document.getElementById('ui-legend').innerHTML = ['ta', 'trong', 'thuc', 'so', 'ngo', 'tan', 'ailao', 'chanlap'].map(k => {
      const p = PHE_PHAI[k];
      return `<span class="legend-item"><span class="legend-dot" style="background:${p.mau}"></span>${k === 'ta' ? state.quocHieu : p.ten}</span>`;
    }).join('');

    document.getElementById('badge-tech').textContent = `${state.congNgheDaXong.length}/${CONG_NGHE.length}`;
    document.getElementById('badge-build').textContent = state.hangChoXay.length;
    document.getElementById('badge-ach').textContent = `${state.thanhTuu.length}/${THANH_TUU.length}`;

    veBanDo();
    veBangPhai();
  }

  /* 8. BẢNG CHI TIẾT BÊN PHẢI */
  window.chonTabPhai = function(tab) {
    tabPhai = tab;
    document.querySelectorAll('#panel-right .tab-btn').forEach(b => b.classList.toggle('active', b.dataset.rtab === tab));
    veBangPhai();
  };

  function veBangPhai() {
    const wrap = document.getElementById('ui-right-content');
    if (tabPhai === 'vung') {
      const v = state.vung.find(x => x.id === vungDangChon) || state.vung[0];
      const phe = PHE_PHAI[v.chu] || PHE_PHAI.trong;
      const laCuaTa = v.chu === 'ta';
      let html = `
        <div class="card-item" style="margin-bottom:10px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span class="card-title" style="font-size:16px;">${v.ten}</span>
            <span style="font-size:11.5px; padding:2px 8px; border-radius:99px; background:${phe.mau}; color:#fff;">${laCuaTa ? state.quocHieu : phe.ten}</span>
          </div>
          <div class="card-desc">Địa hình: ${v.diaHinh} · Diện tích: ${dinhDangSo(v.dienTich)} km²</div>
          <div class="kv-list" style="margin-top:6px;">
            <div class="kv-item"><span>Dân số / Chỗ ở</span><strong>${dinhDangSo(v.dan)} / ${dinhDangSo(v.sucChua)}</strong></div>
            <div class="kv-item"><span>Quân đồn trú</span><strong>🛡️ ${dinhDangSo(v.don)}</strong></div>
            <div class="kv-item"><span>Nguồn lính sẵn sàng</span><strong>${dinhDangSo(v.nguonLinh)}</strong></div>
            <div class="kv-item"><span>Sản lượng gỗ / ngày</span><strong>+${v.goNgay}</strong></div>
            <div class="kv-item"><span>Lòng dân vùng</span><strong>${Math.round(v.longDan)}/100</strong></div>
          </div>
        </div>
      `;
      if (laCuaTa) {
        html += `
          <div style="display:flex; gap:6px; margin-bottom:10px;">
            <button class="primary" style="flex:1;" onclick="moVaoThanh('${v.id}')">🏯 Vào thành (Cấp ${v.capThanh})</button>
          </div>
          <div class="card-item" style="margin-bottom:10px;">
            <div class="card-title">Chiêu quân nhanh</div>
            <div class="card-desc">Đội hình chuẩn: 50% Bộ · 30% Cung · 20% Kỵ/Voi</div>
            <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:4px;">
              <button onclick="hanhDongChieuQuan('${v.id}', 200)">+200 quân</button>
              <button onclick="hanhDongChieuQuan('${v.id}', 500)">+500 quân</button>
              <button onclick="hanhDongChieuQuan('${v.id}', 1000)">+1.000 quân</button>
            </div>
          </div>
          <div class="card-item">
            <div class="card-title">Công trình hiện có (${v.congTrinh.length})</div>
            <div class="card-desc">${v.congTrinh.map(cid => {
              if (cid === 'phu') return '🏛️ Phủ trị';
              const ct = CONG_TRINH.find(x => x.id === cid);
              return ct ? `${ct.ico} ${ct.ten}` : cid;
            }).join(' · ')}</div>
          </div>
        `;
      } else {
        const tenNut = v.chu === 'trong' ? '🚩 Khai phá vùng đất này' : `⚔️ Tiến đánh quân ${phe.ten}`;
        html += `
          <button class="${v.chu === 'trong' ? 'primary' : 'danger'}" style="width:100%; padding:10px;" onclick="hanhDongMoRong('${v.id}')">${tenNut}</button>
          <div class="card-desc" style="margin-top:8px;">Lưu ý: Cần sở hữu vùng giáp ranh và chuẩn bị đủ ngân khố hoặc quân cơ động.</div>
        `;
      }
      wrap.innerHTML = html;
    } else if (tabPhai === 'quan') {
      const vungTa = state.vung.filter(v => v.chu === 'ta').sort((a, b) => b.don - a.don);
      wrap.innerHTML = `
        <div class="card-desc" style="margin-bottom:8px;">Tổng quân số toàn quốc: <strong>${dinhDangSo(tongQuanCuaTa())}</strong></div>
        <div class="kv-list">
          ${vungTa.map(v => `<div class="kv-item" style="cursor:pointer;" onclick="chonVungNhanh('${v.id}')"><span>${v.ten}</span><strong>🛡️ ${dinhDangSo(v.don)}</strong></div>`).join('')}
        </div>
      `;
    } else {
      const ghe = [['Lạc hầu (Kinh tế)', 'lachau'], ['Lạc tướng (Quân sự)', 'lactuong'], ['Quan lang (Học thuật)', 'quanlang']];
      wrap.innerHTML = `
        <div class="card-desc" style="margin-bottom:8px;">Trọng thần đang tại chức trong triều:</div>
        ${ghe.map(([tenGhe, key]) => {
          const nv = HIEN_TAI_GOC.find(x => x.id === state.trieuDinh[key]);
          return `<div class="card-item" style="margin-bottom:8px;"><div class="card-title">${tenGhe}</div><div>${nv ? `<strong>${nv.ten}</strong> — <span class="card-desc">${nv.chiSo}</span>` : '<span class="card-desc">Đang bỏ trống</span>'}</div></div>`;
        }).join('')}
        <button class="primary" style="width:100%;" onclick="moCuaSo('cauhien')">📜 Mở bảng Cầu hiền</button>
      `;
    }
  }

  window.hanhDongChieuQuan = (id, sl) => chieuQuan(id, sl);
  window.hanhDongMoRong = (id) => khaiPhaHoacTienDanh(id);
  window.chonVungNhanh = (id) => { vungDangChon = id; tabPhai = 'vung'; veBanDo(); veBangPhai(); };

  /* 9. HỘP THOẠI QUẢN LÝ (TỐI ƯU Ô TÌM KIẾM KHÔNG MẤT CON TRỎ) */
  function moHopThoai(tieuDe, noiDungHtml, chanTrangHtml = '<button onclick="dongModal()">Đóng</button>') {
    const root = document.getElementById('modal-root');
    root.innerHTML = `
      <div class="modal-card" onclick="event.stopPropagation()">
        <div class="modal-header">
          <h2>${tieuDe}</h2>
          <button onclick="dongModal()">✕</button>
        </div>
        <div class="modal-body">${noiDungHtml}</div>
        <div class="modal-footer">${chanTrangHtml}</div>
      </div>
    `;
    root.classList.remove('hidden');
    root.onclick = () => dongModal();
  }
  window.dongModal = function() { document.getElementById('modal-root').classList.add('hidden'); };

  window.moVaoThanh = function(vungId) {
    const v = state.vung.find(x => x.id === vungId);
    if (!v) return;
    const html = `
      <div class="card-desc" style="margin-bottom:10px;">
        Thành trì <strong>${v.ten}</strong> (Cấp ${v.capThanh}) · Dân số ${dinhDangSo(v.dan)} · Đồn trú ${dinhDangSo(v.don)}. Nhấn vào từng công trình để khởi công.
      </div>
      <div class="city-grid">
        ${CONG_TRINH.map(ct => {
          const soLuong = v.congTrinh.filter(x => x === ct.id).length;
          return `
            <div class="city-plot">
              <div class="ico">${ct.ico}</div>
              <div style="font-weight:700; color:var(--gold); font-size:13px;">${ct.ten} (${soLuong})</div>
              <div class="card-desc" style="font-size:11.5px;">${ct.moTa}</div>
              <div style="font-size:11px; color:var(--text-muted);">${dinhDangSo(ct.quan)} quan · ${ct.go} gỗ · ${ct.ngay} ngày</div>
              <button style="width:100%; margin-top:auto;" onclick="xayTuThanh('${v.id}','${ct.id}')">Xây mới</button>
            </div>
          `;
        }).join('')}
      </div>
    `;
    moHopThoai(`🏯 Thành trì ${v.ten}`, html);
  };
  window.xayTuThanh = (vungId, ctId) => { batDauXayCongTrinh(vungId, ctId); moVaoThanh(vungId); };

  function hienHopThoaiSuKien(sk) {
    const html = `
      <div style="font-size:14.5px; margin-bottom:14px;">${sk.moTa}</div>
      <div style="display:flex; flex-direction:column; gap:8px;">
        ${sk.luaChon.map((lc, i) => `<button style="text-align:left; padding:11px 14px;" onclick="chonSuKien('${sk.id}', ${i})"><strong>${i + 1}.</strong> ${lc.ten}</button>`).join('')}
      </div>
    `;
    moHopThoai(`📜 Sự kiện năm ${dinhDangNam(sk.nam)}: ${sk.tieuDe}`, html, '');
    document.getElementById('modal-root').onclick = null;
  }
  window.chonSuKien = function(skId, idx) {
    const sk = SU_KIEN_LICH_SU.find(x => x.id === skId);
    if (!sk || !sk.luaChon[idx]) return;
    const lc = sk.luaChon[idx];
    lc.hanhDong(state, gioiHan);
    state.lechSu += lc.lechSu;
    ghiBienNien(`Sự kiện "${sk.tieuDe}": chọn phương án "${lc.ten}".`);
    dongModal();
    capNhatToanBoUI();
  };

  function veDanhSachCauHien(tuKhoaGoc = '') {
    const tuKhoa = chuanHoaTimKiem(tuKhoaGoc);
    const ds = HIEN_TAI_GOC.filter(nv => !tuKhoa || chuanHoaTimKiem(nv.ten + ' ' + nv.chiSo).includes(tuKhoa));
    return ds.map(nv => {
      const daChieu = state.hienTaiDaChieu.includes(nv.id);
      return `
        <div class="card-item ${daChieu?'done':''}">
          <div class="card-title">${nv.ten}</div>
          <div class="card-desc">${nv.chiSo}</div>
          <div style="font-size:12px; color:var(--text-muted);">Lễ chiêu hiền: ${dinhDangSo(nv.phi)} quan</div>
          ${!daChieu
            ? `<button class="primary" onclick="chieuHien('${nv.id}')">Chiêu mộ</button>`
            : `<div style="display:flex; gap:5px; flex-wrap:wrap;">
                <button onclick="boNhiem('lachau','${nv.id}')">Ghế Lạc hầu</button>
                <button onclick="boNhiem('lactuong','${nv.id}')">Ghế Lạc tướng</button>
                <button onclick="boNhiem('quanlang','${nv.id}')">Ghế Quan lang</button>
               </div>`}
        </div>
      `;
    }).join('') || '<div class="card-desc">Không tìm thấy hiền tài phù hợp.</div>';
  }

  function veDanhSachNghienCuu(tuKhoaGoc = '') {
    const tuKhoa = chuanHoaTimKiem(tuKhoaGoc);
    const ds = CONG_NGHE.filter(cn => !tuKhoa || chuanHoaTimKiem(cn.ten + ' ' + cn.nhanh + ' ' + cn.moTa).includes(tuKhoa));
    return ds.map(cn => {
      const xong = state.congNgheDaXong.includes(cn.id);
      const dang = state.nghienCuuDangChay && state.nghienCuuDangChay.id === cn.id;
      const duDieuKien = !cn.yeuCau || state.congNgheDaXong.includes(cn.yeuCau);
      const yeuCauTen = cn.yeuCau ? (CONG_NGHE.find(x => x.id === cn.yeuCau)?.ten || '') : '';
      return `
        <div class="card-item ${xong?'done':''}">
          <div style="display:flex; justify-content:space-between;">
            <span class="card-title">${cn.ten}</span>
            <span style="font-size:11px; color:var(--gold-soft);">${cn.nhanh}</span>
          </div>
          <div class="card-desc">${cn.moTa}</div>
          <div style="font-size:11.5px; color:var(--text-muted);">${dinhDangSo(cn.quan)} quan · ${dinhDangSo(cn.luong)} lương · ${cn.ngay} ngày ${yeuCauTen ? '· Cần: '+yeuCauTen : ''}</div>
          ${xong
            ? '<span style="color:var(--green); font-weight:700; font-size:12px;">✓ Đã hoàn thành</span>'
            : (dang
              ? '<span style="color:var(--gold); font-weight:700; font-size:12px;">⏳ Đang tiến hành...</span>'
              : `<button ${!duDieuKien || state.nghienCuuDangChay ? 'disabled' : 'class="primary"'} onclick="chonNghienCuu('${cn.id}')">Nghiên cứu</button>`)}
        </div>
      `;
    }).join('') || '<div class="card-desc">Không tìm thấy công nghệ phù hợp.</div>';
  }

  function veDanhSachBienNien(tuKhoaGoc = '') {
    const tuKhoa = chuanHoaTimKiem(tuKhoaGoc);
    const ds = state.bienNien.filter(x => !tuKhoa || chuanHoaTimKiem(x.ngay + ' ' + x.noiDung).includes(tuKhoa));
    return ds.map(x => `<div class="card-item" style="margin-bottom:7px;"><div class="card-desc">${x.ngay}</div><div>${x.noiDung}</div></div>`).join('') || '<div class="card-desc">Không có mục biên niên phù hợp.</div>';
  }

  window.locDanhSachModal = function(loai, val) {
    const el = document.getElementById('modal-search-results');
    if (!el) return;
    if (loai === 'cauhien') el.innerHTML = veDanhSachCauHien(val);
    else if (loai === 'nghiencuu') el.innerHTML = veDanhSachNghienCuu(val);
    else if (loai === 'biennien') el.innerHTML = veDanhSachBienNien(val);
  };

  window.moCuaSo = function(loai, sub = '') {
    if (loai === 'chinhquyen') {
      const tab = sub || 'bomay';
      let body = `
        <div class="tabs">
          <button class="tab-btn ${tab==='bomay'?'active':''}" onclick="moCuaSo('chinhquyen','bomay')">Bộ máy & Thể chế</button>
          <button class="tab-btn ${tab==='thietlap'?'active':''}" onclick="moCuaSo('chinhquyen','thietlap')">Quốc sách & Thuế</button>
          <button class="tab-btn ${tab==='chienbao'?'active':''}" onclick="moCuaSo('chinhquyen','chienbao')">Chiến báo</button>
        </div>
      `;
      if (tab === 'bomay') {
        body += `
          <div class="card-item" style="margin-bottom:12px;">
            <div class="card-title">Bậc thể chế hiện tại: ${BAC_THE_CHE[state.chinhQuyen.bacTheChe - 1]}</div>
            <div class="card-desc">Nghiên cứu nhánh Thể chế để nâng cấp bộ máy hành chính và mở khóa chỉ số thưởng.</div>
          </div>
          <div class="grid-3">
            <div class="card-item"><div class="card-title">Phe Tôn thất</div><strong>Ảnh hưởng: ${state.chinhQuyen.phe.tonThat}%</strong><div class="card-desc">Giữ ổn định ngai vàng và độc lập.</div></div>
            <div class="card-item"><div class="card-title">Phe Văn thần</div><strong>Ảnh hưởng: ${state.chinhQuyen.phe.vanThan}%</strong><div class="card-desc">Thúc đẩy nghiên cứu và văn hiến.</div></div>
            <div class="card-item"><div class="card-title">Phe Võ tướng</div><strong>Ảnh hưởng: ${state.chinhQuyen.phe.voTuong}%</strong><div class="card-desc">Tăng cường sức mạnh quân đội.</div></div>
          </div>
        `;
      } else if (tab === 'thietlap') {
        body += `
          <div class="card-item" style="margin-bottom:12px;">
            <div class="card-title">Thuế suất toàn quốc: <span id="lbl-thue">${state.chinhQuyen.thueSuat}%</span></div>
            <input type="range" min="5" max="60" value="${state.chinhQuyen.thueSuat}" style="width:100%;" oninput="doiThueSuat(this.value)" />
            <div class="card-desc">Thuế thấp (≤20%) giúp tăng Lòng dân; thuế cao tăng ngân khố nhanh nhưng dễ gây bất ổn.</div>
            <div style="display:flex; gap:8px; margin-top:8px; flex-wrap:wrap;">
              <button onclick="khaoDan()">🎉 Khao dân (-8.000 quan, +6 Lòng dân)</button>
              <button onclick="phongGian()">👁️ Phòng gian (-6.000 quan, +5 Độc lập)</button>
            </div>
          </div>
          <div style="font-weight:700; color:var(--gold); margin-bottom:8px;">Chọn Quốc sách hiện hành</div>
          <div class="grid-2">
            ${QUOC_SACH.map(qs => `
              <div class="card-item ${state.chinhQuyen.quocSach===qs.id?'done':''}">
                <div class="card-title">${qs.ten}</div>
                <div class="card-desc">${qs.moTa}</div>
                <button class="${state.chinhQuyen.quocSach===qs.id?'primary':''}" onclick="doiQuocSach('${qs.id}')">${state.chinhQuyen.quocSach===qs.id?'Đang áp dụng':'Chọn quốc sách'}</button>
              </div>
            `).join('')}
          </div>
        `;
      } else {
        body += state.chienBao.length === 0
          ? '<div class="card-desc">Chưa có chiến báo nào trong ván này.</div>'
          : state.chienBao.map(cb => `<div class="card-item" style="margin-bottom:8px;"><div class="card-desc">${cb.ngay}</div><div>${cb.noiDung}</div></div>`).join('');
      }
      moHopThoai('🏛️ Chính quyền & Quốc sách', body);
    }

    else if (loai === 'cauhien') {
      const body = `
        <input class="search-input" placeholder="Tìm hiền tài (gõ có dấu hoặc không dấu, ví dụ: dao duy tu, tran quoc tuan)..." oninput="locDanhSachModal('cauhien', this.value)" />
        <div id="modal-search-results" class="grid-2">${veDanhSachCauHien('')}</div>
      `;
      moHopThoai('📜 Cầu hiền & Bổ nhiệm triều đình', body);
    }

    else if (loai === 'nghiencuu') {
      const dangNC = state.nghienCuuDangChay
        ? `<div class="card-item done" style="margin-bottom:10px;"><strong>Đang nghiên cứu:</strong> ${state.nghienCuuDangChay.ten} (còn ${Math.ceil(state.nghienCuuDangChay.conLai)}/${state.nghienCuuDangChay.tongNgay} ngày)</div>`
        : '';
      const body = `
        ${dangNC}
        <input class="search-input" placeholder="Tìm công nghệ theo tên hoặc nhánh (ví dụ: dap de, binh bi, nong tang)..." oninput="locDanhSachModal('nghiencuu', this.value)" />
        <div id="modal-search-results" class="grid-2">${veDanhSachNghienCuu('')}</div>
      `;
      moHopThoai('🔬 Cây công nghệ 7 nhánh', body);
    }

    else if (loai === 'cho') {
      const body = `
        <div class="grid-3" style="margin-bottom:14px;">
          <div class="card-item">
            <div class="card-title">Lương thực (Kho: ${dinhDangSo(state.taiNguyen.luong)})</div>
            <div class="card-desc">Tỷ giá: 5.000 lương ↔ 3.500 quan</div>
            <div style="display:flex; gap:6px;"><button onclick="giaoDichCho('mua_luong')">Mua +5k</button><button onclick="giaoDichCho('ban_luong')">Bán -5k</button></div>
          </div>
          <div class="card-item">
            <div class="card-title">Gỗ (Kho: ${dinhDangSo(state.taiNguyen.go)})</div>
            <div class="card-desc">Tỷ giá: 300 gỗ ↔ 2.400 quan</div>
            <div style="display:flex; gap:6px;"><button onclick="giaoDichCho('mua_go')">Mua +300</button><button onclick="giaoDichCho('ban_go')">Bán -300</button></div>
          </div>
          <div class="card-item">
            <div class="card-title">Khoáng quý (Kho: ${dinhDangSo(state.taiNguyen.khoang)})</div>
            <div class="card-desc">Tỷ giá: 50 khoáng ↔ 3.000 quan</div>
            <div style="display:flex; gap:6px;"><button onclick="giaoDichCho('mua_khoang')">Mua +50</button><button onclick="giaoDichCho('ban_khoang')">Bán -50</button></div>
          </div>
        </div>
        <div style="font-weight:700; color:var(--gold); margin-bottom:8px;">Hàng hoá chiến lược (Thương lộ đang mở: ${state.taiNguyen.thuongLo}/${state.taiNguyen.thuongLoToiDa})</div>
        <div class="grid-3">
          ${HANG_HOA.map(h => {
            const mo = state.hangDaMo.includes(h.id);
            const giaBan = Math.round(h.gia * (state.taiNguyen.thuongLo > 0 ? 1.15 : 1));
            return `
              <div class="card-item" style="opacity:${mo?1:0.55}">
                <div class="card-title">${h.ten} ${mo ? `(Kho: ${state.hangKho[h.id]||0})` : '🔒'}</div>
                <div class="card-desc">${h.moTa}</div>
                ${mo ? `<div style="display:flex; gap:6px;">
                  <button onclick="giaoDichHang('${h.id}', 5, 'mua')">Mua 5 (${dinhDangSo(h.gia*5)})</button>
                  <button onclick="giaoDichHang('${h.id}', 5, 'ban')">Bán 5 (+${dinhDangSo(giaBan*5)})</button>
                </div>` : '<span class="card-desc">Cần mở qua Nghiên cứu</span>'}
              </div>
            `;
          }).join('')}
        </div>
      `;
      moHopThoai('⚖️ Chợ & Hàng hoá chiến lược', body);
    }

    else if (loai === 'congtrinh') {
      const vungTa = state.vung.filter(v => v.chu === 'ta');
      const body = `
        <div class="card-desc" style="margin-bottom:10px;">Quản lý tập trung toàn bộ các vùng thuộc ${state.quocHieu}. Nhấn "Vào thành" để xây dựng.</div>
        <table class="data-table">
          <thead><tr><th>Vùng</th><th>Dân số</th><th>Đồn trú</th><th>Công trình</th><th>Thao tác</th></tr></thead>
          <tbody>
            ${vungTa.map(v => `<tr><td><strong>${v.ten}</strong></td><td>${dinhDangSo(v.dan)}</td><td>${dinhDangSo(v.don)}</td><td>${v.congTrinh.length}</td><td><button onclick="moVaoThanh('${v.id}')">🏯 Vào thành</button></td></tr>`).join('')}
          </tbody>
        </table>
      `;
      moHopThoai('🏗️ Công trình các vùng', body);
    }

    else if (loai === 'dangxay') {
      const body = state.hangChoXay.length === 0
        ? '<div class="card-desc">Hiện không có công trình nào đang khởi công.</div>'
        : `<table class="data-table"><thead><tr><th>Vùng</th><th>Công trình</th><th>Còn lại</th></tr></thead><tbody>${state.hangChoXay.map(x => `<tr><td>${x.tenVung}</td><td>${x.tenCT}</td><td>${x.conLai}/${x.tongNgay} ngày</td></tr>`).join('')}</tbody></table>`;
      moHopThoai('🔨 Danh sách đang xây dựng', body);
    }

    else if (loai === 'ngoaigiao') {
      const body = `
        <div class="card-desc" style="margin-bottom:10px;">Thương lộ đang mở: <strong>${state.taiNguyen.thuongLo}/${state.taiNguyen.thuongLoToiDa}</strong>.</div>
        <table class="data-table">
          <thead><tr><th>Quốc gia</th><th>Quan hệ</th><th>Trạng thái</th><th>Hành động</th></tr></thead>
          <tbody>
            ${Object.entries(state.ngoaiGiao).map(([ma, ng]) => {
              const p = PHE_PHAI[ma];
              const trangThai = ng.chienTranh ? '<span style="color:var(--red);">Đang chiến tranh</span>' : (ng.thongThuong ? '<span style="color:var(--green);">Đang thông thương</span>' : 'Hoà bình');
              return `
                <tr>
                  <td><span class="legend-dot" style="background:${p.mau}; margin-right:6px;"></span><strong>${p.ten}</strong></td>
                  <td>${ng.quanHe > 0 ? '+'+ng.quanHe : ng.quanHe}</td>
                  <td>${trangThai}</td>
                  <td style="display:flex; gap:5px; flex-wrap:wrap;">
                    <button onclick="ngoaiGiaoAction('${ma}','sugi')">Gửi sứ (-2.000q)</button>
                    ${!ng.chienTranh && !ng.thongThuong ? `<button onclick="ngoaiGiaoAction('${ma}','thuong')">Mở thương lộ</button>` : ''}
                    ${ng.chienTranh ? `<button class="primary" onclick="ngoaiGiaoAction('${ma}','cauhoa')">Cầu hoà (-5.000q)</button>` : ''}
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      `;
      moHopThoai('🤝 Ngoại giao & Liên minh', body);
    }

    else if (loai === 'quandoi') {
      const vungTa = state.vung.filter(v => v.chu === 'ta');
      const body = `
        <div class="card-desc" style="margin-bottom:10px;">Tổng quân lực hiện tại: <strong>${dinhDangSo(tongQuanCuaTa())}</strong> binh sĩ.</div>
        <table class="data-table">
          <thead><tr><th>Vùng</th><th>Đồn trú</th><th>Nguồn lính</th><th>Chiêu quân</th></tr></thead>
          <tbody>
            ${vungTa.map(v => `<tr><td><strong>${v.ten}</strong></td><td>🛡️ ${dinhDangSo(v.don)}</td><td>${dinhDangSo(v.nguonLinh)}</td><td><button onclick="chieuQuanTrongModal('${v.id}', 300)">+300</button> <button onclick="chieuQuanTrongModal('${v.id}', 800)">+800</button></td></tr>`).join('')}
          </tbody>
        </table>
      `;
      moHopThoai('⚔️ Quản lý Quân đội', body);
    }

    else if (loai === 'thanhtuu') {
      const body = `
        <div class="card-desc" style="margin-bottom:10px;">Đã mở <strong>${state.thanhTuu.length}/${THANH_TUU.length}</strong> thành tựu · Tổng điểm: <strong>${dinhDangSo(tinhDiemHienTai())}</strong></div>
        <div class="grid-2">
          ${THANH_TUU.map(a => {
            const mo = state.thanhTuu.includes(a.id);
            return `<div class="card-item ${mo?'done':''}"><div class="card-title">${mo ? '🏆' : '🔒'} ${a.ten} (+${a.diem}đ)</div><div class="card-desc">${a.moTa}</div></div>`;
          }).join('')}
        </div>
      `;
      moHopThoai('🏆 Thành tựu & Điểm xếp hạng', body);
    }

    else if (loai === 'biennien') {
      const body = `
        <input class="search-input" placeholder="Tìm sự kiện trong biên niên sử..." oninput="locDanhSachModal('biennien', this.value)" />
        <div id="modal-search-results">${veDanhSachBienNien('')}</div>
      `;
      moHopThoai('📖 Biên niên sử', body);
    }

    else if (loai === 'trinhdon') {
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

  window.doiThueSuat = v => { state.chinhQuyen.thueSuat = Number(v); document.getElementById('lbl-thue').textContent = v + '%'; capNhatToanBoUI(); };
  window.doiQuocSach = id => { state.chinhQuyen.quocSach = id; hienThongBao('Đã đổi Quốc sách.'); capNhatToanBoUI(); moCuaSo('chinhquyen', 'thietlap'); };
  window.khaoDan = () => {
    if (state.taiNguyen.quan < 8000) return hienThongBao('Cần 8.000 quan để khao dân.');
    state.taiNguyen.quan -= 8000;
    state.chiSo.longDan = gioiHan(state.chiSo.longDan + 6, 0, 100);
    hienThongBao('Đã khao dân khắp các vùng (+6 Lòng dân).');
    capNhatToanBoUI();
  };
  window.phongGian = () => {
    if (state.taiNguyen.quan < 6000) return hienThongBao('Cần 6.000 quan để tăng cường phòng gian.');
    state.taiNguyen.quan -= 6000;
    state.chiSo.docLap = gioiHan(state.chiSo.docLap + 5, 0, 100);
    hienThongBao('Đã siết chặt phòng gian bảo mật (+5 Độc lập).');
    capNhatToanBoUI();
  };
  window.chieuHien = id => {
    const nv = HIEN_TAI_GOC.find(x => x.id === id);
    if (!nv || state.taiNguyen.quan < nv.phi) return hienThongBao('Chưa đủ ngân khố để chiêu hiền.');
    state.taiNguyen.quan -= nv.phi;
    state.hienTaiDaChieu.push(nv.id);
    ghiBienNien(`Chiêu mộ thành công hiền tài ${nv.ten}.`);
    hienThongBao(`Đã chiêu mộ ${nv.ten}! Hãy bổ nhiệm vào ghế triều đình.`);
    capNhatToanBoUI();
    moCuaSo('cauhien');
  };
  window.boNhiem = (ghe, id) => {
    state.trieuDinh[ghe] = id;
    const nv = HIEN_TAI_GOC.find(x => x.id === id);
    hienThongBao(`Đã bổ nhiệm ${nv.ten} giữ trọng trách.`);
    kiemTraThanhTuu();
    capNhatToanBoUI();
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
    else return hienThongBao('Không đủ tài nguyên để giao dịch.');
    capNhatToanBoUI();
    moCuaSo('cho');
  };
  window.giaoDichHang = (id, sl, kieu) => {
    const h = HANG_HOA.find(x => x.id === id);
    if (!h) return;
    if (kieu === 'mua') {
      if (state.taiNguyen.quan < h.gia * sl) return hienThongBao('Không đủ ngân khố.');
      state.taiNguyen.quan -= h.gia * sl;
      state.hangKho[id] = (state.hangKho[id] || 0) + sl;
    } else {
      if ((state.hangKho[id] || 0) < sl) return hienThongBao('Không đủ hàng trong kho.');
      const giaBan = Math.round(h.gia * (state.taiNguyen.thuongLo > 0 ? 1.15 : 1));
      state.hangKho[id] -= sl;
      state.taiNguyen.quan += giaBan * sl;
    }
    capNhatToanBoUI();
    moCuaSo('cho');
  };
  window.ngoaiGiaoAction = (ma, act) => {
    const ng = state.ngoaiGiao[ma];
    const p = PHE_PHAI[ma];
    if (!ng || !p) return;
    if (act === 'sugi') {
      if (state.taiNguyen.quan < 2000) return hienThongBao('Cần 2.000 quan để cử sứ giả.');
      state.taiNguyen.quan -= 2000;
      ng.quanHe = gioiHan(ng.quanHe + 15, -100, 100);
      hienThongBao(`Sứ giả sang ${p.ten} thành công (+15 quan hệ).`);
    } else if (act === 'thuong') {
      if (state.taiNguyen.thuongLo >= state.taiNguyen.thuongLoToiDa) return hienThongBao('Đã đạt số thương lộ tối đa. Hãy xây thêm Bến thuyền.');
      ng.thongThuong = true;
      state.taiNguyen.thuongLo += 1;
      hienThongBao(`Đã mở thương lộ giao thương với ${p.ten}!`);
    } else if (act === 'cauhoa') {
      if (state.taiNguyen.quan < 5000) return hienThongBao('Cần 5.000 quan lễ vật cầu hoà.');
      state.taiNguyen.quan -= 5000;
      ng.chienTranh = false;
      ng.quanHe = Math.max(-10, ng.quanHe + 25);
      hienThongBao(`Đã ký hoà ước với ${p.ten}.`);
    }
    capNhatToanBoUI();
    moCuaSo('ngoaigiao');
  };
  window.chieuQuanTrongModal = (id, sl) => { chieuQuan(id, sl); moCuaSo('quandoi'); };
  window.luuO = i => { luuVaoO(i); moCuaSo('trinhdon'); };
  window.taiO = i => {
    const s = taiTuKhoa(layKhoaSlot(i));
    if (!s) return;
    state = s;
    luuTuDong();
    dongModal();
    capNhatToanBoUI();
    hienThongBao(`Đã tải ván từ Ô ${i}.`);
  };
  window.xuatTepLuu = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `koh-reign-${state.quocHieu.toLowerCase().replace(/\s+/g,'-')}.json`;
    a.click();
  };
  window.nhapTepLuu = () => document.getElementById('input-import-save').click();
  document.getElementById('input-import-save').addEventListener('change', e => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || !parsed.thoiGian || !Array.isArray(parsed.vung)) throw new Error('Sai định dạng');
        state = parsed;
        luuTuDong();
        dongModal();
        capNhatToanBoUI();
        hienThongBao('Đã nạp tệp sao lưu Koh Reign thành công!');
      } catch (err) {
        hienThongBao('Tệp sao lưu không hợp lệ.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  });

  window.veManHinhChinh = () => {
    tamDung();
    luuTuDong();
    dongModal();
    document.getElementById('app').classList.add('hidden');
    hienManHinhKhoiTao();
  };
  window.AmThanh = AmThanh;

  /* 10. HƯỚNG DẪN & ĐOẠN MỞ ĐẦU 5 SLIDE */
  function moSlideMoDau(idx = 0) {
    const sl = SLIDE_MO_DAU[idx];
    const html = `
      <div style="text-align:center; padding:12px 6px;">
        <div style="color:var(--gold-soft); font-size:12px; letter-spacing:2px;">KHỞI ĐẦU · ${sl.so}</div>
        <h3 style="font-family:var(--font-serif); color:var(--gold); font-size:22px; margin:8px 0 12px;">${sl.tieuDe}</h3>
        <p style="font-size:15px; color:var(--text-main); max-width:560px; margin:0 auto;">${sl.noiDung}</p>
      </div>
    `;
    const nut = `
      <button onclick="dongModal()">Bỏ qua</button>
      ${idx < SLIDE_MO_DAU.length - 1
        ? `<button class="primary" onclick="chuyenSlide(${idx + 1})">Tiếp theo →</button>`
        : `<button class="primary" onclick="dongModal()">Bắt đầu trị quốc</button>`}
    `;
    moHopThoai('🥁 Koh Reign — Biên niên khởi dựng', html, nut);
  }
  window.chuyenSlide = idx => moSlideMoDau(idx);

  window.moHuongDanNhanh = function() {
    const html = `
      <div class="grid-2">
        <div class="card-item"><div class="card-title">1. Điều khiển thời gian</div><div class="card-desc">Nhấn ▶ hoặc phím Cách (Space) để chạy/dừng. Nhấn ⏭ để tua nhanh theo bước (1 tháng đến 4 năm).</div></div>
        <div class="card-item"><div class="card-title">2. Khai phá & Mở rộng</div><div class="card-desc">Nhấn vào các vùng đất trống phương Nam (Bình Trị Thiên, Quảng Nam...) để khai phá, hoặc chuẩn bị quân ở vùng giáp ranh để tiến đánh.</div></div>
        <div class="card-item"><div class="card-title">3. Kiến thiết & Nghiên cứu</div><div class="card-desc">Vào thành để xây 16 loại công trình, mở mục Nghiên cứu để phát triển 7 nhánh công nghệ và mở khoá hàng hoá mới.</div></div>
        <div class="card-item"><div class="card-title">4. Lưu ván & Phụ chính</div><div class="card-desc">Hệ thống tự động lưu mỗi tháng vào trình duyệt, kèm 5 ô lưu tay, xuất/nhập tệp .json và chế độ Phụ chính tự động hỗ trợ.</div></div>
      </div>
    `;
    moHopThoai('📖 Luật chơi nhanh — Koh Reign', html);
  };

  /* 11. ĐIỀU KHIỂN THỜI GIAN & NGĂN DI ĐỘNG */
  function batDauChay() {
    if (dangChay) return;
    dangChay = true;
    document.getElementById('btn-play').textContent = '⏸';
    vongLapTimer = setInterval(() => {
      const buoc = Math.max(1, Math.floor(tocDo / 2));
      for (let i = 0; i < buoc; i++) chayMotNgay(i < buoc - 1);
    }, Math.max(45, 280 / tocDo));
  }

  function tamDung() {
    dangChay = false;
    document.getElementById('btn-play').textContent = '▶';
    if (vongLapTimer) { clearInterval(vongLapTimer); vongLapTimer = null; }
  }

  window.moNganDiDong = function(ben) {
    document.getElementById('panel-left').classList.toggle('open', ben === 'left');
    document.getElementById('panel-right').classList.toggle('open', ben === 'right');
  };
  window.dongNganDiDong = function() {
    document.getElementById('panel-left').classList.remove('open');
    document.getElementById('panel-right').classList.remove('open');
  };

  /* 12. KHỞI ĐỘNG ỨNG DỤNG & TÀI KHOẢN */
  function capNhatKhoiTaiKhoanUI() {
    const loggedInEl = document.getElementById('account-logged-in');
    const authEl = document.getElementById('account-auth');
    if (taiKhoanHienTai) {
      loggedInEl.classList.remove('hidden');
      authEl.classList.add('hidden');
      document.getElementById('ui-acc-name').textContent = taiKhoanHienTai.displayName;
      document.getElementById('ui-acc-meta').textContent = `@${taiKhoanHienTai.username} · Đã đăng nhập (tự động lưu khi thoát)`;
      document.getElementById('chk-auto-resume').checked = !!taiKhoanHienTai.autoResume;
    } else {
      loggedInEl.classList.add('hidden');
      authEl.classList.remove('hidden');
    }
  }

  function hienManHinhKhoiTao() {
    document.getElementById('screen-start').classList.remove('hidden');
    capNhatKhoiTaiKhoanUI();
    const autoSave = taiTuKhoa(layKhoaAuto());
    const resumeBox = document.getElementById('resume-box');
    if (autoSave && autoSave.thoiGian) {
      resumeBox.classList.remove('hidden');
      const chuNhan = taiKhoanHienTai ? `của ${taiKhoanHienTai.displayName}` : '(Chế độ Khách)';
      document.getElementById('resume-info').textContent = `${autoSave.quocHieu} ${chuNhan} · ${dinhDangNgayDayDu(autoSave.thoiGian)} · Lưu lúc ${autoSave.luuLuc}`;
    } else resumeBox.classList.add('hidden');

    document.getElementById('diff-list').innerHTML = Object.values(DO_KHO).map(d => `
      <div class="diff-item ${chonDoKhoTam === d.ma ? 'selected' : ''}" onclick="chonDoKho('${d.ma}')">
        <div class="diff-head">
          <span class="diff-radio"></span>
          <span>${d.ten}</span>
          <span style="font-weight:400; color:var(--text-muted); font-size:13px;">${d.tomTat}</span>
        </div>
        ${chonDoKhoTam === d.ma ? `<ul class="diff-details">${d.chiTiet.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}
      </div>
    `).join('');
  }

  window.chonDoKho = ma => { chonDoKhoTam = ma; hienManHinhKhoiTao(); };

  function vaoManChoi(laVanMoi) {
    document.getElementById('screen-start').classList.add('hidden');
    document.getElementById('app').classList.remove('hidden');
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
    const acc = {
      username,
      displayName,
      passwordHash: hash,
      autoResume: true,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString()
    };
    ds[username] = acc;
    luuDanhSachTaiKhoan(ds);
    taiKhoanHienTai = acc;
    try { localStorage.setItem(KHOA_PHIEN, JSON.stringify({ username, loggedInAt: acc.lastLoginAt })); } catch (err) {}
    errEl.classList.add('hidden');
    e.target.reset();
    hienThongBao(`Đã lập tài khoản "${displayName}" thành công!`);
    hienManHinhKhoiTao();
  });

  document.getElementById('form-login').addEventListener('submit', async e => {
    e.preventDefault();
    const errEl = document.getElementById('login-error');
    const username = document.getElementById('login-username').value.trim().toLowerCase();
    const pass = document.getElementById('login-password').value;
    const baoLoi = msg => { errEl.textContent = msg; errEl.classList.remove('hidden'); };

    const ds = docDanhSachTaiKhoan();
    const acc = ds[username];
    if (!acc) return baoLoi('Không tìm thấy tài khoản này.');
    const hash = await bamMatKhau(pass, username);
    if (hash !== acc.passwordHash) return baoLoi('Mật khẩu chưa chính xác.');

    acc.lastLoginAt = new Date().toISOString();
    ds[username] = acc;
    luuDanhSachTaiKhoan(ds);
    taiKhoanHienTai = acc;
    try { localStorage.setItem(KHOA_PHIEN, JSON.stringify({ username, loggedInAt: acc.lastLoginAt })); } catch (err) {}
    errEl.classList.add('hidden');
    e.target.reset();
    hienThongBao(`Chào mừng ${acc.displayName} hồi triều!`);
    hienManHinhKhoiTao();
  });

  function thucHienDangXuat() {
    tamDung();
    if (state) luuTuDong();
    state = null;
    taiKhoanHienTai = null;
    try { localStorage.removeItem(KHOA_PHIEN); } catch (e) {}
    dongModal();
    document.getElementById('app').classList.add('hidden');
    hienManHinhKhoiTao();
    hienThongBao('Đã lưu tiến trình và đăng xuất.');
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

  document.getElementById('btn-start-new').onclick = () => { state = taoTrangThaiMoi(chonDoKhoTam); luuTuDong(); vaoManChoi(true); };
  document.getElementById('btn-resume-auto').onclick = () => { const s = taiTuKhoa(layKhoaAuto()); if (!s) return; state = s; vaoManChoi(false); };
  document.getElementById('btn-open-guide-start').onclick = () => moHuongDanNhanh();

  /* Tự động lưu khi thoát trang / chuyển tab / ẩn trình duyệt */
  window.addEventListener('beforeunload', () => { if (state) luuTuDong(); });
  window.addEventListener('pagehide', () => { if (state) luuTuDong(); });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && state) luuTuDong();
  });

  document.getElementById('btn-play').onclick = () => dangChay ? tamDung() : batDauChay();
  document.getElementById('btn-step').onclick = () => {
    const buoc = Number(document.getElementById('sel-step').value || 30);
    tamDung();
    for (let i = 0; i < buoc; i++) chayMotNgay(i < buoc - 1);
    luuTuDong();
    hienThongBao(`Đã tua nhanh ${buoc} ngày đến ${dinhDangNgayDayDu(state.thoiGian)}.`);
  };
  document.getElementById('sel-speed').onchange = e => { tocDo = Number(e.target.value); if (dangChay) { tamDung(); batDauChay(); } };
  document.getElementById('btn-regent').onclick = () => {
    state.phuChinh = !state.phuChinh;
    luuTuDong();
    capNhatToanBoUI();
    hienThongBao(state.phuChinh ? 'Đã bật Phụ chính tự động hỗ trợ.' : 'Đã tắt Phụ chính.');
  };
  document.getElementById('btn-menu').onclick = () => moCuaSo('trinhdon');
  document.getElementById('btn-toggle-left').onclick = () => moNganDiDong('left');
  document.getElementById('btn-toggle-right').onclick = () => moNganDiDong('right');

  window.addEventListener('keydown', e => {
    if (e.code === 'Space' && !document.getElementById('app').classList.contains('hidden') && document.activeElement.tagName !== 'INPUT') {
      e.preventDefault();
      dangChay ? tamDung() : batDauChay();
    }
  });

  thietLapTuongTacBanDo();
  khoiPhucPhienDangNhap();
  const autoSaveKhoiDong = taiTuKhoa(layKhoaAuto());
  if (taiKhoanHienTai && taiKhoanHienTai.autoResume && autoSaveKhoiDong && autoSaveKhoiDong.thoiGian) {
    state = autoSaveKhoiDong;
    vaoManChoi(false);
    hienThongBao(`Chào mừng ${taiKhoanHienTai.displayName} quay lại! Đã tự động tiếp tục ván gần nhất.`);
  } else {
    hienManHinhKhoiTao();
  }
})();
