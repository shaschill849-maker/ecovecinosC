EV.geo = (function () {
  const LIMA = { lat: -12.04318, lng: -77.02824 };
  let ubicacion = { lat: LIMA.lat, lng: LIMA.lng, exact: false, demo: true };

  function request() {
    return new Promise(resolve => {
      if (!('geolocation' in navigator)) {
        resolve({ ok: false });
        return;
      }
      navigator.geolocation.getCurrentPosition(
        pos => {
          ubicacion = { lat: pos.coords.latitude, lng: pos.coords.longitude, exact: true, demo: false };
          resolve({ ok: true });
        },
        () => resolve({ ok: false }),
        { enableHighAccuracy: true, timeout: 6000, maximumAge: 30000 }
      );
    });
  }

  function get() {
    return { lat: ubicacion.lat, lng: ubicacion.lng, exact: ubicacion.exact, demo: ubicacion.demo };
  }

  function reverse(lat, lng) {
    const control = new AbortController();
    const corte = setTimeout(() => control.abort(), 6000);
    const url = 'https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=16&addressdetails=1&accept-language=es&lat=' + lat + '&lon=' + lng;
    return fetch(url, { signal: control.signal })
      .then(r => (r.ok ? r.json() : null))
      .then(d => {
        if (!d) return null;
        const a = d.address || {};
        const distrito = a.suburb || a.city_district || a.neighbourhood || a.town || a.village || a.county;
        const ciudad = a.city || a.state;
        const partes = [distrito, ciudad].filter((p, i, todo) => p && todo.indexOf(p) === i);
        if (partes.length) return partes.join(', ');
        return d.display_name ? d.display_name.split(',').slice(0, 2).join(',').trim() : null;
      })
      .catch(() => null)
      .finally(() => clearTimeout(corte));
  }

  function fueraDeZona() {
    if (ubicacion.demo) return false;
    let menor = Infinity;
    EV.store.ZONES.forEach(zona => {
      const d = EV.util.dist(ubicacion, zona);
      if (d < menor) menor = d;
    });
    return menor > 20000;
  }

  function usarDemo() {
    ubicacion = { lat: LIMA.lat, lng: LIMA.lng, exact: false, demo: true };
  }

  return { request, get, fueraDeZona, reverse, usarDemo };
})();
