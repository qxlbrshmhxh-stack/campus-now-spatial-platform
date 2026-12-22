(() => {
  'use strict';

  function filterPlaces(places, category) {
    return places.filter((place) => !category || place.category === category);
  }

  // Adapted from the source map's marker-ID lookup. Demo IDs come from the fixture.
  function indexMarkers(places) {
    return Object.fromEntries(places.map((place) => [String(place.markerId), place]));
  }

  function markerPlace(markers, markerId) {
    return Object.prototype.hasOwnProperty.call(markers, String(markerId)) ? markers[String(markerId)] : null;
  }

  function toScreenPosition(campus, place) {
    return {
      left: (place.x / campus.width) * 100,
      top: ((campus.height - place.y) / campus.height) * 100
    };
  }

  const placesModel = { filterPlaces, indexMarkers, markerPlace, toScreenPosition };
  if (typeof module === 'object') module.exports = placesModel;
  else window.CampusPlaces = placesModel;
})();
