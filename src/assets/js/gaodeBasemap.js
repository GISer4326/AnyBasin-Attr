import L from 'leaflet'

// Gaode tiles use GCJ-02. The map, clicks, and GeoServer overlays stay in WGS84,
// so each view is shifted by the local offset before Gaode tiles are requested.
var PI = Math.PI
var AXIS = 6378245.0
var EE = 0.00669342162296594323

function outOfChina(lng, lat) {
  return lng < 72.004 || lng > 137.8347 || lat < 0.8293 || lat > 55.8271
}

function transformLat(x, y) {
  var ret = -100.0 + 2.0 * x + 3.0 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x))
  ret += (20.0 * Math.sin(6.0 * x * PI) + 20.0 * Math.sin(2.0 * x * PI)) * 2.0 / 3.0
  ret += (20.0 * Math.sin(y * PI) + 40.0 * Math.sin(y / 3.0 * PI)) * 2.0 / 3.0
  ret += (160.0 * Math.sin(y / 12.0 * PI) + 320.0 * Math.sin(y * PI / 30.0)) * 2.0 / 3.0
  return ret
}

function transformLng(x, y) {
  var ret = 300.0 + x + 2.0 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * Math.sqrt(Math.abs(x))
  ret += (20.0 * Math.sin(6.0 * x * PI) + 20.0 * Math.sin(2.0 * x * PI)) * 2.0 / 3.0
  ret += (20.0 * Math.sin(x * PI) + 40.0 * Math.sin(x / 3.0 * PI)) * 2.0 / 3.0
  ret += (150.0 * Math.sin(x / 12.0 * PI) + 300.0 * Math.sin(x / 30.0 * PI)) * 2.0 / 3.0
  return ret
}

function wgs84ToGcj02(latlng) {
  var lng = latlng.lng
  var lat = latlng.lat
  if (outOfChina(lng, lat)) {
    return latlng
  }
  var dLat = transformLat(lng - 105.0, lat - 35.0)
  var dLng = transformLng(lng - 105.0, lat - 35.0)
  var radLat = lat / 180.0 * PI
  var magic = Math.sin(radLat)
  magic = 1 - EE * magic * magic
  var sqrtMagic = Math.sqrt(magic)
  dLat = (dLat * 180.0) / ((AXIS * (1 - EE)) / (magic * sqrtMagic) * PI)
  dLng = (dLng * 180.0) / (AXIS / sqrtMagic * Math.cos(radLat) * PI)
  return L.latLng(lat + dLat, lng + dLng)
}

var GaodeLayer = L.TileLayer.extend({
  _setZoomTransform: function (level, center, zoom) {
    L.TileLayer.prototype._setZoomTransform.call(this, level, wgs84ToGcj02(center), zoom)
  },
  _getTiledPixelBounds: function (center) {
    return L.TileLayer.prototype._getTiledPixelBounds.call(this, wgs84ToGcj02(center))
  }
})

export function createGaodeBasemap() {
  return new GaodeLayer('https://wprd0{s}.is.autonavi.com/appmaptile?lang=en&size=1&scl=1&style=7&x={x}&y={y}&z={z}', {
    subdomains: ['1', '2', '3', '4'],
    maxZoom: 19,
    maxNativeZoom: 18,
    attribution: '&copy; AutoNavi'
  })
}
