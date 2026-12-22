const { get } = require('../../lib/api');
const { filterPlaces, indexMarkers, markerPlace, toScreenPosition } = require('../../lib/places');

Page({
  data: { loading: true, error: false, places: [], filters: [], category: '' },

  onLoad() {
    get('/api/campus').then(({ campus, places }) => {
      this.markers = indexMarkers(places);
      this.allPlaces = places.map((place) => ({
        ...place,
        ...toScreenPosition(campus, place),
        number: place.markerId - 100
      }));
      this.setData({
        loading: false,
        places: this.allPlaces,
        filters: ['', ...new Set(places.map((place) => place.category))]
      });
    }).catch(() => this.setData({ loading: false, error: true }));
  },

  filter(event) {
    const { category } = event.currentTarget.dataset;
    this.setData({ category, places: filterPlaces(this.allPlaces, category) });
  },

  selectPlace(event) {
    const place = markerPlace(this.markers, event.currentTarget.dataset.markerId);
    if (place) wx.navigateTo({ url: '/pages/place/index?id=' + encodeURIComponent(place.id) });
  }
});
