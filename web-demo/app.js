'use strict';

const app = document.getElementById('app');
const { filterPlaces, indexMarkers, markerPlace, toScreenPosition } = window.CampusPlaces;
let data;
let category = '';
let pageVersion = 0;

async function request(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Request failed');
  return response.json();
}

function escapeText(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

function heading(title, intro, kicker = data.campus.name) {
  return `<p class="kicker">${escapeText(kicker)}</p><h1>${escapeText(title)}</h1><p class="intro">${escapeText(intro)}</p>`;
}

function placeLink(place, text = place.name) {
  return `<a class="place-link" href="#place/${place.id}">${escapeText(text)} →</a>`;
}

function cards(records) {
  return `<div class="grid">${records.map((record) => {
    const place = data.places.find((item) => item.id === record.placeId);
    return `<article class="card"><p class="kicker">${escapeText(record.category)}</p>
      <h3>${escapeText(record.title)}</h3><p class="meta">${escapeText(record.time)} · ${escapeText(record.host)}</p>
      <p>${escapeText(record.description)}</p>${placeLink(place)}</article>`;
  }).join('')}</div>`;
}

function mapPanel(places, selected) {
  const markers = indexMarkers(places);
  return `<div class="panel"><div class="map"><canvas width="1600" height="920" aria-hidden="true"></canvas>
    ${Object.keys(markers).map((id) => {
      const place = markerPlace(markers, id);
      const position = toScreenPosition(data.campus, place);
      return `<button class="marker" data-place="${place.id}" aria-label="${escapeText(place.name)}" ${selected === place.id ? 'aria-current="location"' : ''} style="left:${position.left}%;top:${position.top}%">${place.markerId - 100}</button>`;
    }).join('')}
    </div><div class="map-note"><span>Fictional campus grid · north up</span><span class="scale" style="width:calc((100% + 32px) / 8)">100 m</span></div></div>`;
}

function drawCampus(canvas) {
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);
  const rectangle = (x, y, width, height, colour, radius = 0) => {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fillStyle = colour;
    ctx.fill();
  };
  const text = (label, x, y, font = '600 13px Segoe UI', colour = '#385346') => {
    ctx.font = font;
    ctx.fillStyle = colour;
    ctx.fillText(label, x, y);
  };

  rectangle(0, 0, 800, 460, '#e8eddf');
  ctx.strokeStyle = '#ced8ca';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 800; x += 50) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 460); ctx.stroke();
  }
  for (let y = 10; y <= 460; y += 50) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(800, y); ctx.stroke();
  }
  rectangle(67, 39, 239, 129, '#c5dbbb', 20);
  rectangle(42, 278, 235, 135, '#cadfbd', 21);
  rectangle(651, 100, 86, 305, '#cbdcc0', 28);
  rectangle(66, 207, 694, 24, '#faf7ed', 11);
  rectangle(391, 53, 29, 372, '#faf7ed', 12);
  rectangle(115, 80, 617, 16, '#faf7ed', 8);
  rectangle(579, 109, 19, 276, '#faf7ed', 8);
  rectangle(343, 123, 164, 66, '#c1cec0', 10);
  rectangle(495, 234, 157, 63, '#d4cbb8', 9);
  rectangle(344, 344, 168, 50, '#c1cec0', 9);
  rectangle(111, 144, 122, 44, '#d4cbb8', 8);
  rectangle(110, 292, 105, 75, '#b9d4c7', 24);
  const trees = [[86,61],[103,118],[142,110],[264,111],[287,70],[84,352],[234,309],[254,387],[695,153],[709,183],[694,307],[699,347]];
  for (const [x,y] of trees) {
    ctx.beginPath(); ctx.arc(x,y,8,0,Math.PI*2); ctx.fillStyle='#97b697'; ctx.fill();
  }
  text('NORTH GARDEN', 154, 65);
  text('LIBRARY', 405, 158);
  text('CENTRAL WALK', 126, 224);
  text('EAST QUARTER', 501, 321);
  text('UNION', 444, 372);
  text('SOUTH GATE', 364, 428);
  text('N ↑', 742, 43, '700 17px Segoe UI');
}

