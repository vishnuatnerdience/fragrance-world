/**
 * FRAGRANCE WORLD | Mapcn-Style Interactive Dubai Boutiques Map
 * Powered by MapLibre GL JS with a clean light Positron vector basemap.
 */
document.addEventListener('DOMContentLoaded', () => {
  const mapEl = document.getElementById('boutique-map');
  if (!mapEl || typeof maplibregl === 'undefined') return;

  const boutiques = [
    {
      id: 'dubai-mall',
      name: 'French Avenue · Dubai Mall Flagship',
      tag: 'Flagship Boutique',
      address: 'Fashion Avenue, Level 1, Downtown Dubai, UAE',
      hours: 'Daily · 10:00 AM – 12:00 AM',
      coords: [55.2796, 25.1972],
    },
    {
      id: 'difc',
      name: 'Fragrance World · DIFC Private Atelier',
      tag: 'Bespoke Salon',
      address: 'Gate Village 04, DIFC, Dubai, UAE',
      hours: 'Mon–Sat · 10:00 AM – 9:00 PM',
      coords: [55.2809, 25.2116],
    },
    {
      id: 'al-quoz',
      name: 'Street Origins · Alserkal Concept Lab',
      tag: 'Concept Space',
      address: 'Alserkal Avenue, Al Quoz 1, Dubai, UAE',
      hours: 'Daily · 11:00 AM – 10:00 PM',
      coords: [55.2263, 25.1422],
    },
  ];

  const map = new maplibregl.Map({
    container: 'boutique-map',
    style: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
    center: boutiques[0].coords,
    zoom: 13.2,
    pitch: 32,
    attributionControl: false,
  });

  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

  const markers = {};

  boutiques.forEach((b) => {
    const pin = document.createElement('div');
    pin.className = 'map-pin';
    pin.setAttribute('aria-label', b.name);

    const popupHTML = `
      <div style="font-family: 'Plus Jakarta Sans', sans-serif; padding: 4px 2px; color: #141210;">
        <div style="font-family: 'JetBrains Mono', monospace; font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: #b58e5a;">${b.tag}</div>
        <div style="font-family: 'Cormorant Garamond', serif; font-size: 18px; font-weight: 600; margin-top: 2px;">${b.name}</div>
        <div style="font-size: 12px; color: #6e665e; margin-top: 4px;">${b.address}</div>
        <div style="font-size: 11px; color: #141210; margin-top: 6px; font-weight: 500;">${b.hours}</div>
      </div>
    `;

    const popup = new maplibregl.Popup({ offset: 22, closeButton: false }).setHTML(popupHTML);

    const marker = new maplibregl.Marker({ element: pin })
      .setLngLat(b.coords)
      .setPopup(popup)
      .addTo(map);

    markers[b.id] = { marker, data: b };
  });

  // Location Switcher Buttons
  const switcherBtns = document.querySelectorAll('.location-btn');
  switcherBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-location');
      const target = markers[targetId];
      if (!target) return;

      switcherBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');

      map.flyTo({
        center: target.data.coords,
        zoom: 14.4,
        pitch: 40,
        speed: 1.1,
        curve: 1.4,
      });

      Object.values(markers).forEach((m) => m.marker.getPopup().remove());
      target.marker.togglePopup();
    });
  });
});
