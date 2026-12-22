const origin = 'http://127.0.0.1:4173';

function get(path) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: origin + path,
      method: 'GET',
      success(response) {
        if (response.statusCode === 200) resolve(response.data);
        else reject(new Error('Local API request failed'));
      },
      fail: reject
    });
  });
}

module.exports = { get };
