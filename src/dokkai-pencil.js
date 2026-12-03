// Imported by scripts/import-dokkai.py from the published Dokkai pencil tool.
export function mountPencil(root) {
  const tools = {
    red: {color:'#cf292e', width:2, opacity:1},
    blue: {color:'#2456bf', width:2, opacity:1},
    yellow: {color:'#ffdc18', width:14, opacity:.48}
  };
  const controls = [...root.querySelectorAll('[data-pencil-tool]')];
  let activeTool = 'red';

  for (const button of controls) {
    button.addEventListener('click', () => {
      activeTool = button.dataset.pencilTool;
      for (const control of controls) {
        control.setAttribute('aria-pressed', String(control.dataset.pencilTool === activeTool));
      }
    });
  }

  function erasePoint(bounds, event) {
    return [event.clientX - bounds.left, event.clientY - bounds.top];
  }

  function distanceSquared(point, from, to) {
    const dx = to[0] - from[0];
    const dy = to[1] - from[1];
    const x = point[0] - from[0];
    const y = point[1] - from[1];
    const lengthSquared = dx * dx + dy * dy;
    const t = lengthSquared ? Math.max(0, Math.min(1, (x * dx + y * dy) / lengthSquared)) : 0;
    return (x - t * dx) ** 2 + (y - t * dy) ** 2;
  }

  function touchesSegment(from, to, start, end, radius) {
    if (Math.max(from[0], to[0]) + radius < Math.min(start[0], end[0]) ||
        Math.min(from[0], to[0]) - radius > Math.max(start[0], end[0]) ||
        Math.max(from[1], to[1]) + radius < Math.min(start[1], end[1]) ||
        Math.min(from[1], to[1]) - radius > Math.max(start[1], end[1])) return false;

    const side = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    if (side(from, to, start) * side(from, to, end) < 0 &&
        side(start, end, from) * side(start, end, to) < 0) return true;

    return Math.min(distanceSquared(from, start, end), distanceSquared(to, start, end),
      distanceSquared(start, from, to), distanceSquared(end, from, to)) <= radius * radius;
  }

  function displayedPoints(stroke, bounds) {
    const points = stroke.points.map(([x, y]) => [x * bounds.width / 1000, y * bounds.height / 1000]);
    if (stroke.smooth !== true || points.length < 3) return points;

    // Follow the same quadratic segments used by the visible SVG stroke.
    let from = points[0];
    const displayed = [from];
    for (let i = 1; i < points.length; i++) {
      const control = points[i - 1];
      const to = control.map((value, axis) => (value + points[i][axis]) / 2);
      for (const t of [.25, .5, .75]) {
        displayed.push(from.map((value, axis) =>
          (1 - t) ** 2 * value + 2 * (1 - t) * t * control[axis] + t ** 2 * to[axis]));
      }
      displayed.push(to);
      from = to;
    }
    displayed.push(points[points.length - 1]);
    return displayed;
  }

  for (const area of root.querySelectorAll('[data-pencil-key]')) {
    const key = 'dokkai:pencil:1:' + area.dataset.pencilKey;
    const surfaces = [...area.querySelectorAll('.pencil-surface')];
    const status = area.querySelector('.pencil-status');
    const history = [];
    let active;

    function curveSegment(from, to) {
      const midpoint = from.map((value, index) => Math.round((value + to[index]) * 50) / 100);
      return ' Q' + from.join(',') + ' ' + midpoint.join(',');
    }

    function curveTail(points) {
      return points.length === 1 ? ' l.01,0' : ' L' + points[points.length - 1].join(',');
    }

    function mark(surface, stroke) {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      const style = tools[stroke.tool];
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', style.color);
      path.setAttribute('stroke-width', style.width);
      path.setAttribute('stroke-opacity', style.opacity);
      path.setAttribute('stroke-linecap', 'round');
      path.setAttribute('stroke-linejoin', 'round');
      path.setAttribute('vector-effect', 'non-scaling-stroke');

      const points = stroke.points;
      let line = 'M' + points[0].join(',');
      if (stroke.smooth === true) {
        for (let index = 1; index < points.length; index++) {
          line += curveSegment(points[index - 1], points[index]);
        }
        path.setAttribute('d', line + curveTail(points));
      } else {
        line += ' l.01,0' + points.slice(1).map(point => ' L' + point.join(',')).join('');
        path.setAttribute('d', line);
      }
      surface.querySelector('svg').append(path);
      return {path, line};
    }

    function capture(surfaceIndex, event) {
      if (active) return false;
      const surface = surfaces[surfaceIndex];
      const bounds = surface.getBoundingClientRect();
      if (activeTool === 'eraser') {
        const candidates = history.filter(item => item.stroke.surfaceIndex === surfaceIndex).map(item => ({
          item, points:displayedPoints(item.stroke, bounds), radius:5 + tools[item.stroke.tool].width / 2
        }));
        active = {id:event.pointerId, bounds, candidates, last:erasePoint(bounds, event), changed:false};
        eraseTo(active, event);
        return true;
      }
      const point = coordinates(bounds, event);
      const imageHeight = Number(surface.querySelector('img').getAttribute('height'));
      const stroke = {surfaceIndex, tool:activeTool, smooth:true, points:[point], imageHeight};
      active = {id:event.pointerId, bounds, stroke, ...mark(surface, stroke), frame:null};
      return true;
    }

    function coordinates(bounds, event) {
      const unit = value => Math.round(Math.min(1000, Math.max(0, value * 1000)) * 10) / 10;
      return [unit((event.clientX - bounds.left) / bounds.width), unit((event.clientY - bounds.top) / bounds.height)];
    }

    function addPoint(ink, sample) {
      const points = ink.stroke.points;
      const point = coordinates(ink.bounds, sample);
      const last = points[points.length - 1];
      if (last[0] === point[0] && last[1] === point[1]) return;
      points.push(point);
      ink.line += curveSegment(last, point);
    }

    function paint(ink) {
      ink.path.setAttribute('d', ink.line + curveTail(ink.stroke.points));
    }

    function eraseTo(eraser, event) {
      const to = erasePoint(eraser.bounds, event);
      const from = eraser.last;
      eraser.last = to;

      for (let i = eraser.candidates.length - 1; i >= 0; i--) {
        const {item, points, radius} = eraser.candidates[i];
        if (!points.some((point, index) => touchesSegment(from, to, points[Math.max(0, index - 1)], point, radius))) continue;
        item.path.remove();
        history.splice(history.indexOf(item), 1);
        eraser.candidates.splice(i, 1);
        eraser.changed = true;
      }
    }

    function draw(event) {
      const ink = active;
      if (ink?.id !== event.pointerId) return;
      if (ink.candidates) {
        for (const sample of event.getCoalescedEvents?.() || []) eraseTo(ink, sample);
        eraseTo(ink, event);
        return;
      }
      for (const sample of event.getCoalescedEvents?.() || []) addPoint(ink, sample);
      addPoint(ink, event);
      if (ink.frame === null) {
        ink.frame = requestAnimationFrame(() => {
          ink.frame = null;
          paint(ink);
        });
      }
    }

    function save() {
      try {
        localStorage.setItem(key, JSON.stringify(history.map(item => item.stroke)));
        status.textContent = '';
      } catch {
        status.textContent = 'Safari không lưu được nét viết trên thiết bị này.';
      }
    }

    function finish(id, cancelled) {
      if (active?.id !== id) return;
      if (active.candidates) {
        if (active.changed) save();
        active = undefined;
        return;
      }
      if (active.frame !== null) cancelAnimationFrame(active.frame);
      if (cancelled) {
        active.path.remove();
      } else {
        paint(active);
        history.push({stroke:active.stroke, path:active.path});
        save();
      }
      active = undefined;
    }

    try {
      const stored = JSON.parse(localStorage.getItem(key) || '[]');
      for (const stroke of stored) {
        const surface = surfaces[stroke.surfaceIndex];
        if (!surface || !Object.hasOwn(tools, stroke.tool) ||
            !Array.isArray(stroke.points) || !stroke.points.length ||
            !stroke.points.every(point => Array.isArray(point) && point.length === 2 && point.every(Number.isFinite))) continue;
        const imageHeight = Number(surface.querySelector('img').getAttribute('height'));
        const storedHeight = Number(stroke.imageHeight || surface.dataset.pencilOriginalHeight);
        if (storedHeight > 0 && imageHeight > 0 && storedHeight !== imageHeight) {
          const removedTop = Number(surface.dataset.pencilCropTop || 0);
          stroke.points = stroke.points.map(([x, y]) => [x, (y * storedHeight - removedTop * 1000) / imageHeight]);
          stroke.imageHeight = imageHeight;
        }
        history.push({stroke, path:mark(surface, stroke).path});
      }
    } catch {
      // Storage may be unavailable for a local HTML file or in a private browser session.
    }
    surfaces.forEach((surface, index) => {
      surface.addEventListener('contextmenu', event => event.preventDefault());
      surface.addEventListener('selectstart', event => event.preventDefault());
      surface.addEventListener('pointerdown', event => {
        if (event.pointerType !== 'pen' || !capture(index, event)) return;
        event.preventDefault();
        surface.setPointerCapture(event.pointerId);
      });
      surface.addEventListener('pointermove', draw);
      surface.addEventListener('pointerup', event => {
        draw(event);
        finish(event.pointerId, false);
      });
      function cancel(event) {
        finish(event.pointerId, true);
      }
      surface.addEventListener('pointercancel', cancel);
      surface.addEventListener('lostpointercapture', cancel);
    });
  }
}
