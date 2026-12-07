/* ============================================================
 * KOH REIGN — DỮ LIỆU TRÒ CHƠI TOÀN SỬ (100% TIẾNG VIỆT)
 * ============================================================ */
window.KOH_REIGN_DATA = (() => {
  'use strict';

  const DO_KHO = {
    de: {
      ma: 'de', ten: 'Dễ', diemHeSo: 0.8, nguongLienMinhNuoc: 4,
      tomTat: 'Phe máy nghèo hơn, mộ ít quân hơn và ít nhắm vào ta. Phù hợp người mới. Điểm ×0,8',
      chiTiet: [
        'Thuế phe máy ×0,65, mộ quân ×0,4',
        'Đầu ván: dân máy ×0,8, đồn trú máy ×0,7',
        'Yên ổn đầu ván 80 năm; quân xâm lược ×0,5',
        'Đại liên minh hình thành khi 4 nước đạt ≥50 điểm hiếu chiến'
      ],
      thueMay: 0.65, moQuanMay: 0.4, danMay: 0.8, donMay: 0.7, yenOn: 80, xamLuoc: 0.5, heSoHieuChien: 0.75
    },
    thuong: {
      ma: 'thuong', ten: 'Thường', diemHeSo: 1.0, nguongLienMinhNuoc: 4,
      tomTat: 'Phe máy cân bằng vừa sức, ngoại giao và hiếu chiến tiêu chuẩn. Điểm ×1',
      chiTiet: [
        'Thuế phe máy ×1 (nước nhỏ ≤8 vùng ×1,5)',
        'Đầu ván: dân máy ×1, đồn trú máy ×1',
        'Máy giữ đồn trú tối thiểu 1% dân mỗi vùng (biên giới ×2)',
        'Yên ổn đầu ván 70 năm; Đại liên minh khi 4 nước đạt ≥50 hiếu chiến'
      ],
      thueMay: 1.0, moQuanMay: 1.0, danMay: 1.0, donMay: 1.0, yenOn: 70, xamLuoc: 0.7, heSoHieuChien: 1.0
    },
    kho: {
      ma: 'kho', ten: 'Khó', diemHeSo: 1.25, nguongLienMinhNuoc: 3,
      tomTat: 'Phe máy giàu hơn, đồn trú dày, tích cực tranh chấp biên giới. Điểm ×1,25',
      chiTiet: [
        'Thuế phe máy ×1,15 (nước nhỏ ×2), lính rẻ 15%, chiêu quân ×1,2',
        'Máy giữ đồn trú tối thiểu 2% dân mỗi vùng',
        'Yên ổn đầu ván 60 năm; quân xâm lược ×0,85',
        'Đại liên minh hình thành sớm khi 3 nước đạt ≥50 hiếu chiến'
      ],
      thueMay: 1.15, moQuanMay: 1.2, danMay: 1.1, donMay: 1.25, yenOn: 60, xamLuoc: 0.85, heSoHieuChien: 1.25
    },
    ratkho: {
      ma: 'ratkho', ten: 'Rất khó', diemHeSo: 1.5, nguongLienMinhNuoc: 3,
      tomTat: 'Phe máy rất giàu, nuôi đại quân thường trực, phản ứng gắt khi mở rộng. Điểm ×1,5',
      chiTiet: [
        'Thuế phe máy ×1,4 (nước nhỏ ×2,5), lính rẻ 25%, chiêu quân ×1,45',
        'Máy giữ đồn trú tối thiểu 8% dân mỗi vùng',
        'Yên ổn đầu ván 50 năm; quân xâm lược ×1',
        'Đại liên minh khi 3 nước đạt ≥50 hiếu chiến; hiếu chiến tăng ×1,4'
      ],
      thueMay: 1.4, moQuanMay: 1.45, danMay: 1.2, donMay: 1.6, yenOn: 50, xamLuoc: 1.0, heSoHieuChien: 1.4
    }
  };

  const PHE_PHAI = {
    ta: { ma: 'ta', ten: 'Văn Lang (ta)', mau: '#d9a441', mauVien: '#f5d47a', laTa: true },
    trong: { ma: 'trong', ten: 'Đất hoang khai phá', mau: '#6e6552', mauVien: '#968a70' },
    chanlap: { ma: 'chanlap', ten: 'Chân Lạp (Môn - Khmer)', mau: '#79689e', mauVien: '#a795cc', quanHe: 0 },
    xiem: { ma: 'xiem', ten: 'Biên Xiêm (Người Môn)', mau: '#5d8a64', mauVien: '#85b88d', quanHe: 5 },
    ailao: { ma: 'ailao', ten: 'Ai Lao & Tây Trường Sơn', mau: '#8d7a5e', mauVien: '#b8a484', quanHe: 10 },
    dien: { ma: 'dien', ten: 'Bộ lạc Điền (Vân Nam)', mau: '#9b5c58', mauVien: '#c7837f', quanHe: -5 },
    bachviet: { ma: 'bachviet', ten: 'Bách Việt (Lưỡng Quảng)', mau: '#a65a46', mauVien: '#d4826c', quanHe: 5 },
    thuc: { ma: 'thuc', ten: 'Ba Thục', mau: '#4f7ea6', mauVien: '#79a8d1', quanHe: -10 },
    so: { ma: 'so', ten: 'Nước Sở', mau: '#6c5694', mauVien: '#977ec2', quanHe: -15 },
    ngo: { ma: 'ngo', ten: 'Ngô – Việt', mau: '#4a8e72', mauVien: '#74b89c', quanHe: 5 },
    tan: { ma: 'tan', ten: 'Nước Tần', mau: '#8f4c38', mauVien: '#bd725b', quanHe: -25 },
    chu: { ma: 'chu', ten: 'Trung Nguyên (Chu)', mau: '#a38945', mauVien: '#d1b56b', quanHe: 0 },
    te: { ma: 'te', ten: 'Nước Tề', mau: '#3e7c8a', mauVien: '#66a9b8', quanHe: 10 },
    yen: { ma: 'yen', ten: 'Nước Yên', mau: '#657587', mauVien: '#8ea0b5', quanHe: 5 },
    namduong: { ma: 'namduong', ten: 'Hải Quốc Nam Dương', mau: '#3f847c', mauVien: '#6bb3aa', quanHe: 10 }
  };

  /* 33 VÙNG ĐỊA LÝ CHI TIẾT (Tọa độ thực tế hình chữ S Việt Nam & Đông Á / Nam Dương, bản đồ 1200×960) */
  const VUNG_GOC = [
    /* --- 7 VÙNG KHỞI ĐẦU CỦA VĂN LANG (700 TCN) --- */
    {
      id: 'songhong', ten: 'Sông Hồng', chu: 'ta', lichSuViet: true, diaHinh: 'Sông nước', thuDo: true,
      dienTich: 18500, dan: 150000, don: 1800, goNgay: 2.2, longDan: 65, capThanh: 1, moTaiNguyen: null,
      pts: '438,366 472,356 512,358 532,374 528,402 504,424 468,426 442,406 432,384', cx: 482, cy: 392,
      giap: ['vietbac', 'hatuyen', 'taybac', 'haidong', 'thanhhoa', 'caolang'],
      congTrinh: { ruongde: 1, doanhtrai: 1 }, thanhThi: 24000
    },
    {
      id: 'vietbac', ten: 'Việt Bắc', chu: 'ta', lichSuViet: true, diaHinh: 'Rừng núi',
      dienTich: 16200, dan: 48000, don: 650, goNgay: 3.0, longDan: 58, capThanh: 1, moTaiNguyen: null,
      pts: '468,298 518,292 544,316 534,344 512,358 472,356 456,330', cx: 498, cy: 326,
      giap: ['songhong', 'hatuyen', 'caolang', 'luongquang', 'so'],
      congTrinh: { traigo: 1 }, thanhThi: 4800
    },
    {
      id: 'hatuyen', ten: 'Hà Tuyên', chu: 'ta', lichSuViet: true, diaHinh: 'Rừng núi',
      dienTich: 17400, dan: 42000, don: 550, goNgay: 2.8, longDan: 56, capThanh: 1, moTaiNguyen: 'Mỏ đồng Sinh Quyền',
      pts: '402,298 468,298 456,330 472,356 438,366 410,350 398,324', cx: 434, cy: 332,
      giap: ['vietbac', 'songhong', 'taybac', 'dien'],
      congTrinh: { traigo: 1 }, thanhThi: 4200
    },
    {
      id: 'caolang', ten: 'Cao Lạng', chu: 'ta', lichSuViet: true, diaHinh: 'Rừng núi',
      dienTich: 14800, dan: 44000, don: 600, goNgay: 2.6, longDan: 57, capThanh: 1, moTaiNguyen: null,
      pts: '518,292 574,306 588,342 568,368 532,374 512,358 534,344 544,316', cx: 552, cy: 336,
      giap: ['vietbac', 'songhong', 'haidong', 'luongquang'],
      congTrinh: { thanhluy: 1 }, thanhThi: 4500
    },
    {
      id: 'haidong', ten: 'Hải Đông', chu: 'ta', lichSuViet: true, diaHinh: 'Duyên hải', coBien: true,
      dienTich: 11200, dan: 38000, don: 500, goNgay: 1.9, longDan: 58, capThanh: 1, moTaiNguyen: 'Muối biển',
      pts: '532,374 568,368 588,386 572,414 532,416 528,402', cx: 554, cy: 394,
      giap: ['caolang', 'songhong', 'luongquang'],
      congTrinh: { benthuyen: 1 }, thanhThi: 6200
    },
    {
      id: 'thanhhoa', ten: 'Thanh Hóa', chu: 'ta', lichSuViet: true, diaHinh: 'Đồng bằng', coBien: true,
      dienTich: 16400, dan: 44000, don: 500, goNgay: 2.1, longDan: 56, capThanh: 1, moTaiNguyen: null,
      pts: '426,412 442,406 468,426 504,424 512,456 488,476 440,468 424,442', cx: 468, cy: 446,
      giap: ['taybac', 'songhong', 'nghetinh', 'ailao'],
      congTrinh: { ruongde: 1 }, thanhThi: 5100
    },
    {
      id: 'nghetinh', ten: 'Nghệ Tĩnh', chu: 'ta', lichSuViet: true, diaHinh: 'Duyên hải', coBien: true,
      dienTich: 18500, dan: 34000, don: 400, goNgay: 2.2, longDan: 55, capThanh: 1, moTaiNguyen: null,
      pts: '440,468 488,476 516,508 524,536 482,542 454,514', cx: 484, cy: 508,
      giap: ['thanhhoa', 'binhtrithien', 'ailao'],
      congTrinh: {}, thanhThi: 3800
    },

    /* --- CÁC VÙNG ĐẤT VIỆT MỞ RỘNG & HẢI ĐẢO --- */
    {
      id: 'taybac', ten: 'Tây Bắc', chu: 'trong', lichSuViet: true, diaHinh: 'Rừng núi',
      dienTich: 24200, dan: 22000, don: 350, goNgay: 3.1, longDan: 52, capThanh: 1, moTaiNguyen: 'Quặng sắt',
      pts: '352,324 398,324 410,350 438,366 432,384 442,406 426,412 378,402 350,368', cx: 392, cy: 368,
      giap: ['hatuyen', 'songhong', 'thanhhoa', 'ailao', 'dien'],
      congTrinh: {}, thanhThi: 1800
    },
    {
      id: 'binhtrithien', ten: 'Thuận Hóa', chu: 'trong', lichSuViet: true, diaHinh: 'Duyên hải', coBien: true,
      dienTich: 17800, dan: 26000, don: 380, goNgay: 2.1, longDan: 51, capThanh: 1, moTaiNguyen: null,
      pts: '482,542 524,536 558,568 566,594 522,596 492,572', cx: 524, cy: 568,
      giap: ['nghetinh', 'quangnam', 'taytruongson'],
      congTrinh: {}, thanhThi: 2400
    },
    {
      id: 'quangnam', ten: 'Quảng Nam', chu: 'trong', lichSuViet: true, diaHinh: 'Duyên hải', coBien: true,
      dienTich: 16500, dan: 28000, don: 420, goNgay: 2.0, longDan: 51, capThanh: 1, moTaiNguyen: 'Trầm hương',
      pts: '522,596 566,594 596,626 594,654 552,654 524,626', cx: 560, cy: 626,
      giap: ['binhtrithien', 'taynguyen', 'namtrungbo', 'taytruongson', 'hoangsa'],
      congTrinh: {}, thanhThi: 3000
    },
    {
      id: 'taynguyen', ten: 'Tây Nguyên', chu: 'trong', lichSuViet: true, diaHinh: 'Cao nguyên',
      dienTich: 29000, dan: 21000, don: 380, goNgay: 3.3, longDan: 49, capThanh: 1, moTaiNguyen: 'Ngà voi & Gỗ quý',
      pts: '496,632 524,626 552,654 556,704 514,716 490,680', cx: 522, cy: 672,
      giap: ['quangnam', 'namtrungbo', 'dongnambo', 'chanlap', 'taytruongson'],
      congTrinh: {}, thanhThi: 1900
    },
    {
      id: 'namtrungbo', ten: 'Nam Trung Bộ', chu: 'trong', lichSuViet: true, diaHinh: 'Duyên hải', coBien: true,
      dienTich: 15800, dan: 24000, don: 400, goNgay: 1.8, longDan: 51, capThanh: 1, moTaiNguyen: 'Muối biển',
      pts: '552,654 594,654 606,692 590,724 556,722 556,704', cx: 580, cy: 690,
      giap: ['quangnam', 'taynguyen', 'dongnambo', 'truongsa'],
      congTrinh: {}, thanhThi: 2600
    },
    {
      id: 'dongnambo', ten: 'Gia Định', chu: 'trong', lichSuViet: true, diaHinh: 'Đồng bằng', coBien: true,
      dienTich: 23500, dan: 32000, don: 450, goNgay: 2.3, longDan: 53, capThanh: 1, moTaiNguyen: null,
      pts: '514,716 556,704 556,722 574,744 544,772 502,762 492,738', cx: 532, cy: 742,
      giap: ['taynguyen', 'namtrungbo', 'taynambo', 'chanlap'],
      congTrinh: {}, thanhThi: 4200
    },
    {
      id: 'taynambo', ten: 'Tây Nam Bộ', chu: 'trong', lichSuViet: true, diaHinh: 'Sông nước', coBien: true,
      dienTich: 31000, dan: 36000, don: 450, goNgay: 1.9, longDan: 53, capThanh: 1, moTaiNguyen: 'Vựa lúa chín rồng',
      pts: '442,756 492,738 502,762 528,786 494,826 456,834 434,802 428,776', cx: 474, cy: 788,
      giap: ['dongnambo', 'chanlap'],
      congTrinh: {}, thanhThi: 4500
    },
    {
      id: 'hoangsa', ten: 'Hoàng Sa', chu: 'trong', lichSuViet: true, diaHinh: 'Biển đảo', coBien: true, laDao: true,
      dienTich: 1200, dan: 2800, don: 120, goNgay: 0.4, longDan: 55, capThanh: 1, moTaiNguyen: 'Hải sản & Thương đạo',
      pts: '672,566 694,556 714,568 712,590 690,598 670,586', cx: 692, cy: 578,
      giap: ['quangnam', 'hainam', 'truongsa', 'lutong'],
      congTrinh: {}, thanhThi: 600
    },
    {
      id: 'truongsa', ten: 'Trường Sa', chu: 'trong', lichSuViet: true, diaHinh: 'Biển đảo', coBien: true, laDao: true,
      dienTich: 1400, dan: 2600, don: 120, goNgay: 0.4, longDan: 55, capThanh: 1, moTaiNguyen: 'Hải sản & Tuyến Nam Dương',
      pts: '702,732 728,722 752,736 750,762 724,772 700,756', cx: 726, cy: 746,
      giap: ['namtrungbo', 'hoangsa', 'lutong', 'namduong'],
      congTrinh: {}, thanhThi: 500
    },

    /* --- LÁNG GIỀNG PHƯƠNG TÂY & NAM --- */
    {
      id: 'ailao', ten: 'Ai Lao', chu: 'ailao', diaHinh: 'Rừng núi',
      dienTich: 54000, dan: 92000, don: 2300, goNgay: 3.0, longDan: 55, capThanh: 1, moTaiNguyen: 'Gỗ tếch',
      pts: '312,386 350,368 378,402 426,412 440,468 454,514 426,536 352,518 310,456', cx: 378, cy: 460,
      giap: ['taybac', 'thanhhoa', 'nghetinh', 'taytruongson', 'xiem', 'dien'],
      congTrinh: { doanhtrai: 1 }, thanhThi: 8500
    },
    {
      id: 'taytruongson', ten: 'Tây Trường Sơn', chu: 'ailao', diaHinh: 'Rừng núi',
      dienTich: 42000, dan: 68000, don: 1800, goNgay: 2.9, longDan: 54, capThanh: 1, moTaiNguyen: null,
      pts: '382,524 454,514 482,542 492,572 522,596 524,626 496,632 426,634 388,582', cx: 450, cy: 582,
      giap: ['ailao', 'nghetinh', 'binhtrithien', 'quangnam', 'taynguyen', 'chanlap', 'xiem'],
      congTrinh: { traigo: 1 }, thanhThi: 5200
    },
    {
      id: 'xiem', ten: 'Biên Xiêm', chu: 'xiem', diaHinh: 'Đồng bằng', coBien: true,
      dienTich: 78000, dan: 145000, don: 3400, goNgay: 2.5, longDan: 56, capThanh: 1, moTaiNguyen: 'Gạo & Voi chiến',
      pts: '220,512 310,456 352,518 382,524 388,582 356,648 318,712 248,688 214,606', cx: 298, cy: 594,
      giap: ['ailao', 'taytruongson', 'taychanlap', 'namduong'],
      congTrinh: { ruongde: 1, doanhtrai: 1 }, thanhThi: 15000
    },
    {
      id: 'taychanlap', ten: 'Tây Chân Lạp', chu: 'chanlap', diaHinh: 'Đồng bằng', coBien: true,
      dienTich: 48000, dan: 88000, don: 2200, goNgay: 2.2, longDan: 55, capThanh: 1, moTaiNguyen: null,
      pts: '356,648 426,634 434,712 418,754 358,742 326,704', cx: 386, cy: 696,
      giap: ['xiem', 'chanlap', 'taytruongson'],
      congTrinh: { ruongde: 1 }, thanhThi: 9000
    },
    {
      id: 'chanlap', ten: 'Chân Lạp', chu: 'chanlap', diaHinh: 'Đồng bằng', coBien: true,
      dienTich: 56000, dan: 118000, don: 2900, goNgay: 2.4, longDan: 56, capThanh: 1, moTaiNguyen: 'Đá quý',
      pts: '426,634 496,632 490,680 514,716 492,738 442,756 418,754 434,712', cx: 464, cy: 696,
      giap: ['taychanlap', 'taytruongson', 'taynguyen', 'dongnambo', 'taynambo'],
      congTrinh: { ruongde: 1, thanhluy: 1 }, thanhThi: 14000
    },

    /* --- LÁNG GIỀNG PHƯƠNG BẮC (BÁCH VIỆT & TRUNG NGUYÊN) --- */
    {
      id: 'dien', ten: 'Điền (Vân Nam)', chu: 'dien', diaHinh: 'Cao nguyên',
      dienTich: 72000, dan: 132000, don: 3200, goNgay: 2.9, longDan: 55, capThanh: 1, moTaiNguyen: 'Mỏ đồng & Bạc',
      pts: '256,226 416,218 456,262 468,298 402,298 352,324 312,386 258,334', cx: 356, cy: 278,
      giap: ['hatuyen', 'taybac', 'ailao', 'bathuc', 'so'],
      congTrinh: { thanhluy: 1, doanhtrai: 1 }, thanhThi: 14000
    },
    {
      id: 'luongquang', ten: 'Lưỡng Quảng', chu: 'bachviet', diaHinh: 'Duyên hải', coBien: true,
      dienTich: 66000, dan: 158000, don: 3600, goNgay: 2.5, longDan: 55, capThanh: 1, moTaiNguyen: 'Tơ lụa & Cảng biển',
      pts: '518,292 558,248 696,246 734,296 686,346 616,358 588,342 574,306', cx: 634, cy: 304,
      giap: ['vietbac', 'caolang', 'haidong', 'so', 'ngoviet', 'hainam'],
      congTrinh: { benthuyen: 1, doanhtrai: 1 }, thanhThi: 21000
    },
    {
      id: 'hainam', ten: 'Hải Nam', chu: 'bachviet', diaHinh: 'Biển đảo', coBien: true, laDao: true,
      dienTich: 33000, dan: 46000, don: 1100, goNgay: 1.9, longDan: 54, capThanh: 1, moTaiNguyen: 'Ngọc trai',
      pts: '616,408 654,398 676,422 662,454 624,458 606,434', cx: 642, cy: 430,
      giap: ['luongquang', 'hoangsa'],
      congTrinh: { benthuyen: 1 }, thanhThi: 5600
    },
    {
      id: 'bathuc', ten: 'Ba Thục', chu: 'thuc', diaHinh: 'Cao nguyên',
      dienTich: 82000, dan: 186000, don: 4600, goNgay: 3.1, longDan: 57, capThanh: 2, moTaiNguyen: 'Muối mỏ',
      pts: '256,126 446,124 468,196 456,262 416,218 256,226', cx: 360, cy: 180,
      giap: ['dien', 'so', 'tan', 'chu'],
      congTrinh: { thanhluy: 1, doanhtrai: 1, ruongde: 1 }, thanhThi: 26000
    },
    {
      id: 'so', ten: 'Nước Sở', chu: 'so', diaHinh: 'Sông nước',
      dienTich: 96000, dan: 268000, don: 6600, goNgay: 3.0, longDan: 58, capThanh: 2, moTaiNguyen: 'Đồng thau',
      pts: '446,124 646,136 668,246 558,248 518,292 468,298 456,262 468,196', cx: 554, cy: 204,
      giap: ['bathuc', 'dien', 'vietbac', 'luongquang', 'ngoviet', 'chu'],
      congTrinh: { ruongde: 2, doanhtrai: 2 }, thanhThi: 42000
    },
    {
      id: 'ngoviet', ten: 'Ngô – Việt', chu: 'ngo', diaHinh: 'Duyên hải', coBien: true,
      dienTich: 72000, dan: 218000, don: 5200, goNgay: 2.5, longDan: 57, capThanh: 2, moTaiNguyen: 'Tơ lụa & Kiếm đồng',
      pts: '646,136 786,154 812,232 734,296 696,246 668,246', cx: 734, cy: 210,
      giap: ['so', 'luongquang', 'te', 'chu'],
      congTrinh: { benthuyen: 2, doanhtrai: 1 }, thanhThi: 34000
    },
    {
      id: 'tan', ten: 'Nước Tần', chu: 'tan', diaHinh: 'Cao nguyên',
      dienTich: 88000, dan: 245000, don: 7000, goNgay: 2.6, longDan: 60, capThanh: 2, moTaiNguyen: 'Ngựa chiến & Sắt',
      pts: '276,42 466,46 472,124 446,124 256,126', cx: 368, cy: 86,
      giap: ['bathuc', 'chu'],
      congTrinh: { thanhluy: 2, doanhtrai: 2 }, thanhThi: 38000
    },
    {
      id: 'chu', ten: 'Trung Nguyên (Chu)', chu: 'chu', diaHinh: 'Đồng bằng',
      dienTich: 86000, dan: 256000, don: 5800, goNgay: 2.4, longDan: 58, capThanh: 2, moTaiNguyen: 'Kinh đô Lạc Ấp',
      pts: '466,46 654,54 646,136 472,124', cx: 560, cy: 92,
      giap: ['tan', 'bathuc', 'so', 'ngoviet', 'te', 'yen'],
      congTrinh: { truonghoc: 2, ruongde: 2 }, thanhThi: 48000
    },
    {
      id: 'te', ten: 'Nước Tề', chu: 'te', diaHinh: 'Duyên hải', coBien: true,
      dienTich: 66000, dan: 224000, don: 5400, goNgay: 2.2, longDan: 58, capThanh: 2, moTaiNguyen: 'Muối & Lụa',
      pts: '654,54 794,68 786,154 646,136', cx: 722, cy: 106,
      giap: ['chu', 'ngoviet', 'yen'],
      congTrinh: { benthuyen: 2, ruongde: 1 }, thanhThi: 36000
    },
    {
      id: 'yen', ten: 'Nước Yên', chu: 'yen', diaHinh: 'Rừng núi',
      dienTich: 74000, dan: 168000, don: 4400, goNgay: 2.6, longDan: 56, capThanh: 2, moTaiNguyen: 'Ngựa phương Bắc',
      pts: '518,12 738,16 794,68 654,54 466,46', cx: 632, cy: 36,
      giap: ['chu', 'te'],
      congTrinh: { thanhluy: 2 }, thanhThi: 22000
    },

    /* --- HẢI QUỐC ĐÔNG & NAM DƯƠNG (BIỂN ĐÔNG MỞ RỘNG) --- */
    {
      id: 'lutong', ten: 'Lữ Tống', chu: 'namduong', diaHinh: 'Biển đảo', coBien: true, laDao: true, biAn: true,
      dienTich: 54000, dan: 94000, don: 2100, goNgay: 2.4, longDan: 54, capThanh: 1, moTaiNguyen: 'Vàng sa khoáng',
      pts: '876,544 934,536 966,598 948,684 892,672 868,608', cx: 916, cy: 610,
      giap: ['hoangsa', 'truongsa'],
      congTrinh: { benthuyen: 1 }, thanhThi: 11000
    },
    {
      id: 'namduong', ten: 'Eo Malacca (Bành Hanh)', chu: 'namduong', diaHinh: 'Duyên hải', coBien: true, biAn: true,
      dienTich: 68000, dan: 126000, don: 2800, goNgay: 2.8, longDan: 56, capThanh: 1, moTaiNguyen: 'Mỏ vàng Bành Hanh & Thiếc Bangka',
      pts: '248,808 326,812 384,884 342,934 268,904 236,852', cx: 306, cy: 870,
      giap: ['xiem', 'truongsa'],
      congTrinh: { benthuyen: 2 }, thanhThi: 18000
    }
  ];

  /* HỆ THỐNG SÔNG NGÒI & DÃY NÚI THỰC TẾ ĐỂ VẼ BẢN ĐỒ ĐỊA HÌNH / THỦY MẶC */
  const SONG_NGOI = [
    { ten: 'Sông Hồng', d: 'M 332,262 Q 395,310 442,356 T 514,412' },
    { ten: 'Sông Đà', d: 'M 346,320 Q 388,360 446,386' },
    { ten: 'Sông Mã', d: 'M 366,396 Q 422,424 494,454' },
    { ten: 'Sông Cả', d: 'M 402,462 Q 448,488 504,514' },
    { ten: 'Sông Mê Kông', d: 'M 326,288 Q 348,400 398,528 T 456,688 T 488,798' },
    { ten: 'Sông Châu Giang', d: 'M 488,286 Q 586,294 696,336' },
    { ten: 'Sông Trường Giang', d: 'M 288,186 Q 436,192 562,188 T 788,184' },
    { ten: 'Sông Hoàng Hà', d: 'M 312,86 Q 466,94 612,92 T 776,84' }
  ];

  const DAY_NUI = [
    { ten: 'Hoàng Liên Sơn', x: 404, y: 344, r: 44, cao: 1.0 },
    { ten: 'Việt Bắc', x: 504, y: 318, r: 42, cao: 0.8 },
    { ten: 'Trường Sơn Bắc', x: 444, y: 506, r: 52, cao: 0.9 },
    { ten: 'Trường Sơn Nam', x: 518, y: 656, r: 58, cao: 0.95 },
    { ten: 'Ai Lao', x: 356, y: 454, r: 56, cao: 0.85 },
    { ten: 'Vân Nam', x: 346, y: 266, r: 66, cao: 1.0 },
    { ten: 'Ba Thục', x: 344, y: 172, r: 64, cao: 0.95 },
    { ten: 'Ngũ Lĩnh', x: 616, y: 264, r: 58, cao: 0.8 },
    { ten: 'Tần Lĩnh', x: 368, y: 112, r: 62, cao: 0.9 }
  ];

  /* 16 NGƯ TRƯỜNG BIỂN ĐÔNG & NAM DƯƠNG */
  const NGU_TRUONG = [
    { id: 'bachlongvi', ten: 'Bạch Long Vĩ', x: 584, y: 422, thuThang: 450, xaBo: 1 },
    { id: 'conco', ten: 'Cồn Cỏ', x: 582, y: 536, thuThang: 500, xaBo: 1 },
    { id: 'culaocham', ten: 'Cù Lao Chàm', x: 624, y: 608, thuThang: 550, xaBo: 1 },
    { id: 'phuyen', ten: 'Ngoài khơi Phú Yên', x: 642, y: 684, thuThang: 600, xaBo: 1 },
    { id: 'conson', ten: 'Côn Sơn', x: 584, y: 806, thuThang: 650, xaBo: 2 },
    { id: 'thochu', ten: 'Thổ Chu', x: 422, y: 846, thuThang: 600, xaBo: 2 },
    { id: 'vinhxiem', ten: 'Vịnh Xiêm', x: 356, y: 794, thuThang: 650, xaBo: 2 },
    { id: 'chaugiang', ten: 'Cửa Châu Giang', x: 734, y: 364, thuThang: 700, xaBo: 2 },
    { id: 'dailoan', ten: 'Eo Đài Loan', x: 848, y: 344, thuThang: 850, xaBo: 3 },
    { id: 'tuchinh', ten: 'Bãi Tư Chính', x: 658, y: 798, thuThang: 780, xaBo: 3 },
    { id: 'hoangsa_nt', ten: 'Ngư trường Hoàng Sa', x: 742, y: 556, thuThang: 900, xaBo: 3 },
    { id: 'lutong_nt', ten: 'Ngoài khơi Lữ Tống', x: 826, y: 598, thuThang: 920, xaBo: 3 },
    { id: 'malacca', ten: 'Eo Malacca', x: 406, y: 908, thuThang: 1050, xaBo: 4 },
    { id: 'natuna', ten: 'Biển Natuna', x: 544, y: 888, thuThang: 950, xaBo: 4 },
    { id: 'java', ten: 'Biển Java', x: 668, y: 912, thuThang: 1100, xaBo: 4 },
    { id: 'makassar', ten: 'Eo Makassar', x: 816, y: 882, thuThang: 1150, xaBo: 4 }
  ];

  /* 16 CÔNG TRÌNH NÂNG CẤP ĐA CẤP (◇◇◇) */
  const CONG_TRINH = [
    { id: 'ruongde', ten: 'Ruộng đê', ico: '🌾', capToiDa: 5, quan: 4000, go: 120, ngay: 90, tomTat: 'Thêm lương, thêm dân', moTa: '+10% lương thực vùng, +2.200 lương/tháng, +2 lòng dân', tacDung: { luong: 2200, kt: 1, ld: 2 } },
    { id: 'thanhluy', ten: 'Thành lũy', ico: '🏯', capToiDa: 5, quan: 4000, go: 240, ngay: 120, tomTat: 'Giữ vùng vững hơn khi bị đánh', moTa: '+25% sức thủ khi bị đánh, +500 đồn trú miễn phí', tacDung: { phongThu: 0.25, donMienPhi: 500, ql: 1 } },
    { id: 'truonghoc', ten: 'Trường học', ico: '📚', capToiDa: 4, quan: 4000, go: 150, ngay: 100, tomTat: 'Nâng văn hiến & nghiên cứu', moTa: '+2 Văn hiến, +12% tốc độ nghiên cứu, +1 lòng dân', tacDung: { vh: 2, nghienCuu: 0.12, ld: 1 } },
    { id: 'nhadan', ten: 'Nhà dân', ico: '🏘️', capToiDa: 5, quan: 3000, go: 140, ngay: 75, tomTat: 'Xóm làng đông đúc hơn', moTa: '+18.000 sức chứa dân cư, tăng dân binh giữ làng', tacDung: { sucChua: 18000, ld: 2 } },
    { id: 'traigo', ten: 'Trại gỗ', ico: '🪵', capToiDa: 6, quan: 2500, go: 80, ngay: 60, tomTat: 'Khai thác gỗ xây dựng & đóng tàu', moTa: '+1,8 gỗ/ngày (+54 gỗ/tháng)', tacDung: { goNgay: 1.8 } },
    { id: 'trailinh', ten: 'Trại lính', ico: '🛡️', capToiDa: 6, quan: 3500, go: 180, ngay: 90, tomTat: 'Mở rộng nguồn lính & hồi nhanh', moTa: '+3.000 trần nguồn lính vùng, giảm 8% chi phí chiêu quân', tacDung: { tranLinh: 3000, giamChiPhiLinh: 0.08, ql: 1 } },
    { id: 'doanhtrai', ten: 'Doanh trại', ico: '⛺', capToiDa: 4, quan: 3800, go: 180, ngay: 95, tomTat: 'Rèn quân & tăng hồi nguồn lính', moTa: '+60 nguồn lính/tháng, +2 Quân lực', tacDung: { nguonLinh: 60, ql: 2 } },
    { id: 'benthuyen', ten: 'Bến thuyền', ico: '⛵', capToiDa: 3, quan: 4200, go: 240, ngay: 110, tomTat: 'Đóng chiến thuyền & mở thương lộ', moTa: '+1 Thương lộ, đóng thuyền chiến/đánh cá, +700 quan/tháng', tacDung: { thuongLo: 1, quanThang: 700, kt: 2 } },
    { id: 'chohang', ten: 'Chợ hàng', ico: '⚖️', capToiDa: 4, quan: 3600, go: 160, ngay: 90, tomTat: 'Buôn bán hàng hoá chiến lược', moTa: '+950 quan/tháng, +2 Kinh tế, tăng giá bán hàng +8%', tacDung: { quanThang: 950, kt: 2 } },
    { id: 'xuong', ten: 'Xưởng thủ công', ico: '⚒️', capToiDa: 4, quan: 4000, go: 190, ngay: 110, tomTat: 'Đúc đồng, rèn khí giới & thu thuế', moTa: '+1.100 quan/tháng, +3 khoáng/tháng, +2 Kinh tế', tacDung: { quanThang: 1100, khoang: 3, kt: 2 } },
    { id: 'voquan', ten: 'Võ Quán', ico: '🥋', capToiDa: 3, quan: 4500, go: 170, ngay: 120, tomTat: 'Tuyển võ tướng & tăng sức đánh', moTa: '+3 Quân lực, +8% sức đánh toàn quân', tacDung: { ql: 3, sucDanh: 0.08 } },
    { id: 'vanquan', ten: 'Văn Quán', ico: '🖋️', capToiDa: 3, quan: 4500, go: 160, ngay: 120, tomTat: 'Tuyển văn thần & nâng văn hiến', moTa: '+3 Văn hiến, +10% hiệu quả ngoại giao & quy thuận', tacDung: { vh: 3 } },
    { id: 'nhamon', ten: 'Nha môn', ico: '🏛️', capToiDa: 3, quan: 3800, go: 150, ngay: 100, tomTat: 'Giữ trị an & tăng thu thuế', moTa: '+12% thuế vùng, tăng tốc độ quy thuận', tacDung: { quanThang: 850, dl: 2 } },
    { id: 'tramthambao', ten: 'Trạm thám báo', ico: '🔭', capToiDa: 3, quan: 3200, go: 130, ngay: 85, tomTat: 'Tăng mạng lưới mật thám & phòng gian', moTa: '+3 Độc lập, +15% hiệu quả Mật thám', tacDung: { dl: 3, matTham: 0.15 } },
    { id: 'chuongvoi', ten: 'Chuồng voi', ico: '🐘', capToiDa: 3, quan: 5200, go: 220, ngay: 130, tomTat: 'Huấn luyện Tượng binh tinh nhuệ', moTa: '+4 Quân lực, mở khóa chiêu mộ Tượng binh', tacDung: { ql: 4, tuongBinh: true } },
    { id: 'kyquan', ten: 'Đài Kỳ Quan', ico: '🏮', capToiDa: 1, quan: 12000, go: 500, ngay: 240, tomTat: 'Biểu tượng văn hiến muôn đời', moTa: '+6 Văn hiến, +6 Lòng dân, +100 điểm xếp hạng', tacDung: { vh: 6, ld: 6 } }
  ];

  /* 3 BINH CHỦNG KHẮC CHẾ (Bộ > Kỵ > Cung > Bộ) + TƯỢNG BINH */
  const BINH_CHUNG = [
    { id: 'bo', ten: 'Bộ binh', ico: '⚔️', quan: 1200, luong: 1200, go: 25, sl: 500, khac: 'ky', biKhac: 'cung', moTa: 'Khắc Kỵ binh (×1,4), yếu trước Cung nỏ' },
    { id: 'cung', ten: 'Cung nỏ', ico: '🏹', quan: 1400, luong: 1100, go: 45, sl: 500, khac: 'bo', biKhac: 'ky', moTa: 'Khắc Bộ binh (×1,4), yếu trước Kỵ binh' },
    { id: 'ky', ten: 'Kỵ binh', ico: '🐎', quan: 1800, luong: 1500, go: 30, sl: 500, khac: 'cung', biKhac: 'bo', moTa: 'Khắc Cung nỏ (×1,4), cơ động cao' },
    { id: 'tuong', ten: 'Tượng binh', ico: '🐘', quan: 3500, luong: 2500, go: 60, sl: 250, khac: 'all', biKhac: null, canCongTrinh: 'chuongvoi', moTa: 'Tinh nhuệ phá thành (+35% công phá), cần Chuồng voi' }
  ];

  /* LOẠI CHIẾN THUYỀN & THUYỀN ĐÁNH CÁ */
  const LOAI_THUYEN = [
    { id: 'thuyenca', ten: 'Thuyền đánh cá', ico: '🎣', quan: 2000, go: 120, ngay: 15, sucManh: 0, moTa: 'Phái ra 16 Ngư trường thu lợi hằng tháng' },
    { id: 'thuyennho', ten: 'Chiến thuyền nhỏ', ico: '⛵', quan: 5000, go: 180, ngay: 10, sucManh: 120, moTa: 'Tuần tra ven biển, hộ tống ngư trường' },
    { id: 'thuyentrung', ten: 'Chiến thuyền trung', ico: '🚤', quan: 15000, go: 420, ngay: 30, sucManh: 350, moTa: 'Hải chiến chủ lực, tập kích cảng địch' },
    { id: 'thuyenlon', ten: 'Đại chiến thuyền', ico: '🚢', quan: 40000, go: 950, ngay: 60, sucManh: 950, moTa: 'Hạm đội chủ lực chiếm cảng, phong tỏa biển' }
  ];

  /* 35 CÔNG NGHỆ QUA 7 NHÁNH & 3 KỶ NGUYÊN VŨ KHÍ (ĐỒNG → SẮT → HỎA KHÍ) */
  const CONG_NGHE = [
    // Binh bị (6)
    { id: 'bb1', nhanh: 'Binh bị', kyNguyen: 'Đồ đồng', ten: 'Đúc giáo đồng', quan: 2500, luong: 4000, ngay: 160, moTa: '+12% sức đánh Bộ binh', tacDung: { sucDanh: 0.12 } },
    { id: 'bb2', nhanh: 'Binh bị', kyNguyen: 'Đồ đồng', ten: 'Nỏ liên châu Cổ Loa', quan: 4500, luong: 6000, ngay: 220, can: 'bb1', moTa: '+20% sức đánh Cung nỏ & thủ thành', tacDung: { sucDanh: 0.18 } },
    { id: 'bb3', nhanh: 'Binh bị', kyNguyen: 'Đồ sắt', ten: 'Rèn thép Bách Luyện', quan: 7500, luong: 9000, ngay: 280, can: 'bb2', moTa: '+22% sức đánh toàn quân, mở khoá Sắt', tacDung: { sucDanh: 0.22, moHang: 'sat' } },
    { id: 'bb4', nhanh: 'Binh bị', kyNguyen: 'Đồ sắt', ten: 'Chiến thuyền mông đồng', quan: 9500, luong: 11000, ngay: 300, can: 'bb3', moTa: '+25% sức mạnh Hải quân & +1 thương lộ', tacDung: { haiQuan: 0.25, thuongLo: 1 } },
    { id: 'bb5', nhanh: 'Binh bị', kyNguyen: 'Hỏa khí', ten: 'Thuốc súng & Hỏa hổ', quan: 15000, luong: 16000, ngay: 360, can: 'bb4', moTa: '+30% sức công phá thành lũy, mở Diêm tiêu', tacDung: { sucDanh: 0.30, moHang: 'diemtieu' } },

    // Nông tang (5)
    { id: 'nt1', nhanh: 'Nông tang', kyNguyen: 'Đồ đồng', ten: 'Đê điều sông Hồng', quan: 2200, luong: 3000, ngay: 150, moTa: '+18% sản lượng lương thực', tacDung: { heSoLuong: 0.18 } },
    { id: 'nt2', nhanh: 'Nông tang', kyNguyen: 'Đồ đồng', ten: 'Cày lưỡi đồng & Thủy lợi', quan: 4200, luong: 5000, ngay: 210, can: 'nt1', moTa: '+20% lương thực, +15% tốc độ tăng dân', tacDung: { heSoLuong: 0.20 } },
    { id: 'nt3', nhanh: 'Nông tang', kyNguyen: 'Đồ sắt', ten: 'Trồng dâu nuôi tằm', quan: 6500, luong: 7000, ngay: 250, can: 'nt2', moTa: '+12% thuế & mở khoá hàng Tơ lụa', tacDung: { heSoThue: 0.12, moHang: 'tolua' } },
    { id: 'nt4', nhanh: 'Nông tang', kyNguyen: 'Đồ sắt', ten: 'Lúa chiêm hai vụ', quan: 9500, luong: 9000, ngay: 290, can: 'nt3', moTa: '+25% lương thực toàn quốc, +3 Lòng dân', tacDung: { heSoLuong: 0.25 } },
    { id: 'nt5', nhanh: 'Nông tang', kyNguyen: 'Hỏa khí', ten: 'Khai hoang đồng bằng Nam Bộ', quan: 13000, luong: 12000, ngay: 340, can: 'nt4', moTa: '+30% lương thực & giảm 30% phí khai phá', tacDung: { heSoLuong: 0.30, giamKhaiPha: 0.30 } },

    // Doanh điền (5)
    { id: 'dd1', nhanh: 'Doanh điền', kyNguyen: 'Đồ đồng', ten: 'Khai phá ven biển', quan: 2800, luong: 3500, ngay: 160, moTa: 'Giảm 20% chi phí khai phá đất hoang', tacDung: { giamKhaiPha: 0.2 } },
    { id: 'dd2', nhanh: 'Doanh điền', kyNguyen: 'Đồ đồng', ten: 'Đồn điền biên ải', quan: 5200, luong: 6000, ngay: 220, can: 'dd1', moTa: '+12% thuế & +1 ô quy thuận đồng thời', tacDung: { heSoThue: 0.12, oQuyThuan: 1 } },
    { id: 'dd3', nhanh: 'Doanh điền', kyNguyen: 'Đồ sắt', ten: 'Lò gốm & Làng nghề', quan: 7800, luong: 8000, ngay: 260, can: 'dd2', moTa: '+15% thuế & mở khoá Gốm sứ', tacDung: { heSoThue: 0.15, moHang: 'gom' } },
    { id: 'dd4', nhanh: 'Doanh điền', kyNguyen: 'Đồ sắt', ten: 'Thương cảng Vân Đồn', quan: 11000, luong: 10000, ngay: 310, can: 'dd3', moTa: '+2 Thương lộ tối đa & mở Hương liệu', tacDung: { thuongLo: 2, moHang: 'huonglieu' } },
    { id: 'dd5', nhanh: 'Doanh điền', kyNguyen: 'Hỏa khí', ten: 'Đúc tiền & Ngân hàng sơ khai', quan: 15500, luong: 14000, ngay: 350, can: 'dd4', moTa: '+25% thu thuế toàn quốc', tacDung: { heSoThue: 0.25 } },

    // Giáo hoá (5)
    { id: 'gh1', nhanh: 'Giáo hoá', kyNguyen: 'Đồ đồng', ten: 'Lễ hội trống đồng', quan: 2000, luong: 3500, ngay: 140, moTa: '+5 Lòng dân, +15% tốc độ quy thuận', tacDung: { tocDoQuyThuan: 0.15 } },
    { id: 'gh2', nhanh: 'Giáo hoá', kyNguyen: 'Đồ đồng', ten: 'Hương ước làng xã', quan: 4400, luong: 5000, ngay: 200, can: 'gh1', moTa: '+20% tốc độ quy thuận & +3 Độc lập', tacDung: { tocDoQuyThuan: 0.20 } },
    { id: 'gh3', nhanh: 'Giáo hoá', kyNguyen: 'Đồ sắt', ten: 'Khuyến học & Khoa cử', quan: 7200, luong: 7500, ngay: 260, can: 'gh2', moTa: '+20% tốc độ nghiên cứu & +5 Văn hiến', tacDung: { tocDoNC: 0.20 } },
    { id: 'gh4', nhanh: 'Giáo hoá', kyNguyen: 'Đồ sắt', ten: 'Quốc Sử Quán', quan: 10500, luong: 9500, ngay: 300, can: 'gh3', moTa: '+1 ô quy thuận & giảm suy giảm lòng dân', tacDung: { oQuyThuan: 1 } },
    { id: 'gh5', nhanh: 'Giáo hoá', kyNguyen: 'Hỏa khí', ten: 'Bình Ngô Đại Cáo', quan: 14500, luong: 13000, ngay: 340, can: 'gh4', moTa: '+10 Độc lập, +8 Văn hiến, giảm hiếu chiến nhanh ×1,5', tacDung: { giamHieuChien: 1.5 } },

    // Quân chế (5)
    { id: 'qc1', nhanh: 'Quân chế', kyNguyen: 'Đồ đồng', ten: 'Ngụ binh ư nông', quan: 3000, luong: 4500, ngay: 170, moTa: 'Giảm 20% lương nuôi quân & tăng nguồn lính', tacDung: { giamLuongQuan: 0.20 } },
    { id: 'qc2', nhanh: 'Quân chế', kyNguyen: 'Đồ đồng', ten: 'Dân binh giữ làng', quan: 5200, luong: 6000, ngay: 210, can: 'qc1', moTa: '+30% sức chiến đấu dân binh & +500 đồn trú miễn phí', tacDung: { donMienPhi: 500 } },
    { id: 'qc3', nhanh: 'Quân chế', kyNguyen: 'Đồ sắt', ten: 'Trạm tiếp vận Dân phu', quan: 7600, luong: 8500, ngay: 260, can: 'qc2', moTa: 'Giảm 40% chi phí hậu cần dân phu khi xuất chinh', tacDung: { giamHauCan: 0.40 } },
    { id: 'qc4', nhanh: 'Quân chế', kyNguyen: 'Đồ sắt', ten: 'Binh thư yếu lược', quan: 11200, luong: 11000, ngay: 310, can: 'qc3', moTa: '+20% sức đánh toàn quân & +10% phòng thủ', tacDung: { sucDanh: 0.20 } },
    { id: 'qc5', nhanh: 'Quân chế', kyNguyen: 'Hỏa khí', ten: 'Thủy quân Bạch Đằng', quan: 15000, luong: 14000, ngay: 350, can: 'qc4', moTa: '+35% sức mạnh Hải quân & chặn tàu địch xâm nhập', tacDung: { haiQuan: 0.35 } },

    // Học thuật (5)
    { id: 'ht1', nhanh: 'Học thuật', kyNguyen: 'Đồ đồng', ten: 'Lịch pháp & Thiên văn', quan: 2600, luong: 3200, ngay: 150, moTa: '+15% tốc độ nghiên cứu', tacDung: { tocDoNC: 0.15 } },
    { id: 'ht2', nhanh: 'Học thuật', kyNguyen: 'Đồ đồng', ten: 'Y thuật Nam dược', quan: 4800, luong: 5200, ngay: 210, can: 'ht1', moTa: 'Giảm 40% hao hụt dịch bệnh & tăng dân số', tacDung: { tocDoNC: 0.10 } },
    { id: 'ht3', nhanh: 'Học thuật', kyNguyen: 'Đồ sắt', ten: 'Địa dư chí & Hải đồ', quan: 8200, luong: 7800, ngay: 270, can: 'ht2', moTa: '+25% thu nhập Ngư trường & mở tầm nhìn biển', tacDung: { nguTruong: 0.25 } },
    { id: 'ht4', nhanh: 'Học thuật', kyNguyen: 'Đồ sắt', ten: 'Kỹ thuật in mộc bản', quan: 11500, luong: 10000, ngay: 310, can: 'ht3', moTa: '+25% tốc độ nghiên cứu toàn quốc', tacDung: { tocDoNC: 0.25 } },
    { id: 'ht5', nhanh: 'Học thuật', kyNguyen: 'Hỏa khí', ten: 'Bách khoa Toàn thư', quan: 16000, luong: 14000, ngay: 360, can: 'ht4', moTa: '+30% nghiên cứu & +15% thuế', tacDung: { tocDoNC: 0.30, heSoThue: 0.15 } },

    // Thể chế (4)
    { id: 'tc1', nhanh: 'Thể chế', kyNguyen: 'Đồ đồng', ten: 'Quận huyện sơ khai', quan: 4000, luong: 5000, ngay: 200, moTa: 'Mở bậc Tự chủ, +10% thuế', tacDung: { heSoThue: 0.10 } },
    { id: 'tc2', nhanh: 'Thể chế', kyNguyen: 'Đồ sắt', ten: 'Hình thư & Luật pháp', quan: 8500, luong: 8500, ngay: 280, can: 'tc1', moTa: '+1 ô quy thuận, +12% thuế, +5 Lòng dân', tacDung: { oQuyThuan: 1, heSoThue: 0.12 } },
    { id: 'tc3', nhanh: 'Thể chế', kyNguyen: 'Đồ sắt', ten: 'Lục Bộ & Khoa cử', quan: 13500, luong: 12000, ngay: 330, can: 'tc2', moTa: '+15% hiệu quả triều đình & +15% thuế', tacDung: { heSoThue: 0.15 } },
    { id: 'tc4', nhanh: 'Thể chế', kyNguyen: 'Hỏa khí', ten: 'Hồng Đức Quốc Triều', quan: 19000, luong: 16000, ngay: 380, can: 'tc3', moTa: '+20% thuế, +10 Văn hiến, +10 Độc lập', tacDung: { heSoThue: 0.20 } }
  ];

  const BAC_THE_CHE = [
    { bac: 1, ten: 'Liên minh bộ lạc', moTa: 'Hùng Vương thống lĩnh 15 bộ Lạc Việt.' },
    { bac: 2, ten: 'Nhà nước Tự chủ', moTa: 'Thiết lập quận huyện, củng cố biên cương.' },
    { bac: 3, ten: 'Quân chủ quý tộc', moTa: 'Tôn thất nắm trọng binh, văn võ song toàn.' },
    { bac: 4, ten: 'Quân chủ quan liêu', moTa: 'Khoa cử tuyển hiền, pháp độ nghiêm minh.' },
    { bac: 5, ten: 'Tập quyền cao độ', moTa: 'Lục bộ phân quyền, quốc lực cực thịnh.' },
    { bac: 6, ten: 'Quốc gia Hiện đại', moTa: 'Hội nhập ngũ châu, bảo vệ vững chắc chủ quyền.' }
  ];

  const QUOC_SACH = [
    { id: 'khuyennong', ten: 'Khuyến nông', moTa: '+15% lương thực, +2 Lòng dân/năm' },
    { id: 'cuongbinh', ten: 'Cường binh', moTa: '+15% sức đánh, +25% hồi nguồn lính' },
    { id: 'thongthuong', ten: 'Thông thương', moTa: '+20% thu thương lộ & ngư trường' },
    { id: 'hoahieu', ten: 'Hòa hiếu', moTa: 'Giảm hiếu chiến nhanh ×1,4, +15% ngoại giao' },
    { id: 'khaipha', ten: 'Nam tiến khai phá', moTa: '-25% phí khai phá, +25% tốc độ quy thuận' }
  ];

  const HANG_HOA = [
    { id: 'dong', ten: 'Đồng thau', gia: 180, moSan: true, moTa: 'Đúc trống đồng, giáo mác, tiền xu' },
    { id: 'muoi', ten: 'Muối biển', gia: 120, moSan: true, moTa: 'Thiết yếu cho dân sinh & hành quân' },
    { id: 'ngua', ten: 'Ngựa chiến', gia: 280, moSan: true, moTa: 'Trang bị Kỵ binh cơ động' },
    { id: 'tramhuong', ten: 'Trầm hương', gia: 340, moSan: true, moTa: 'Sản vật quý miền Trung, giá trị xuất khẩu cao' },
    { id: 'tolua', ten: 'Tơ lụa', gia: 310, moSan: false, moTa: 'Mở bằng công nghệ Trồng dâu nuôi tằm' },
    { id: 'sat', ten: 'Sắt thép', gia: 290, moSan: false, moTa: 'Mở bằng công nghệ Rèn thép Bách Luyện' },
    { id: 'gom', ten: 'Gốm sứ', gia: 260, moSan: false, moTa: 'Mở bằng công nghệ Lò gốm & Làng nghề' },
    { id: 'huonglieu', ten: 'Hương liệu Nam Dương', gia: 420, moSan: false, moTa: 'Mở bằng Thương cảng Vân Đồn' },
    { id: 'diemtieu', ten: 'Diêm tiêu', gia: 480, moSan: false, moTa: 'Mở bằng Thuốc súng & Hỏa hổ' }
  ];

  const HIEN_TAI_GOC = [
    { id: 'lachau1', ten: 'Lạc Hầu Trưởng', loai: 'van', ghe: 'lachau', phi: 6000, moTa: '+12% thu thuế toàn quốc', tacDung: { thue: 0.12 } },
    { id: 'lactuong1', ten: 'Lạc Tướng Tiên Phong', loai: 'vo', ghe: 'lactuong', phi: 6500, moTa: '+12% sức chiến đấu toàn quân', tacDung: { sucDanh: 0.12 } },
    { id: 'quanlang1', ten: 'Quan Lang Thủy Lợi', loai: 'van', ghe: 'quanlang', phi: 5500, moTa: '+15% lương thực & +15% tốc độ nghiên cứu', tacDung: { luong: 0.15, nc: 0.15 } },
    { id: 'caolo', ten: 'Cao Lỗ', loai: 'vo', ghe: 'lactuong', phi: 12000, moTa: '+22% sức đánh Cung nỏ & +25% phòng thủ thành', tacDung: { sucDanh: 0.22 } },
    { id: 'ngoquyen', ten: 'Ngô Quyền', loai: 'vo', ghe: 'lactuong', phi: 15000, moTa: '+28% sức đánh thủy bộ toàn quân', tacDung: { sucDanh: 0.28 } },
    { id: 'lythuongkiet', ten: 'Lý Thường Kiệt', loai: 'vo', ghe: 'lactuong', phi: 18000, moTa: '+32% sức đánh, giảm 20% lương nuôi quân', tacDung: { sucDanh: 0.32 } },
    { id: 'tranhungdao', ten: 'Trần Hưng Đạo', loai: 'vo', ghe: 'lactuong', phi: 22000, moTa: '+38% sức đánh, +25% tốc độ hồi nguồn lính', tacDung: { sucDanh: 0.38 } },
    { id: 'nguyentrai', ten: 'Nguyễn Trãi', loai: 'van', ghe: 'lachau', phi: 18000, moTa: '+22% thuế, +25% nghiên cứu, giảm hiếu chiến', tacDung: { thue: 0.22, nc: 0.25 } },
    { id: 'lethanh', ten: 'Lê Thánh Tông', loai: 'van', ghe: 'quanlang', phi: 20000, moTa: '+25% thuế, +20% lương thực, +20% quy thuận', tacDung: { thue: 0.25, luong: 0.20 } }
  ];

  /* MỐC DÒNG SỬ MỞ (BOTTOM TIMELINE STRIP) */
  const MOC_DONG_SU = [
    { nam: -700, trieuDai: 'HỒNG BÀNG – VĂN LANG', ten: 'Nhà nước Văn Lang hình thành', moTa: 'Hùng Vương thứ 1 dựng nước Văn Lang tại Phong Châu.' },
    { nam: -257, trieuDai: 'ÂU LẠC', ten: 'An Dương Vương dựng thành Cổ Loa', moTa: 'Thục Phán hợp nhất Lạc Việt và Âu Việt, xây loa thành.' },
    { nam: -111, trieuDai: 'BẮC THUỘC', ten: 'Khởi nghĩa giữ nền tự chủ', moTa: 'Sóng gió phương Bắc tràn xuống, thử thách ý chí độc lập.' },
    { nam: 40, trieuDai: 'TRƯNG VƯƠNG', ten: 'Hai Bà Trưng phất cờ khởi nghĩa', moTa: 'Mê Linh dậy sóng, thu phục 65 thành trì.' },
    { nam: 938, trieuDai: 'ĐỘC LẬP', ten: 'Chiến thắng Bạch Đằng 938', moTa: 'Ngô Quyền phá tan quân Nam Hán, mở kỷ nguyên độc lập.' },
    { nam: 1010, trieuDai: 'ĐẠI VIỆT – NHÀ LÝ', ten: 'Dời đô về Thăng Long', moTa: 'Lý Thái Tổ ban Chiếu dời đô, mở thời kỳ cực thịnh.' },
    { nam: 1288, trieuDai: 'NHÀ TRẦN', ten: 'Hào khí Đông A — Ba lần thắng Nguyên Mông', moTa: 'Sông Bạch Đằng ghi danh chiến công hiển hách.' },
    { nam: 1428, trieuDai: 'NHÀ HẬU LÊ', ten: 'Bình Ngô Đại Cáo — Đại Việt thái bình', moTa: 'Lê Lợi và Nguyễn Trãi lập lại nền thái bình muôn thuở.' },
    { nam: 1789, trieuDai: 'TÂY SƠN', ten: 'Quang Trung đại phá Ngọc Hồi – Đống Đa', moTa: 'Hành quân thần tốc giữ vững giang sơn.' },
    { nam: 1802, trieuDai: 'NHÀ NGUYỄN', ten: 'Thống nhất non sông từ Bắc chí Nam', moTa: 'Xác lập chủ quyền trọn vẹn cả Hoàng Sa và Trường Sa.' }
  ];

  const SU_KIEN_LICH_SU = [
    { id: 'ev_muamang', namMin: -698, tieuDe: 'Mùa màng bội thu sông Hồng', moTa: 'Phù sa bồi đắp, dân chúng đồng bằng Bắc Bộ được mùa lớn.',
      luaChon: [
        { ten: 'Trữ lương vào kho triều đình (+25.000 lương)', tacDung: s => { s.taiNguyen.luong += 25000; } },
        { ten: 'Miễn giảm tô thuế cho dân (+5 Lòng dân, +10.000 lương)', tacDung: s => { s.taiNguyen.luong += 10000; s.chiSo.longDan = Math.min(100, s.chiSo.longDan + 5); } }
      ] },
    { id: 'ev_trongdong', namMin: -695, tieuDe: 'Nghệ nhân đúc Trống đồng Đông Sơn', moTa: 'Các làng đúc đồng dâng lên chiếc trống đồng chạm khắc chim Lạc tinh xảo.',
      luaChon: [
        { ten: 'Tổ chức đại lễ trống đồng (-3.000 quan, +6 Văn hiến, +4 Lòng dân)', tacDung: s => { s.taiNguyen.quan = Math.max(0, s.taiNguyen.quan - 3000); s.chiSo.vanHien = Math.min(100, s.chiSo.vanHien + 6); s.chiSo.longDan = Math.min(100, s.chiSo.longDan + 4); } },
        { ten: 'Thưởng công nghệ nhân (+3 Văn hiến)', tacDung: s => { s.chiSo.vanHien = Math.min(100, s.chiSo.vanHien + 3); } }
      ] },
    { id: 'ev_bienai', namMin: -690, tieuDe: 'Tin báo từ biên ải Việt Bắc', moTa: 'Quân tuần biên báo tin các bộ lạc phương Bắc đang tụ tập trao đổi binh khí.',
      luaChon: [
        { ten: 'Tăng cường đồn trú biên ải (-4.000 quan, +800 quân Việt Bắc)', tacDung: s => { s.taiNguyen.quan = Math.max(0, s.taiNguyen.quan - 4000); const vb = s.vung.find(x => x.id === 'vietbac'); if (vb) vb.don += 800; } },
        { ten: 'Cử sứ giả giao hảo (+10 quan hệ Bách Việt & Điền)', tacDung: s => { if (s.ngoaiGiao.bachviet) s.ngoaiGiao.bachviet.quanHe += 10; if (s.ngoaiGiao.dien) s.ngoaiGiao.dien.quanHe += 10; } }
      ] },
    { id: 'ev_thuongthuyen', namMin: -684, tieuDe: 'Thương thuyền Nam Dương ghé cảng', moTa: 'Đoàn thuyền buôn phương Nam mang theo hương liệu và thiếc quý cập bến Hải Đông.',
      luaChon: [
        { ten: 'Mở chợ trao đổi (+12.000 quan, +3 Kinh tế)', tacDung: s => { s.taiNguyen.quan += 12000; s.chiSo.kinhTe = Math.min(100, s.chiSo.kinhTe + 3); } },
        { ten: 'Mua bản đồ hải trình (-2.000 quan, +4 Văn hiến, +300 gỗ)', tacDung: s => { s.taiNguyen.quan = Math.max(0, s.taiNguyen.quan - 2000); s.chiSo.vanHien = Math.min(100, s.chiSo.vanHien + 4); s.taiNguyen.go += 300; } }
      ] }
  ];

  const SLIDE_MO_DAU = [
    { so: '1 / 4', tieuDe: 'Năm 700 TCN — Bình minh Văn Lang', noiDung: 'Từ lưu vực Sông Hồng đến dải đất Thanh – Nghệ, nhà nước Văn Lang vừa hình thành với 7 vùng lõi, 400 nghìn dân và 5.000 tinh binh.' },
    { so: '2 / 4', tieuDe: 'Bản đồ Địa hình & Thủy mặc thực tế', noiDung: 'Chuyển đổi linh hoạt giữa bản đồ Địa hình sơn hà và Tranh thủy mặc cổ điển. Khai phá đất hoang phương Nam, vươn ra Hoàng Sa – Trường Sa và 16 Ngư trường Biển Đông.' },
    { so: '3 / 4', tieuDe: 'Ngoại giao, Hiếu chiến & Mật thám', noiDung: 'Phải Tuyên chiến trước khi xuất binh. Mở rộng quá nhanh sẽ đẩy Điểm hiếu chiến lên cao và kích hoạt Đại liên minh. Hãy khéo léo dùng Mật thám, Chư hầu và Quy thuận.' },
    { so: '4 / 4', tieuDe: '3 Binh chủng khắc chế & Hải quân', noiDung: 'Phối hợp Bộ binh > Kỵ binh > Cung nỏ > Bộ binh, đóng chiến thuyền ở Bến thuyền và đảm bảo hậu cần Dân phu khi viễn chinh. Mời Quốc Chủ trị quốc!' }
  ];

  return {
    DO_KHO, PHE_PHAI, VUNG_GOC, SONG_NGOI, DAY_NUI, NGU_TRUONG,
    CONG_TRINH, BINH_CHUNG, LOAI_THUYEN, CONG_NGHE, BAC_THE_CHE,
    QUOC_SACH, HANG_HOA, HIEN_TAI_GOC, MOC_DONG_SU, SU_KIEN_LICH_SU, SLIDE_MO_DAU
  };
})();