function discover(focusCategory) {
  const categories = ['', ...new Set(data.places.map((place) => place.category))];
  const places = filterPlaces(data.places, category);
  app.innerHTML = heading('Explore Alder Campus', 'Find photography spots, meeting places and shared services on a fictional campus.') +
    `<div class="filters" aria-label="Filter places">${categories.map((label, index) => `<button data-category="${index}" aria-pressed="${category === label}">${escapeText(label || 'All places')}</button>`).join('')}</div>
    <div class="layout">${mapPanel(places)}<section class="panel"><h2 class="panel-title">Places · ${places.length}</h2>
    <div>${places.map((place) => `<a class="place-row" href="#place/${place.id}"><span class="index" aria-hidden="true">${place.markerId - 100}</span><div><h3>${escapeText(place.name)}</h3><p class="meta">${escapeText(place.zone)} · ${escapeText(place.category)}</p></div></a>`).join('')}</div></section></div>`;
  for (const button of app.querySelectorAll('[data-category]')) {
    button.addEventListener('click', () => {
      category = categories[Number(button.dataset.category)];
      discover(button.dataset.category);
      attachMap();
    });
  }
  if (focusCategory !== undefined) app.querySelector('[data-category="' + focusCategory + '"]').focus();
}

function attachMap() {
  const canvas = app.querySelector('canvas');
  if (!canvas) return;
  drawCampus(canvas);
  for (const button of app.querySelectorAll('[data-place]')) {
    button.addEventListener('click', () => { location.hash = '#place/' + button.dataset.place; });
  }
}

function detail(result) {
  const { place, activities, services } = result;
  const related = [...activities, ...services];
  app.innerHTML = '<a class="back" href="#discover">← Discover places</a>' +
    heading(place.name, place.description, place.category + ' · ' + place.zone) +
    `<div class="layout">${mapPanel(data.places, place.id)}<section class="panel body-panel"><h2>Place information</h2>
    <p>${escapeText(place.access)}</p><p class="meta">Local grid · ${place.x} m east, ${place.y} m north</p></section></div>
    ${related.length ? '<section class="related"><h2>At this place</h2>' + cards(related) + '</section>' : ''}`;
}

function draft() {
  app.innerHTML = heading('Draft a campus activity', 'Select a sample activity and meeting place to preview how they would be linked. The preview resets when you leave this page.') +
    `<div class="layout"><form class="panel body-panel"><label>Activity<select name="activity" required>
    <option value="">Choose an example</option><option>Courtyard reading circle</option><option>Introductory photo walk</option></select></label>
    <label>Meeting place<select name="place" required><option value="">Choose a place</option>
    ${data.places.map((place) => `<option value="${place.id}">${escapeText(place.name)}</option>`).join('')}</select></label>
    <button class="button" type="submit">Preview draft</button></form>
    <section class="panel body-panel" aria-live="polite"><h2>Draft preview</h2><div id="preview"><p>Choose an activity and place to see the draft.</p></div></section></div>`;
  app.querySelector('form').addEventListener('submit', (event) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const place = data.places.find((item) => item.id === values.get('place'));
    const title = values.get('activity');
    if (!place || !title) return;
    document.getElementById('preview').innerHTML = `<h3>${escapeText(title)}</h3><p>Meeting place</p>${placeLink(place)}`;
  });
}

async function render() {
  const version = ++pageVersion;
  const view = location.hash.slice(1) || 'discover';
  const tab = view.startsWith('place/') ? 'discover' : view;
  for (const element of document.querySelectorAll('nav a')) {
    if (element.hash === '#' + tab) element.setAttribute('aria-current', 'page');
    else element.removeAttribute('aria-current');
  }
  app.setAttribute('aria-busy', 'true');
  try {
    if (view.startsWith('place/')) {
      const id = view.slice(6);
      if (!data.places.some((place) => place.id === id)) {
        app.innerHTML = heading('Place unavailable', 'Choose a point on the map to view its details.');
      } else {
        const result = await request('/api/places/' + id);
        if (version !== pageVersion) return;
        detail(result);
      }
    } else if (view === 'activities') {
      app.innerHTML = heading('Campus activities', 'Example gatherings linked to identifiable meeting places.') + cards(data.activities);
    } else if (view === 'services') {
      app.innerHTML = heading('Campus services', 'Explore how a photography enquiry or a campus handover can be attached to a place.') + cards(data.services);
    } else if (view === 'draft') draft();
    else discover();
    attachMap();
  } catch {
    if (version === pageVersion) app.innerHTML = '<h1>View unavailable</h1><p>Reload after checking that the local demo server is running.</p>';
  } finally {
    if (version === pageVersion) app.setAttribute('aria-busy', 'false');
  }
}

request('/api/campus').then((result) => {
  data = result;
  window.addEventListener('hashchange', render);
  return render();
}).catch(() => {
  app.innerHTML = '<h1>Campus unavailable</h1><p>Start the local demo server and reload.</p>';
  app.setAttribute('aria-busy', 'false');
});
