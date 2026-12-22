const { get } = require('../../lib/api');

Page({
  data: { loading: true, error: false, place: null, records: [] },

  onLoad({ id }) {
    get('/api/places/' + encodeURIComponent(id || '')).then(({ place, activities, services }) => {
      this.setData({ loading: false, place, records: [...activities, ...services] });
    }).catch(() => this.setData({ loading: false, error: true }));
  }
});
