/* ============================================================
 * KOH REIGN — DỮ LIỆU TRÒ CHƠI (100% TIẾNG VIỆT CÓ DẤU)
 * ============================================================ */
window.KOH_REIGN_DATA = (() => {
  'use strict';

  const DO_KHO = {
    de: {
      ma: 'de', ten: 'Dễ', diemHeSo: 0.8,
      tomTat: 'Phe máy nghèo hơn, mộ ít quân hơn và ít nhắm vào ta. Phù hợp người mới. Điểm ×0,8',
      chiTiet: [
        'Thuế phe máy ×0,65, mộ quân ×0,4',
        'Đầu ván: dân máy ×0,8, đồn trú máy ×0,7',
        'Yên ổn đầu ván 80 năm; quân xâm lược ×0,5',
        'Liên minh chống ta khi ta giữ 55% số vùng cả bản đồ'
      ],
      thueMay: 0.65, moQuanMay: 0.4, danMay: 0.8, donMay: 0.7, yenOn: 80, xamLuoc: 0.5, nguongLienMinh: 0.55
    },
    thuong: {
      ma: 'thuong', ten: 'Thường', diemHeSo: 1.0,
      tomTat: 'Phe máy cân bằng vừa sức. Điểm ×1',
      chiTiet: [
        'Thuế phe máy ×1 (nước nhỏ ≤8 vùng ×1,5)',
        'Đầu ván: dân máy ×1, đồn trú máy ×1',
        'Máy giữ đồn trú tối thiểu 1% dân mỗi vùng (biên giới ×2)',
        'Yên ổn đầu ván 70 năm; quân xâm lược ×0,7; liên minh ở 45% vùng'
      ],
      thueMay: 1.0, moQuanMay: 1.0, danMay: 1.0, donMay: 1.0, yenOn: 70, xamLuoc: 0.7, nguongLienMinh: 0.45
    },
    kho: {
      ma: 'kho', ten: 'Khó', diemHeSo: 1.25,
      tomTat: 'Phe máy giàu hơn, đồn trú dày, tích cực tranh chấp biên giới. Điểm ×1,25',
      chiTiet: [
        'Thuế phe máy ×1,15 (nước nhỏ ×2), lính rẻ 15%, chiêu quân ×1,2',
        'Máy giữ đồn trú tối thiểu 2% dân mỗi vùng',
        'Yên ổn đầu ván 60 năm; quân xâm lược ×0,85; liên minh ở 35% vùng'
      ],
      thueMay: 1.15, moQuanMay: 1.2, danMay: 1.1, donMay: 1.25, yenOn: 60, xamLuoc: 0.85, nguongLienMinh: 0.35
    },
    ratkho: {
      ma: 'ratkho', ten: 'Rất khó', diemHeSo: 1.5,
      tomTat: 'Phe máy rất giàu, nuôi đại quân thường trực ở biên giới. Điểm ×1,5',
      chiTiet: [
        'Thuế phe máy ×1,4 (nước nhỏ ×2,5), lính rẻ 25%, chiêu quân ×1,45',
        'Máy giữ đồn trú tối thiểu 8% dân mỗi vùng',
        'Yên ổn đầu ván 50 năm; quân xâm lược ×1; liên minh ở 25% vùng'
      ],
      thueMay: 1.4, moQuanMay: 1.45, danMay: 1.2, donMay: 1.6, yenOn: 50, xamLuoc: 1.0, nguongLienMinh: 0.25
    }
  };

  const PHE_PHAI = {
    ta: { ma: 'ta', ten: 'Văn Lang', mau: '#c94c38', laTa: true },
    trong: { ma: 'trong', ten: 'Đất hoang khai phá', mau: '#5d5343' },
    thuc: { ma: 'thuc', ten: 'Thục', mau: '#4b7ea8', quanHe: -10 },
    so: { ma: 'so', ten: 'Sở', mau: '#6f599c', quanHe: -15 },
    ngo: { ma: 'ngo', ten: 'Ngô', mau: '#4a8e72', quanHe: 5 },
    tan: { ma: 'tan', ten: 'Tần', mau: '#8d5b3e', quanHe: -25 },
    chu: { ma: 'chu', ten: 'Chu', mau: '#998242', quanHe: 0 },
    te: { ma: 'te', ten: 'Tề', mau: '#3e7c8a', quanHe: 10 },
    yen: { ma: 'yen', ten: 'Yên', mau: '#6c7a89', quanHe: 5 },
    chanlap: { ma: 'chanlap', ten: 'Chân Lạp', mau: '#8c7238', quanHe: 0 },
    ailao: { ma: 'ailao', ten: 'Ai Lao', mau: '#6b8547', quanHe: 10 }
  };

  const VUNG_GOC = [
    { id: 'songhong', ten: 'Sông Hồng', chu: 'ta', diaHinh: 'Đồng bằng', dienTich: 18500, dan: 115000, don: 1400, goNgay: 2.2, longDan: 58, capThanh: 1,
      pts: '380,315 445,305 462,340 432,368 386,356', cx: 422, cy: 336,
      giap: ['vietbac', 'hatuyen', 'haidong', 'thanhhoa', 'caolang'], congTrinh: ['phu', 'ruongde', 'doanhtrai'] },
    { id: 'vietbac', ten: 'Việt Bắc', chu: 'ta', diaHinh: 'Rừng núi', dienTich: 16200, dan: 48000, don: 650, goNgay: 2.8, longDan: 55, capThanh: 1,
      pts: '355,260 415,255 425,305 380,315 348,295', cx: 386, cy: 286,
      giap: ['songhong', 'hatuyen', 'caolang', 'thuc'], congTrinh: ['phu', 'traigo'] },
    { id: 'hatuyen', ten: 'Hà Tuyên', chu: 'ta', diaHinh: 'Rừng núi', dienTich: 17400, dan: 42000, don: 550, goNgay: 2.6, longDan: 54, capThanh: 1,
      pts: '305,270 355,260 348,295 380,315 360,348 310,330', cx: 342, cy: 302,
      giap: ['vietbac', 'songhong', 'thanhhoa', 'thuc', 'ailao'], congTrinh: ['phu', 'traigo'] },
    { id: 'caolang', ten: 'Cao Lạng', chu: 'ta', diaHinh: 'Rừng núi', dienTich: 14800, dan: 44000, don: 650, goNgay: 2.5, longDan: 55, capThanh: 1,
      pts: '415,255 478,258 488,298 445,305 425,305', cx: 452, cy: 282,
      giap: ['vietbac', 'songhong', 'haidong', 'linhnam', 'so'], congTrinh: ['phu', 'thanhluy'] },
    { id: 'haidong', ten: 'Hải Đông', chu: 'ta', diaHinh: 'Duyên hải', dienTich: 11200, dan: 54000, don: 650, goNgay: 1.8, longDan: 56, capThanh: 1,
      pts: '445,305 488,298 504,335 462,340', cx: 475, cy: 320,
      giap: ['caolang', 'songhong', 'linhnam'], congTrinh: ['phu', 'benthuyen'] },
    { id: 'thanhhoa', ten: 'Thanh Hóa', chu: 'ta', diaHinh: 'Đồng bằng', dienTich: 16400, dan: 52000, don: 600, goNgay: 2.0, longDan: 54, capThanh: 1,
      pts: '360,348 386,356 432,368 424,410 368,402', cx: 394, cy: 378,
      giap: ['hatuyen', 'songhong', 'nghetinh', 'ailao'], congTrinh: ['phu', 'ruongde'] },
    { id: 'nghetinh', ten: 'Nghệ Tĩnh', chu: 'ta', diaHinh: 'Duyên hải', dienTich: 18500, dan: 45000, don: 500, goNgay: 2.1, longDan: 53, capThanh: 1,
      pts: '368,402 424,410 442,452 388,454', cx: 404, cy: 428,
      giap: ['thanhhoa', 'binhtrithien', 'ailao'], congTrinh: ['phu'] },

    { id: 'binhtrithien', ten: 'Bình Trị Thiên', chu: 'trong', diaHinh: 'Duyên hải', dienTich: 17800, dan: 24000, don: 350, goNgay: 2.0, longDan: 50, capThanh: 1,
      pts: '388,454 442,452 468,494 416,502', cx: 428, cy: 476,
      giap: ['nghetinh', 'quangnam', 'ailao'], congTrinh: [] },
    { id: 'quangnam', ten: 'Quảng Nam', chu: 'trong', diaHinh: 'Duyên hải', dienTich: 16500, dan: 26000, don: 400, goNgay: 1.9, longDan: 50, capThanh: 1,
      pts: '416,502 468,494 494,536 446,548', cx: 456, cy: 520,
      giap: ['binhtrithien', 'taynguyen', 'namtrungbo'], congTrinh: [] },
    { id: 'taynguyen', ten: 'Tây Nguyên', chu: 'trong', diaHinh: 'Cao nguyên', dienTich: 29000, dan: 19000, don: 350, goNgay: 3.1, longDan: 48, capThanh: 1,
      pts: '382,515 416,502 446,548 426,586 382,566', cx: 412, cy: 545,
      giap: ['quangnam', 'namtrungbo', 'dongnambo', 'chanlap', 'ailao'], congTrinh: [] },
    { id: 'namtrungbo', ten: 'Nam Trung Bộ', chu: 'trong', diaHinh: 'Duyên hải', dienTich: 15800, dan: 22000, don: 380, goNgay: 1.7, longDan: 50, capThanh: 1,
      pts: '446,548 494,536 496,586 452,598 426,586', cx: 466, cy: 568,
      giap: ['quangnam', 'taynguyen', 'dongnambo'], congTrinh: [] },
    { id: 'dongnambo', ten: 'Đông Nam Bộ', chu: 'trong', diaHinh: 'Đồng bằng', dienTich: 23500, dan: 28000, don: 420, goNgay: 2.2, longDan: 52, capThanh: 1,
      pts: '382,566 426,586 452,598 432,632 378,616', cx: 414, cy: 600,
      giap: ['taynguyen', 'namtrungbo', 'taynambo', 'chanlap'], congTrinh: [] },
    { id: 'taynambo', ten: 'Tây Nam Bộ', chu: 'trong', diaHinh: 'Đồng bằng', dienTich: 31000, dan: 30000, don: 420, goNgay: 1.9, longDan: 52, capThanh: 1,
      pts: '330,602 378,616 432,632 396,662 328,648', cx: 372, cy: 634,
      giap: ['dongnambo', 'chanlap'], congTrinh: [] },

    { id: 'ailao', ten: 'Ai Lao', chu: 'ailao', diaHinh: 'Rừng núi', dienTich: 54000, dan: 95000, don: 2400, goNgay: 3.0, longDan: 55, capThanh: 1,
      pts: '272,330 310,330 360,348 368,402 388,454 382,515 312,482 276,408', cx: 330, cy: 420,
      giap: ['hatuyen', 'thanhhoa', 'nghetinh', 'binhtrithien', 'taynguyen', 'chanlap', 'thuc'], congTrinh: ['phu', 'doanhtrai'] },
    { id: 'chanlap', ten: 'Chân Lạp', chu: 'chanlap', diaHinh: 'Đồng bằng', dienTich: 62000, dan: 120000, don: 3100, goNgay: 2.4, longDan: 55, capThanh: 1,
      pts: '296,500 382,515 382,566 378,616 330,602 282,565', cx: 338, cy: 556,
      giap: ['ailao', 'taynguyen', 'dongnambo', 'taynambo'], congTrinh: ['phu', 'ruongde'] },

    { id: 'linhnam', ten: 'Lĩnh Nam', chu: 'ngo', diaHinh: 'Duyên hải', dienTich: 48000, dan: 130000, don: 3200, goNgay: 2.5, longDan: 54, capThanh: 1,
      pts: '478,258 582,256 594,306 504,335 488,298', cx: 534, cy: 292,
      giap: ['caolang', 'haidong', 'so', 'ngo'], congTrinh: ['phu', 'benthuyen'] },
    { id: 'thuc', ten: 'Ba Thục', chu: 'thuc', diaHinh: 'Cao nguyên', dienTich: 76000, dan: 180000, don: 4600, goNgay: 3.2, longDan: 56, capThanh: 2,
      pts: '250,185 385,175 415,255 355,260 305,270 250,255', cx: 328, cy: 222,
      giap: ['vietbac', 'hatuyen', 'ailao', 'so', 'tan'], congTrinh: ['phu', 'thanhluy', 'doanhtrai'] },
    { id: 'so', ten: 'Sở', chu: 'so', diaHinh: 'Đồng bằng', dienTich: 92000, dan: 260000, don: 6800, goNgay: 3.0, longDan: 58, capThanh: 2,
      pts: '385,175 548,175 582,256 478,258 415,255', cx: 482, cy: 218,
      giap: ['thuc', 'caolang', 'linhnam', 'ngo', 'tan', 'chu'], congTrinh: ['phu', 'ruongde', 'doanhtrai'] },
    { id: 'ngo', ten: 'Ngô Việt', chu: 'ngo', diaHinh: 'Duyên hải', dienTich: 68000, dan: 210000, don: 5200, goNgay: 2.4, longDan: 57, capThanh: 2,
      pts: '548,175 668,182 672,262 582,256', cx: 616, cy: 220,
      giap: ['so', 'linhnam', 'te', 'chu'], congTrinh: ['phu', 'benthuyen', 'doanhtrai'] },
    { id: 'tan', ten: 'Tần', chu: 'tan', diaHinh: 'Cao nguyên', dienTich: 88000, dan: 240000, don: 7200, goNgay: 2.6, longDan: 60, capThanh: 2,
      pts: '235,96 408,96 418,175 385,175 250,185', cx: 325, cy: 138,
      giap: ['thuc', 'so', 'chu'], congTrinh: ['phu', 'thanhluy', 'doanhtrai'] },
    { id: 'chu', ten: 'Trung Nguyên (Chu)', chu: 'chu', diaHinh: 'Đồng bằng', dienTich: 82000, dan: 250000, don: 5800, goNgay: 2.4, longDan: 58, capThanh: 2,
      pts: '408,96 558,96 548,175 418,175', cx: 484, cy: 136,
      giap: ['tan', 'so', 'ngo', 'te', 'yen'], congTrinh: ['phu', 'truonghoc', 'ruongde'] },
    { id: 'te', ten: 'Tề', chu: 'te', diaHinh: 'Duyên hải', dienTich: 64000, dan: 220000, don: 5600, goNgay: 2.1, longDan: 58, capThanh: 2,
      pts: '558,96 686,104 668,182 548,175', cx: 618, cy: 140,
      giap: ['chu', 'ngo', 'yen'], congTrinh: ['phu', 'benthuyen'] },
    { id: 'yen', ten: 'Yên', chu: 'yen', diaHinh: 'Rừng núi', dienTich: 74000, dan: 165000, don: 4400, goNgay: 2.7, longDan: 56, capThanh: 2,
      pts: '448,30 656,34 686,104 558,96 408,96', cx: 552, cy: 66,
      giap: ['chu', 'te'], congTrinh: ['phu', 'thanhluy'] }
  ];

  const NGU_TRUONG = [
    { ten: 'Bạch Long Vĩ', x: 530, y: 368 },
    { ten: 'Cồn Cỏ', x: 495, y: 468 },
    { ten: 'Quần đảo Hoàng Sa', x: 605, y: 495 },
    { ten: 'Quần đảo Trường Sa', x: 615, y: 615 },
    { ten: 'Vịnh Thái Lan', x: 260, y: 635 }
  ];

  const CONG_TRINH = [
    { id: 'ruongde', ten: 'Ruộng đê', ico: '🌾', quan: 1200, go: 120, ngay: 90, moTa: '+1.800 lương thực/tháng, +1 Kinh tế', tacDung: { luong: 1800, kt: 1 } },
    { id: 'nhadan', ten: 'Nhà dân', ico: '🏘️', quan: 1000, go: 150, ngay: 75, moTa: '+12.000 sức chứa dân cư, +2 Lòng dân vùng', tacDung: { sucChua: 12000, ld: 2 } },
    { id: 'traigo', ten: 'Trại gỗ', ico: '🪵', quan: 900, go: 80, ngay: 60, moTa: '+1,5 gỗ/ngày (+45 gỗ/tháng)', tacDung: { goNgay: 1.5 } },
    { id: 'doanhtrai', ten: 'Doanh trại', ico: '⛺', quan: 1600, go: 180, ngay: 100, moTa: '+45 nguồn lính/tháng, +2 Quân lực', tacDung: { nguonLinh: 45, ql: 2 } },
    { id: 'thanhluy', ten: 'Thành lũy', ico: '🏯', quan: 2400, go: 260, ngay: 150, moTa: '+35% sức phòng thủ vùng khi bị đánh', tacDung: { phongThu: 0.35, ql: 1 } },
    { id: 'truonghoc', ten: 'Trường học', ico: '📚', quan: 1500, go: 140, ngay: 110, moTa: '+2 Văn hiến, +15% tốc độ nghiên cứu', tacDung: { vh: 2, nghienCuu: 0.15 } },
    { id: 'benthuyen', ten: 'Bến thuyền', ico: '⛵', quan: 1800, go: 240, ngay: 120, moTa: '+1 Thương lộ tối đa, +600 quan/tháng', tacDung: { thuongLo: 1, quanThang: 600, kt: 2 } },
    { id: 'trailinh', ten: 'Trại lính', ico: '🛡️', quan: 1400, go: 160, ngay: 90, moTa: 'Giảm 10% chi phí chiêu quân tại vùng', tacDung: { giamChiPhiLinh: 0.1, ql: 1 } },
    { id: 'xuong', ten: 'Xưởng thủ công', ico: '⚒️', quan: 1900, go: 180, ngay: 120, moTa: '+900 quan/tháng, +2 Kinh tế', tacDung: { quanThang: 900, kt: 2 } },
    { id: 'voquan', ten: 'Võ quán', ico: '🥋', quan: 2000, go: 160, ngay: 120, moTa: '+3 Quân lực, tăng sĩ khí khi giao chiến', tacDung: { ql: 3 } },
    { id: 'vanquan', ten: 'Văn quán', ico: '🖋️', quan: 2100, go: 150, ngay: 120, moTa: '+3 Văn hiến, tăng cơ hội gặp hiền tài', tacDung: { vh: 3 } },
    { id: 'nhamon', ten: 'Nha môn', ico: '⚖️', quan: 1700, go: 140, ngay: 100, moTa: '+4 Lòng dân vùng, giảm bất ổn khi thuế cao', tacDung: { ld: 4 } },
    { id: 'loren', ten: 'Lò rèn', ico: '🔥', quan: 2200, go: 200, ngay: 130, moTa: '+12% sức đánh bộ binh, +15 khoáng/tháng', tacDung: { khoangThang: 15, ql: 2 } },
    { id: 'xuongno', ten: 'Xưởng nỏ', ico: '🏹', quan: 2300, go: 220, ngay: 140, moTa: '+18% sức đánh cung nỏ, +2 Quân lực', tacDung: { ql: 2 } },
    { id: 'chuongvoi', ten: 'Chuồng voi', ico: '🐘', quan: 2800, go: 260, ngay: 160, moTa: '+25% sức đột kích tượng binh, +3 Quân lực', tacDung: { ql: 3 } },
    { id: 'tramthambao', ten: 'Trạm thám báo', ico: '👁️', quan: 1500, go: 100, ngay: 80, moTa: '+2 Độc lập, cảnh báo sớm nước láng giềng', tacDung: { dl: 2 } }
  ];

  const CONG_NGHE = [
    { id: 'bb1', nhanh: 'Binh bị', ten: 'Đúc giáo đồng', quan: 2500, luong: 4000, ngay: 180, moTa: '+10% sức chiến đấu toàn quân', yeuCau: null, tacDung: { sucDanh: 0.1 } },
    { id: 'bb2', nhanh: 'Binh bị', ten: 'Nỏ liên châu', quan: 4200, luong: 6000, ngay: 270, moTa: '+15% sức phòng thủ thành và cung nỏ', yeuCau: 'bb1', tacDung: { sucDanh: 0.15, ql: 4 } },
    { id: 'bb3', nhanh: 'Binh bị', ten: 'Rèn binh khí sắt', quan: 6000, luong: 8000, ngay: 360, moTa: 'Mở khóa hàng Sắt, +15% sức đánh', yeuCau: 'bb2', tacDung: { moHang: 'sat', sucDanh: 0.15 } },
    { id: 'bb4', nhanh: 'Binh bị', ten: 'Thuốc súng diêm tiêu', quan: 9500, luong: 12000, ngay: 450, moTa: 'Mở khóa hàng Diêm tiêu, +20% công thành', yeuCau: 'bb3', tacDung: { moHang: 'diemtieu', sucDanh: 0.2 } },
    { id: 'nt1', nhanh: 'Nông tang', ten: 'Kỹ thuật cấy lúa nước', quan: 2000, luong: 3000, ngay: 160, moTa: '+15% sản lượng lương thực toàn quốc', yeuCau: null, tacDung: { heSoLuong: 0.15 } },
    { id: 'nt2', nhanh: 'Nông tang', ten: 'Đắp đê trị thủy', quan: 3600, luong: 5000, ngay: 240, moTa: '+15% lương thực, giảm thiên tai, +3 Lòng dân', yeuCau: 'nt1', tacDung: { heSoLuong: 0.15, ld: 3 } },
    { id: 'nt3', nhanh: 'Nông tang', ten: 'Trồng dâu nuôi tằm', quan: 5000, luong: 6500, ngay: 300, moTa: 'Mở khóa hàng Tơ lụa, +12% thuế thương nghiệp', yeuCau: 'nt2', tacDung: { moHang: 'tolua', heSoThue: 0.12 } },
    { id: 'nt4', nhanh: 'Nông tang', ten: 'Hai vụ chiêm mùa', quan: 7800, luong: 9000, ngay: 380, moTa: '+25% sản lượng lương thực, tăng trưởng dân nhanh', yeuCau: 'nt3', tacDung: { heSoLuong: 0.25 } },
    { id: 'dd1', nhanh: 'Doanh điền', ten: 'Khai hoang lập ấp', quan: 2200, luong: 3500, ngay: 180, moTa: 'Giảm 25% chi phí khai phá vùng đất trống', yeuCau: null, tacDung: { giamKhaiPha: 0.25 } },
    { id: 'dd2', nhanh: 'Doanh điền', ten: 'Đào kênh dẫn nước', quan: 3800, luong: 5500, ngay: 260, moTa: '+10% sức chứa dân số mọi vùng', yeuCau: 'dd1', tacDung: { kt: 4 } },
    { id: 'dd3', nhanh: 'Doanh điền', ten: 'Lò gốm men ngọc', quan: 5400, luong: 7000, ngay: 320, moTa: 'Mở khóa hàng Gốm, +1 Thương lộ tối đa', yeuCau: 'dd2', tacDung: { moHang: 'gom', thuongLo: 1 } },
    { id: 'dd4', nhanh: 'Doanh điền', ten: 'Khai thác mỏ than', quan: 8200, luong: 10000, ngay: 400, moTa: 'Mở khóa hàng Than, +20% sản lượng thủ công', yeuCau: 'dd3', tacDung: { moHang: 'than', heSoThue: 0.2 } },
    { id: 'gh1', nhanh: 'Giáo hoá', ten: 'Truyền khẩu sử thi', quan: 1800, luong: 2500, ngay: 150, moTa: '+4 Văn hiến, +3 Độc lập', yeuCau: null, tacDung: { vh: 4, dl: 3 } },
    { id: 'gh2', nhanh: 'Giáo hoá', ten: 'Mở hương học', quan: 3400, luong: 4500, ngay: 240, moTa: '+15% tốc độ nghiên cứu toàn quốc', yeuCau: 'gh1', tacDung: { tocDoNC: 0.15, vh: 4 } },
    { id: 'gh3', nhanh: 'Giáo hoá', ten: 'Khoa cử tuyển hiền', quan: 5800, luong: 7000, ngay: 320, moTa: 'Giảm 25% chi phí cầu hiền, +5 Văn hiến', yeuCau: 'gh2', tacDung: { vh: 5 } },
    { id: 'gh4', nhanh: 'Giáo hoá', ten: 'Quốc Tử Giám', quan: 8500, luong: 9500, ngay: 400, moTa: '+25% tốc độ nghiên cứu, +8 Văn hiến', yeuCau: 'gh3', tacDung: { tocDoNC: 0.25, vh: 8 } },
    { id: 'qc1', nhanh: 'Quân chế', ten: 'Ngụ binh ư nông', quan: 2400, luong: 3800, ngay: 180, moTa: 'Giảm 20% lương nuôi quân hàng tháng', yeuCau: null, tacDung: { giamLuongQuan: 0.2 } },
    { id: 'qc2', nhanh: 'Quân chế', ten: 'Thủy quân chiến thuyền', quan: 4500, luong: 6000, ngay: 270, moTa: '+20% sức mạnh vùng duyên hải, +1 Thương lộ', yeuCau: 'qc1', tacDung: { thuongLo: 1, ql: 4 } },
    { id: 'qc3', nhanh: 'Quân chế', ten: 'Tượng binh tinh nhuệ', quan: 6500, luong: 8000, ngay: 340, moTa: '+15% sức đánh toàn quân, +5 Quân lực', yeuCau: 'qc2', tacDung: { sucDanh: 0.15, ql: 5 } },
    { id: 'qc4', nhanh: 'Quân chế', ten: 'Binh thư yếu lược', quan: 9200, luong: 11000, ngay: 420, moTa: '+20% sức đánh, +8 Độc lập', yeuCau: 'qc3', tacDung: { sucDanh: 0.2, dl: 8 } },
    { id: 'ht1', nhanh: 'Học thuật', ten: 'Lịch pháp nông vụ', quan: 2000, luong: 3000, ngay: 160, moTa: '+10% lương thực và +10% tốc độ nghiên cứu', yeuCau: null, tacDung: { heSoLuong: 0.1, tocDoNC: 0.1 } },
    { id: 'ht2', nhanh: 'Học thuật', ten: 'Y dược bản thảo', quan: 4000, luong: 5000, ngay: 250, moTa: 'Tăng tốc độ sinh trưởng dân số +20%, +3 Lòng dân', yeuCau: 'ht1', tacDung: { ld: 3 } },
    { id: 'ht3', nhanh: 'Học thuật', ten: 'Hương liệu phương Nam', quan: 5600, luong: 6500, ngay: 300, moTa: 'Mở khóa hàng Hương liệu, +12% thuế', yeuCau: 'ht2', tacDung: { moHang: 'huonglieu', heSoThue: 0.12 } },
    { id: 'ht4', nhanh: 'Học thuật', ten: 'Quốc sử biên niên', quan: 8000, luong: 9000, ngay: 380, moTa: '+10 Văn hiến, +8 Độc lập', yeuCau: 'ht3', tacDung: { vh: 10, dl: 8 } },
    { id: 'tc1', nhanh: 'Thể chế', ten: 'Phân phong Lạc hầu', quan: 2600, luong: 4000, ngay: 200, moTa: 'Lên bậc Thể chế 2: Vương quốc Cổ đại (+10% thuế)', yeuCau: null, tacDung: { theChe: 2, heSoThue: 0.1 } },
    { id: 'tc2', nhanh: 'Thể chế', ten: 'Thiết lập Quận huyện', quan: 5200, luong: 7000, ngay: 300, moTa: 'Lên bậc Thể chế 3: Tập quyền sơ kỳ (+4 Lòng dân)', yeuCau: 'tc1', tacDung: { theChe: 3, ld: 4 } },
    { id: 'tc3', nhanh: 'Thể chế', ten: 'Ban hành Hình thư', quan: 7800, luong: 9500, ngay: 380, moTa: 'Lên bậc Thể chế 4: Quân chủ pháp trị (+15% thuế)', yeuCau: 'tc2', tacDung: { theChe: 4, heSoThue: 0.15 } },
    { id: 'tc4', nhanh: 'Thể chế', ten: 'Cải cách hành chính', quan: 11000, luong: 13000, ngay: 460, moTa: 'Lên bậc Thể chế 5: Đại quốc hưng thịnh (+6 mọi chỉ số)', yeuCau: 'tc3', tacDung: { theChe: 5, ld: 6, ql: 6, kt: 6, vh: 6, dl: 6 } }
  ];

  const BAC_THE_CHE = [
    'Bộ lạc liên minh (Bậc 1)',
    'Vương quốc Cổ đại (Bậc 2)',
    'Tập quyền sơ kỳ (Bậc 3)',
    'Quân chủ pháp trị (Bậc 4)',
    'Đại quốc hưng thịnh (Bậc 5)',
    'Quốc gia hiện đại (Bậc 6)'
  ];

  const QUOC_SACH = [
    { id: 'khuyennong', ten: 'Khuyến nông', moTa: '+20% sản lượng lương thực, +1 Lòng dân/năm' },
    { id: 'luyenbinh', ten: 'Luyện binh', moTa: '+30% tốc độ hồi nguồn lính, +15% sức đánh' },
    { id: 'hochanh', ten: 'Học hành', moTa: '+25% tốc độ nghiên cứu, +2 Văn hiến/năm' },
    { id: 'khaihoang', ten: 'Khai hoang', moTa: 'Giảm 30% chi phí khai phá đất trống & xây dựng' },
    { id: 'hoahieu', ten: 'Hòa hiếu', moTa: '+2 quan hệ với các nước láng giềng mỗi năm, +15% thu thương lộ' }
  ];

  const HANG_HOA = [
    { id: 'dong', ten: 'Đồng', gia: 420, moSan: true, moTa: 'Đúc vũ khí, trống đồng và nông cụ.' },
    { id: 'muoi', ten: 'Muối', gia: 310, moSan: true, moTa: 'Nhu yếu phẩm nuôi quân và giữ lòng dân.' },
    { id: 'ngua', ten: 'Ngựa', gia: 560, moSan: true, moTa: 'Phục vụ kỵ binh và trạm dịch truyền tin.' },
    { id: 'tolua', ten: 'Tơ lụa', gia: 680, moSan: false, moTa: 'Hàng xuất khẩu giá trị cao (mở qua Trồng dâu nuôi tằm).' },
    { id: 'sat', ten: 'Sắt', gia: 590, moSan: false, moTa: 'Rèn binh khí sắc bén (mở qua Rèn binh khí sắt).' },
    { id: 'gom', ten: 'Gốm', gia: 490, moSan: false, moTa: 'Gốm men ngọc giao thương đường biển (mở qua Lò gốm).' },
    { id: 'huonglieu', ten: 'Hương liệu', gia: 760, moSan: false, moTa: 'Trầm hương, quế hồi phương Nam (mở qua Hương liệu).' },
    { id: 'diemtieu', ten: 'Diêm tiêu', gia: 820, moSan: false, moTa: 'Nguyên liệu hỏa khí (mở qua Thuốc súng diêm tiêu).' },
    { id: 'than', ten: 'Than', gia: 540, moSan: false, moTa: 'Nhiên liệu luyện kim (mở qua Khai thác mỏ than).' }
  ];

  const HIEN_TAI_GOC = [
    { id: 'ht_lachau', ten: 'Lạc Hầu Trưởng', loai: 'vankhoa', phi: 1800, chiSo: '+12% thuế & +2 Kinh tế', thuong: { thue: 0.12, kt: 2 } },
    { id: 'ht_lactuong', ten: 'Lạc Tướng Tiên Phong', loai: 'vo', phi: 2000, chiSo: '+12% sức chiến đấu quân đội', thuong: { sucDanh: 0.12, ql: 2 } },
    { id: 'ht_caolo', ten: 'Cao Lỗ', loai: 'vo', phi: 2600, chiSo: '+18% phòng thủ thành & nỏ', thuong: { sucDanh: 0.18, ql: 3 } },
    { id: 'ht_ngoquyen', ten: 'Ngô Quyền', loai: 'vo', phi: 3200, chiSo: '+20% sức đánh thủy bộ & +4 Độc lập', thuong: { sucDanh: 0.2, dl: 4 } },
    { id: 'ht_lythuongkiet', ten: 'Lý Thường Kiệt', loai: 'vo', phi: 3400, chiSo: '+18% sức đánh & +3 Lòng dân', thuong: { sucDanh: 0.18, ld: 3 } },
    { id: 'ht_tranquoctuan', ten: 'Trần Quốc Tuấn', loai: 'vo', phi: 3800, chiSo: '+25% sức chiến đấu đại quân', thuong: { sucDanh: 0.25, ql: 4 } },
    { id: 'ht_chuvanan', ten: 'Chu Văn An', loai: 'vankhoa', phi: 2600, chiSo: '+20% tốc độ nghiên cứu & +4 Văn hiến', thuong: { tocDoNC: 0.2, vh: 4 } },
    { id: 'ht_nguyentrai', ten: 'Nguyễn Trãi', loai: 'vankhoa', phi: 3600, chiSo: '+15% nghiên cứu, +4 Lòng dân, +4 Văn hiến', thuong: { tocDoNC: 0.15, ld: 4, vh: 4 } },
    { id: 'ht_daoduytu', ten: 'Đào Duy Từ', loai: 'tri', phi: 3000, chiSo: '+15% lương thực & giảm 15% chi phí xây dựng', thuong: { luong: 0.15, kt: 3 } },
    { id: 'ht_nguyencongtru', ten: 'Nguyễn Công Trứ', loai: 'tri', phi: 3100, chiSo: '+20% lương thực & khai hoang nhanh', thuong: { luong: 0.2, kt: 4 } }
  ];

  const SU_KIEN_LICH_SU = [
    {
      id: 'sk_trithuy', nam: -698, tieuDe: 'Lũ lớn sông Hồng',
      moTa: 'Nước sông Hồng dâng cao đe dọa mùa màng vùng đồng bằng. Triều đình cần quyết sách trị thủy khẩn cấp.',
      luaChon: [
        { ten: 'Huy động dân đắp đê lớn (-12.000 quan, -300 gỗ)', lechSu: 0, hanhDong: (s, gh) => { s.taiNguyen.quan = Math.max(0, s.taiNguyen.quan - 12000); s.taiNguyen.go = Math.max(0, s.taiNguyen.go - 300); s.chiSo.longDan = gh(s.chiSo.longDan + 6, 0, 100); s.chiSo.kinhTe = gh(s.chiSo.kinhTe + 4, 0, 100); } },
        { ten: 'Phát chẩn lương cứu đói (-25.000 lương thực)', lechSu: 1, hanhDong: (s, gh) => { s.taiNguyen.luong = Math.max(0, s.taiNguyen.luong - 25000); s.chiSo.longDan = gh(s.chiSo.longDan + 4, 0, 100); } },
        { ten: 'Để các bộ tự ứng phó (không tốn ngân khố)', lechSu: 2, hanhDong: (s, gh) => { s.chiSo.longDan = gh(s.chiSo.longDan - 8, 0, 100); } }
      ]
    },
    {
      id: 'sk_thuongthuyen', nam: -692, tieuDe: 'Thương thuyền phương Đông cập bến Hải Đông',
      moTa: 'Đoàn thuyền buôn mang theo đồng thau và vải vóc đề nghị giao thương dài hạn.',
      luaChon: [
        { ten: 'Mở bến giao thương (+18.000 quan, +4 Kinh tế)', lechSu: 0, hanhDong: (s, gh) => { s.taiNguyen.quan += 18000; s.chiSo.kinhTe = gh(s.chiSo.kinhTe + 4, 0, 100); } },
        { ten: 'Thu thuế nặng giữ biên cương (+8.000 quan, +4 Độc lập)', lechSu: 1, hanhDong: (s, gh) => { s.taiNguyen.quan += 8000; s.chiSo.docLap = gh(s.chiSo.docLap + 4, 0, 100); } }
      ]
    },
    {
      id: 'sk_aulac', nam: -680, tieuDe: 'Hội nghị các bộ Lạc Việt & Âu Việt',
      moTa: 'Các thủ lĩnh vùng núi phía Bắc bày tỏ nguyện vọng liên kết chặt chẽ hơn trước sức ép từ phương Bắc.',
      luaChon: [
        { ten: 'Lập minh ước hợp nhất (+6 Độc lập, +5 Quân lực, -10.000 quan)', lechSu: 0, hanhDong: (s, gh) => { s.taiNguyen.quan = Math.max(0, s.taiNguyen.quan - 10000); s.chiSo.docLap = gh(s.chiSo.docLap + 6, 0, 100); s.chiSo.quanLuc = gh(s.chiSo.quanLuc + 5, 0, 100); } },
        { ten: 'Giữ nguyên lệ cũ, tặng lễ vật (-6.000 lương, +3 Lòng dân)', lechSu: 2, hanhDong: (s, gh) => { s.taiNguyen.luong = Math.max(0, s.taiNguyen.luong - 6000); s.chiSo.longDan = gh(s.chiSo.longDan + 3, 0, 100); } }
      ]
    },
    {
      id: 'sk_namtien', nam: -660, tieuDe: 'Đoàn khẩn hoang xuôi phương Nam',
      moTa: 'Nhiều gia đình nông dân ở Nghệ Tĩnh xin phép triều đình mở đất về phía Nam để lập làng mới.',
      luaChon: [
        { ten: 'Cấp lương & nông cụ ủng hộ (-15.000 lương, +5 Kinh tế, +4 Văn hiến)', lechSu: 0, hanhDong: (s, gh) => { s.taiNguyen.luong = Math.max(0, s.taiNguyen.luong - 15000); s.chiSo.kinhTe = gh(s.chiSo.kinhTe + 5, 0, 100); s.chiSo.vanHien = gh(s.chiSo.vanHien + 4, 0, 100); } },
        { ten: 'Giữ dân ở lại phòng thủ miền Bắc (+4 Quân lực)', lechSu: 2, hanhDong: (s, gh) => { s.chiSo.quanLuc = gh(s.chiSo.quanLuc + 4, 0, 100); } }
      ]
    }
  ];

  const SLIDE_MO_DAU = [
    { so: '1 / 5', tieuDe: 'Năm 700 Trước Công Nguyên', noiDung: 'Trên châu thổ sông Hồng và dải núi rừng phương Nam, 15 bộ Lạc Việt tụ hội dưới lá cờ Văn Lang, mở đầu hành trình dựng nước trong Koh Reign.' },
    { so: '2 / 5', tieuDe: 'Mỗi ngày là một lựa chọn', noiDung: 'Thời gian trôi từng ngày. Ruộng đồng sinh lúa, rừng núi cho gỗ, dân số tăng trưởng, và các nước láng giềng phương Bắc không ngừng lớn mạnh.' },
    { so: '3 / 5', tieuDe: 'Năm cột trụ vận nước', noiDung: 'Giữ vững Lòng dân, Quân lực, Kinh tế, Văn hiến và Độc lập. Chỉ cần một cột trụ sụp đổ, triều đại có thể lâm vào biến cố.' },
    { so: '4 / 5', tieuDe: 'Khai phá, nghiên cứu và ngoại giao', noiDung: 'Xây dựng 16 loại công trình, nghiên cứu 7 nhánh công nghệ, chiêu mộ hiền tài, mở thương lộ và kết giao hoặc trấn giữ biên cương.' },
    { so: '5 / 5', tieuDe: 'Bắt đầu biên niên sử Koh Reign', noiDung: 'Bạn có thể tự tay điều hành mọi việc hoặc bật chế độ Phụ chính để tự động hỗ trợ. Chúc hành trình trị quốc vững bền!' }
  ];

  return {
    DO_KHO, PHE_PHAI, VUNG_GOC, NGU_TRUONG, CONG_TRINH, CONG_NGHE,
    BAC_THE_CHE, QUOC_SACH, HANG_HOA, HIEN_TAI_GOC, SU_KIEN_LICH_SU, SLIDE_MO_DAU
  };
})();
