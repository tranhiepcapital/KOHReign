/* ============================================================
 * KOH REIGN — BỘ DỰNG BẢN ĐỒ ĐỊA HÌNH & TRANH THỦY MẶC
 * ============================================================ */
window.KOH_REIGN_MAP = (() => {
  'use strict';

  const WORLD_W = 1200;
  const WORLD_H = 960;

  let mode = 'diahinh'; // 'diahinh' | 'thuymac'
  let view = { x: -240, y: -155, scale: 1.35 };
  let layers = { ten: true, duongBo: true, duongBien: true, nhaThanh: true, nguTruong: true };
  let terrainCache = { diahinh: null, thuymac: null };

  function parsePoints(ptsStr) {
    return ptsStr.trim().split(/\s+/).map(p => {
      const [x, y] = p.split(',').map(Number);
      return [x, y];
    });
  }

  function tracePoly(ctx, pts) {
    if (!pts.length) return;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
  }

  /* Vẽ nền địa hình / thủy mặc 1 lần vào offscreen canvas để pan/zoom 60fps */
  function buildTerrainCanvas(targetMode, data) {
    const c = document.createElement('canvas');
    c.width = WORLD_W;
    c.height = WORLD_H;
    const ctx = c.getContext('2d');
    const isInk = targetMode === 'thuymac';

    // 1. Nền đại dương (Bathymetry / Biển Đông)
    const seaGrad = ctx.createRadialGradient(690, 560, 80, 620, 520, 760);
    if (isInk) {
      seaGrad.addColorStop(0, '#2e3a42');
      seaGrad.addColorStop(0.55, '#1e272e');
      seaGrad.addColorStop(1, '#12181d');
    } else {
      seaGrad.addColorStop(0, '#24667a');
      seaGrad.addColorStop(0.45, '#17485c');
      seaGrad.addColorStop(0.85, '#0f3040');
      seaGrad.addColorStop(1, '#091f2b');
    }
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    // Gợn sóng cổ điển nhẹ trên mặt biển
    ctx.save();
    ctx.strokeStyle = isInk ? 'rgba(220,210,190,0.06)' : 'rgba(130,215,235,0.07)';
    ctx.lineWidth = 1;
    for (let y = 60; y < WORLD_H; y += 34) {
      ctx.beginPath();
      for (let x = 20; x < WORLD_W; x += 28) {
        const dy = Math.sin((x + y) * 0.04) * 3.5;
        if (x === 20) ctx.moveTo(x, y + dy);
        else ctx.lineTo(x, y + dy);
      }
      ctx.stroke();
    }
    ctx.restore();

    // 2. Hào quang thềm lục địa ven biển (Coastal shallow shelf)
    ctx.save();
    data.VUNG_GOC.forEach(v => {
      const pts = parsePoints(v.pts);
      tracePoly(ctx, pts);
      ctx.lineJoin = 'round';
      ctx.strokeStyle = isInk ? 'rgba(175, 165, 145, 0.16)' : 'rgba(72, 185, 200, 0.24)';
      ctx.lineWidth = v.laDao ? 26 : 36;
      ctx.stroke();
      ctx.strokeStyle = isInk ? 'rgba(210, 198, 172, 0.22)' : 'rgba(116, 212, 218, 0.32)';
      ctx.lineWidth = v.laDao ? 12 : 16;
      ctx.stroke();
    });
    ctx.restore();

    // 3. Khối lục địa & nền địa hình theo từng loại (Sông nước, Đồng bằng, Rừng núi, Cao nguyên, Biển đảo)
    data.VUNG_GOC.forEach(v => {
      const pts = parsePoints(v.pts);
      ctx.save();
      tracePoly(ctx, pts);
      let fill = '#5f6c3d';
      if (isInk) {
        if (v.diaHinh === 'Rừng núi' || v.diaHinh === 'Cao nguyên') fill = '#9c927d';
        else if (v.diaHinh === 'Sông nước' || v.diaHinh === 'Đồng bằng') fill = '#c9be9f';
        else fill = '#b8ad90';
      } else {
        if (v.diaHinh === 'Sông nước') fill = '#6e7c3e';
        else if (v.diaHinh === 'Đồng bằng') fill = '#7b8244';
        else if (v.diaHinh === 'Duyên hải') fill = '#6d7743';
        else if (v.diaHinh === 'Rừng núi') fill = '#395232';
        else if (v.diaHinh === 'Cao nguyên') fill = '#525b36';
        else fill = '#6d7849';
      }
      ctx.fillStyle = fill;
      ctx.fill();

      // Clip bên trong vùng để vẽ mảng vân địa hình (rừng / phù sa / hạt giấy)
      ctx.clip();
      const grad = ctx.createLinearGradient(v.cx - 70, v.cy - 60, v.cx + 70, v.cy + 60);
      if (isInk) {
        grad.addColorStop(0, 'rgba(255,248,230,0.22)');
        grad.addColorStop(1, 'rgba(30,24,18,0.26)');
      } else {
        grad.addColorStop(0, 'rgba(220,205,130,0.16)');
        grad.addColorStop(1, 'rgba(16,28,14,0.34)');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(v.cx - 160, v.cy - 160, 320, 320);

      // Chấm rừng cây / vân đồi hữu cơ
      const seed = v.id.split('').reduce((a, ch) => a + ch.charCodeAt(0), 0);
      const count = v.diaHinh === 'Rừng núi' || v.diaHinh === 'Cao nguyên' ? 28 : 14;
      for (let i = 0; i < count; i++) {
        const ang = ((seed * 37 + i * 97) % 360) * Math.PI / 180;
        const dist = 10 + ((seed * 19 + i * 53) % 58);
        const rx = v.cx + Math.cos(ang) * dist;
        const ry = v.cy + Math.sin(ang) * dist * 0.85;
        const rr = 6 + ((seed + i * 11) % 12);
        ctx.beginPath();
        ctx.arc(rx, ry, rr, 0, Math.PI * 2);
        ctx.fillStyle = isInk
          ? (i % 2 === 0 ? 'rgba(42,38,32,0.12)' : 'rgba(245,235,215,0.10)')
          : (v.diaHinh === 'Rừng núi' ? 'rgba(26,48,24,0.36)' : 'rgba(84,102,48,0.24)');
        ctx.fill();
      }
      ctx.restore();
    });

    // 4. Các dãy núi lớn (Hillshading / Nét sơn thủy)
    data.DAY_NUI.forEach(m => {
      ctx.save();
      const rg = ctx.createRadialGradient(m.x - m.r * 0.22, m.y - m.r * 0.22, 4, m.x, m.y, m.r);
      if (isInk) {
        rg.addColorStop(0, `rgba(38, 34, 28, ${0.42 * m.cao})`);
        rg.addColorStop(0.55, `rgba(62, 54, 44, ${0.22 * m.cao})`);
        rg.addColorStop(1, 'rgba(62, 54, 44, 0)');
      } else {
        rg.addColorStop(0, `rgba(176, 152, 102, ${0.42 * m.cao})`);
        rg.addColorStop(0.45, `rgba(54, 72, 38, ${0.48 * m.cao})`);
        rg.addColorStop(1, 'rgba(28, 42, 22, 0)');
      }
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();

      // Vẽ sống núi (mountain peaks)
      ctx.strokeStyle = isInk ? 'rgba(32, 26, 20, 0.45)' : 'rgba(225, 206, 156, 0.34)';
      ctx.lineWidth = 1.4;
      for (let k = -1; k <= 1; k++) {
        const px = m.x + k * (m.r * 0.32);
        const py = m.y + Math.abs(k) * 8;
        ctx.beginPath();
        ctx.moveTo(px - 14, py + 9);
        ctx.lineTo(px, py - 9 * m.cao);
        ctx.lineTo(px + 14, py + 9);
        ctx.stroke();
      }
      ctx.restore();
    });

    // 5. Hệ thống sông lớn (Sông Hồng, Mê Kông, Trường Giang, Hoàng Hà...)
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    data.SONG_NGOI.forEach(s => {
      const p = new Path2D(s.d);
      ctx.strokeStyle = isInk ? 'rgba(42, 62, 74, 0.62)' : 'rgba(38, 128, 162, 0.78)';
      ctx.lineWidth = 4.2;
      ctx.stroke(p);
      ctx.strokeStyle = isInk ? 'rgba(130, 154, 168, 0.45)' : 'rgba(116, 204, 228, 0.65)';
      ctx.lineWidth = 1.7;
      ctx.stroke(p);
    });
    ctx.restore();

    // 6. Đường bờ biển sắc nét
    ctx.save();
    data.VUNG_GOC.forEach(v => {
      const pts = parsePoints(v.pts);
      tracePoly(ctx, pts);
      ctx.strokeStyle = isInk ? 'rgba(44, 36, 26, 0.65)' : 'rgba(20, 32, 24, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    });
    ctx.restore();

    // 7. Vòng chấm bảo vệ Hoàng Sa & Trường Sa
    ['hoangsa', 'truongsa'].forEach(id => {
      const v = data.VUNG_GOC.find(x => x.id === id);
      if (!v) return;
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = isInk ? 'rgba(230, 198, 130, 0.52)' : 'rgba(240, 212, 138, 0.6)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(v.cx, v.cy, 38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    // 8. Hoa gió La Bàn cổ điển trên Biển Đông
    drawCompassRose(ctx, 845, 455, 34, isInk);

    return c;
  }

  function drawCompassRose(ctx, cx, cy, r, isInk) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = isInk ? 'rgba(225, 200, 140, 0.52)' : 'rgba(235, 204, 132, 0.55)';
    ctx.fillStyle = isInk ? 'rgba(225, 200, 140, 0.65)' : 'rgba(242, 212, 138, 0.72)';
    ctx.lineWidth = 1;

    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();

    // Mũi tên Bắc - Nam - Đông - Tây
    const dirs = [[0, -r], [r * 0.65, 0], [0, r * 0.8], [-r * 0.65, 0]];
    dirs.forEach(([dx, dy], idx) => {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(dx, dy);
      ctx.lineTo(idx % 2 === 0 ? 5 : 0, idx % 2 === 0 ? 0 : 5);
      ctx.closePath();
      ctx.fill();
    });

    ctx.font = '700 11px "Noto Serif", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('B', 0, -r - 6);
    ctx.restore();
  }

  function syncTransform() {
    const stage = document.getElementById('map-world-wrap');
    if (stage) {
      stage.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.scale})`;
    }
    const readout = document.getElementById('ui-zoom-readout');
    if (readout) readout.textContent = `×${view.scale.toFixed(1)}`;
  }

  function renderTerrain(data) {
    const canvas = document.getElementById('map-terrain-canvas');
    if (!canvas) return;
    if (!terrainCache[mode]) {
      terrainCache[mode] = buildTerrainCanvas(mode, data);
    }
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, WORLD_W, WORLD_H);
    ctx.drawImage(terrainCache[mode], 0, 0);
  }

  function renderAll(state, data, vungDangChon, onSelectRegion, onSelectFishery) {
    renderTerrain(data);
    const { PHE_PHAI, NGU_TRUONG } = data;

    // 1. Vẽ lớp vùng & lãnh thổ (bán trong suốt để lộ địa hình bên dưới)
    const gRegions = document.getElementById('layer-regions');
    gRegions.innerHTML = '';
    state.vung.forEach(v => {
      const phe = PHE_PHAI[v.chu] || PHE_PHAI.trong;
      const laSuongMu = !!v.biAn && !state.daThamBao.includes(v.id) && v.chu !== 'ta';
      const dangQuyThuan = v.chu === 'ta' && (v.quyThuan ?? 100) < 100;

      const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
      poly.setAttribute('points', v.pts);
      poly.setAttribute('class', `region-poly ${vungDangChon === v.id ? 'selected' : ''} ${laSuongMu ? 'fogged' : ''}`);
      poly.setAttribute('fill', laSuongMu ? 'rgba(20, 22, 24, 0.72)' : phe.mau);
      poly.setAttribute('fill-opacity', laSuongMu ? '0.78' : (v.chu === 'ta' ? (mode === 'thuymac' ? '0.52' : '0.42') : (v.chu === 'trong' ? '0.22' : '0.38')));
      poly.setAttribute('stroke', vungDangChon === v.id ? '#ffe599' : (v.chu === 'ta' ? '#f0ca6e' : 'rgba(22,17,12,0.75)'));
      poly.setAttribute('stroke-width', vungDangChon === v.id ? '2.8' : (v.chu === 'ta' ? '1.7' : '1.1'));
      poly.onclick = () => onSelectRegion(v.id);
      gRegions.appendChild(poly);

      // Sọc chéo vùng đang Quy thuận
      if (dangQuyThuan) {
        const stripe = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
        stripe.setAttribute('points', v.pts);
        stripe.setAttribute('fill', 'url(#occupied-stripes)');
        stripe.setAttribute('pointer-events', 'none');
        gRegions.appendChild(stripe);
      }
    });

    // 2. Đường bộ giữa các vùng giáp ranh
    const gRoads = document.getElementById('layer-roads');
    gRoads.innerHTML = '';
    if (layers.duongBo) {
      const seen = new Set();
      state.vung.forEach(v => {
        v.giap.forEach(gid => {
          const key = [v.id, gid].sort().join('-');
          if (seen.has(key)) return;
          seen.add(key);
          const v2 = state.vung.find(x => x.id === gid);
          if (!v2 || v.laDao || v2.laDao) return;
          const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
          line.setAttribute('x1', v.cx); line.setAttribute('y1', v.cy);
          line.setAttribute('x2', v2.cx); line.setAttribute('y2', v2.cy);
          line.setAttribute('stroke', v.chu === 'ta' && v2.chu === 'ta' ? 'rgba(246,214,132,0.52)' : 'rgba(220,196,152,0.22)');
          line.setAttribute('stroke-width', v.chu === 'ta' && v2.chu === 'ta' ? '1.8' : '1.1');
          line.setAttribute('stroke-dasharray', '4 4');
          gRoads.appendChild(line);
        });
      });
    }

    // 3. Đường biển & 16 Ngư trường
    const gSea = document.getElementById('layer-sea');
    gSea.innerHTML = '';
    if (layers.duongBien) {
      const seaLinks = [
        ['haidong', 'hainam'], ['haidong', 'luongquang'], ['quangnam', 'hoangsa'],
        ['namtrungbo', 'truongsa'], ['hoangsa', 'truongsa'], ['hoangsa', 'lutong'],
        ['truongsa', 'namduong'], ['dongnambo', 'namduong'], ['hainam', 'hoangsa']
      ];
      seaLinks.forEach(([a, b]) => {
        const va = state.vung.find(x => x.id === a);
        const vb = state.vung.find(x => x.id === b);
        if (!va || !vb) return;
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', va.cx); line.setAttribute('y1', va.cy);
        line.setAttribute('x2', vb.cx); line.setAttribute('y2', vb.cy);
        line.setAttribute('stroke', 'rgba(132, 206, 232, 0.36)');
        line.setAttribute('stroke-width', '1.4');
        line.setAttribute('stroke-dasharray', '6 5');
        gSea.appendChild(line);
      });

      NGU_TRUONG.forEach(nt => {
        const thuyen = (state.nguTruong && state.nguTruong[nt.id]) || 0;
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('class', 'fishery-node');
        g.setAttribute('transform', `translate(${nt.x}, ${nt.y})`);
        g.onclick = e => { e.stopPropagation(); onSelectFishery(nt.id); };

        const circ = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circ.setAttribute('r', thuyen > 0 ? '11' : '8');
        circ.setAttribute('fill', thuyen > 0 ? 'rgba(218, 165, 64, 0.88)' : 'rgba(22, 54, 72, 0.78)');
        circ.setAttribute('stroke', thuyen > 0 ? '#fff0be' : '#7ec2db');
        circ.setAttribute('stroke-width', '1.3');
        g.appendChild(circ);

        const ico = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        ico.setAttribute('y', '3.5');
        ico.setAttribute('text-anchor', 'middle');
        ico.setAttribute('font-size', thuyen > 0 ? '10' : '8.5');
        ico.textContent = thuyen > 0 ? `⛵${thuyen}` : '🐟';
        g.appendChild(ico);

        const lbl = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        lbl.setAttribute('y', '21');
        lbl.setAttribute('class', 'sea-label');
        lbl.textContent = nt.ten;
        g.appendChild(lbl);

        gSea.appendChild(g);
      });
    }

    // 4. Thành trì, nhà trong thành & nhãn tên vùng (LOD)
    const gLabels = document.getElementById('layer-labels');
    gLabels.innerHTML = '';
    state.vung.forEach(v => {
      const laSuongMu = !!v.biAn && !state.daThamBao.includes(v.id) && v.chu !== 'ta';

      // Biểu tượng thành trì / xóm làng
      if (layers.nhaThanh && !laSuongMu && v.chu !== 'trong') {
        const iconG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        iconG.setAttribute('transform', `translate(${v.cx}, ${v.cy - 12})`);
        iconG.setAttribute('pointer-events', 'none');

        const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        t.setAttribute('text-anchor', 'middle');
        t.setAttribute('font-size', v.thuDo ? '18' : (v.capThanh >= 2 ? '14' : '12'));
        t.textContent = v.thuDo ? '🏯' : (v.chu === 'ta' ? '🏘️' : '🏰');
        iconG.appendChild(t);
        gLabels.appendChild(iconG);
      }

      if (layers.ten) {
        const nameTxt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        nameTxt.setAttribute('x', v.cx);
        nameTxt.setAttribute('y', v.cy + 4);
        nameTxt.setAttribute('class', `region-label ${v.thuDo ? 'capital' : ''}`);
        nameTxt.textContent = laSuongMu ? `${v.ten} (?)` : v.ten;
        gLabels.appendChild(nameTxt);

        if (!laSuongMu) {
          const subTxt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
          subTxt.setAttribute('x', v.cx);
          subTxt.setAttribute('y', v.cy + 16);
          subTxt.setAttribute('class', 'region-sublabel');
          if (v.chu === 'ta' && (v.quyThuan ?? 100) < 100) {
            subTxt.textContent = `Quy thuận ${Math.round(v.quyThuan)}%`;
            subTxt.setAttribute('fill', '#ffd070');
          } else if (v.chu === 'trong') {
            subTxt.textContent = `Hoang · ${Math.round(v.dan / 1000)}k`;
          } else {
            subTxt.textContent = `⚔ ${Math.round(v.don).toLocaleString('vi-VN')}`;
          }
          gLabels.appendChild(subTxt);
        }
      }
    });

    // 5. Chú giải thế lực nổi trên góc phải bản đồ
    const legendEl = document.getElementById('ui-legend');
    if (legendEl) {
      const activeFactions = [...new Set(state.vung.map(v => v.chu))].filter(m => m !== 'trong');
      legendEl.innerHTML = activeFactions.slice(0, 8).map(ma => {
        const p = PHE_PHAI[ma];
        return p ? `<div class="legend-item"><span class="legend-dot" style="background:${p.mau};"></span><span>${p.ten}</span></div>` : '';
      }).join('');
    }
  }

  function setupInteractions(viewportEl, onReset) {
    let dragging = false, sx = 0, sy = 0;

    viewportEl.addEventListener('pointerdown', e => {
      if (e.target.closest('button') || e.target.closest('.map-floating-card') || e.target.classList.contains('region-poly') || e.target.closest('.fishery-node')) return;
      dragging = true; sx = e.clientX - view.x; sy = e.clientY - view.y;
    });
    window.addEventListener('pointermove', e => {
      if (!dragging) return;
      view.x = e.clientX - sx; view.y = e.clientY - sy;
      syncTransform();
    });
    window.addEventListener('pointerup', () => { dragging = false; });

    viewportEl.addEventListener('wheel', e => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.12 : 0.89;
      view.scale = Math.max(0.55, Math.min(3.2, view.scale * factor));
      syncTransform();
    }, { passive: false });

    document.getElementById('btn-zoom-in').onclick = () => { view.scale = Math.min(3.2, view.scale * 1.18); syncTransform(); };
    document.getElementById('btn-zoom-out').onclick = () => { view.scale = Math.max(0.55, view.scale / 1.18); syncTransform(); };
    document.getElementById('btn-zoom-reset').onclick = () => { fitVietnam(viewportEl); if (onReset) onReset(); };
    document.getElementById('btn-map-overview').onclick = () => { fitOverview(viewportEl); };
  }

  function fitVietnam(viewportEl) {
    const w = viewportEl ? viewportEl.clientWidth : 800;
    const h = viewportEl ? viewportEl.clientHeight : 600;
    view.scale = Math.max(0.95, Math.min(1.65, Math.min(w / 560, h / 560)));
    view.x = w / 2 - 495 * view.scale;
    view.y = h / 2 - 455 * view.scale;
    syncTransform();
  }

  function fitOverview(viewportEl) {
    const w = viewportEl ? viewportEl.clientWidth : 800;
    const h = viewportEl ? viewportEl.clientHeight : 600;
    view.scale = Math.max(0.6, Math.min(1.1, Math.min(w / WORLD_W, h / WORLD_H) * 0.98));
    view.x = (w - WORLD_W * view.scale) / 2;
    view.y = (h - WORLD_H * view.scale) / 2;
    syncTransform();
  }

  function focusRegion(v, viewportEl) {
    if (!v) return;
    const w = viewportEl ? viewportEl.clientWidth : 800;
    const h = viewportEl ? viewportEl.clientHeight : 600;
    view.scale = Math.max(view.scale, 1.55);
    view.x = w / 2 - v.cx * view.scale;
    view.y = h / 2 - v.cy * view.scale;
    syncTransform();
  }

  function setMode(m) {
    mode = m === 'thuymac' ? 'thuymac' : 'diahinh';
    return mode;
  }

  function getMode() { return mode; }
  function getLayers() { return layers; }
  function toggleLayer(k) { layers[k] = !layers[k]; return layers[k]; }

  return {
    WORLD_W, WORLD_H, renderAll, setupInteractions, fitVietnam, fitOverview,
    focusRegion, setMode, getMode, getLayers, toggleLayer, syncTransform
  };
})();
