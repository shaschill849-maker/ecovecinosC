EV.map = (function () {
  const COLORS = { pending: '#b7791f', active: '#2b6cb0', resolved: '#2f855a' };

  const GLIFOS = {
    pending: '<rect x="9.5" y="9.5" width="11" height="1.8" fill="#fff"/><rect x="13" y="8" width="4" height="1.5" fill="#fff"/><path d="M10.6 12.4h8.8l-.8 8.6h-7.2z" fill="#fff"/>',
    active: '<circle cx="15" cy="15" r="6" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M15 11.6V15l2.6 1.6" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>',
    resolved: '<path d="M11 15.4l3 3 5.2-6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
  };

  function iconoPin(estado) {
    const color = COLORS[estado] || '#555';
    const glifo = GLIFOS[estado] || GLIFOS.pending;
    return L.divIcon({
      className: 'ev-pin',
      html: '<svg width="30" height="40" viewBox="0 0 30 40" aria-hidden="true">' +
        '<path d="M15 1C7.3 1 1 7.3 1 15c0 10.5 14 24 14 24s14-13.5 14-24C29 7.3 22.7 1 15 1z" fill="' + color + '" stroke="#fff" stroke-width="2"/>' +
        glifo + '</svg>',
      iconSize: [30, 40],
      iconAnchor: [15, 40]
    });
  }

  function create(idContenedor, centro, zoom) {
    const el = document.getElementById(idContenedor);
    if (typeof L === 'undefined') {
      el.innerHTML = '<p class="text-muted map-fallback">No se pudo cargar el mapa (sin conexión). La lista de reportes sigue disponible.</p>';
      return null;
    }
    const map = L.map(el, { scrollWheelZoom: false }).setView([centro.lat, centro.lng], zoom || 15);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      referrerPolicy: 'strict-origin-when-cross-origin',
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);
    const capa = L.layerGroup().addTo(map);
    let vivo = true;
    setTimeout(() => { if (vivo) map.invalidateSize(); }, 80);
    setTimeout(() => { if (vivo) map.invalidateSize(); }, 400);

    return {
      map: map,
      setMarkers(items, alHacerClic) {
        capa.clearLayers();
        items.forEach(item => {
          const marcador = L.marker([item.lat, item.lng], {
            icon: iconoPin(item.status),
            alt: item.id + ' - ' + EV.ui.STATUS[item.status],
            riseOnHover: true
          });
          marcador.bindTooltip(item.id + ' - ' + EV.ui.STATUS[item.status], { direction: 'top', offset: [0, -34] });
          if (alHacerClic) marcador.on('click', () => alHacerClic(item.id));
          marcador.addTo(capa);
        });
      },
      fit(puntos) {
        if (puntos.length > 1) {
          map.fitBounds(puntos.map(p => [p.lat, p.lng]), { padding: [30, 30], maxZoom: 16 });
        } else if (puntos.length === 1) {
          map.setView([puntos[0].lat, puntos[0].lng], 16);
        }
      },
      destroy() {
        vivo = false;
        map.remove();
      }
    };
  }

  return { create };
})();
