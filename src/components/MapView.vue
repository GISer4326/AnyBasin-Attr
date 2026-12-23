<!--
 * @Author: your name
 * @Date: 2022-04-25 20:59:19
 * @LastEditTime: 2023-06-14 16:35:44
 * @LastEditors: BinjieYuan yuanbj9035@163.com
 * @Description: 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 * @FilePath: \WebBasin\front\src\components\MapView.vue
-->
<template>
  <div>
    <div class="map" id="leafletMap" :style="{ cursor: cursorStyle }"></div>
    <!-- <router-view></router-view> -->
  </div>
</template>

<script>
import { request } from "../network/request";
import { eventBus } from "../network/eventBus"; // 导入事件总线
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import "@/assets/js/leaflet.groupedlayercontrol.js";
import { createGaodeBasemap } from "@/assets/js/gaodeBasemap";

export default {
  name: 'MapView',
  data() {
    return {
      geoserverBaseUrl: process.env.VUE_APP_GEOSERVER_BASE_URL, // 动态读取环境变量

      cursorStyle: "pointer", // 初始样式为默认指针
      active: "/home",
      mapEl: null,
      baseLayers: null,
      drawingLayerGroup: null,
    }
  },
  created() {
    eventBus.$on("change-cursor", this.changeCursorStyleforCrosshair);
    eventBus.$on("change-cursor-pointer", this.changeCursorStyleforPointer);
  },
  mounted() {
    this.initMap();
    this.initController();
    this.initLayers();
    this.listenDraw();
    // [修改说明] 与 front 一致：挂载后强制刷新尺寸并定位到 [35,105]/4
    this.$nextTick(() => {
      if (this.mapEl) {
        this.mapEl.invalidateSize();
        this.mapEl.setView([35, 105], 4);
      }
      setTimeout(() => {
        if (this.mapEl) {
          this.mapEl.invalidateSize();
          this.mapEl.setView([35, 105], 4);
        }
      }, 200);
    });
  },
  updated() {
    // this.$nextTick(() => {
    //   this.active = this.$route.path;
    //   this.$refs.menuActive.updateActiveName();
    // });
  },
  methods: {
    changeCursorStyleforCrosshair() {
      this.cursorStyle = "crosshair";
      if (this.mapEl) {
        const el = this.mapEl.getContainer();
        L.DomUtil.addClass(el, 'crosshair-cursor-enabled');
        el.style.cursor = 'crosshair';
      }
    },
    changeCursorStyleforPointer() {
      this.cursorStyle = "pointer";
      if (this.mapEl) {
        const el = this.mapEl.getContainer();
        L.DomUtil.removeClass(el, 'crosshair-cursor-enabled');
        el.style.cursor = '';
      }
    },
    initMap() {
      // Web Mercator map. Gaode tiles are shifted back to WGS84 so overlays stay aligned.
      this.mapEl = L.map('leafletMap', {
        maxZoom: 19,
        zoom: 4,
        center: [35, 105],
        crs: L.CRS.EPSG3857,
      });
      this.$store.commit("SET_MAP_OBJECT", this.mapEl);
    },
    initController() {
      this.drawingLayerGroup = L.layerGroup([]);
      this.drawingLayerGroup.addTo(this.mapEl);
    },
    initLayers() {
      // 图层控件
      // Previous third-party basemap URLs were removed from this package.
      // The active basemap is created by createGaodeBasemap().
      // var satelliteMap = L.tileLayer(tdtImgMap, {
      //     maxZoom: 18,
      //     attribution:
      //         '&copy; <a href="http://map.tianditu.gov.cn/">tianditu</a> contributors'
      // });
      // var satelliteAno = L.tileLayer(tdtImgAno, { maxZoom: 18 });
      // var satellite = L.layerGroup([satelliteMap, satelliteAno]);
      // var terrainMap = L.tileLayer(tdtTerrMap, {
      //     maxZoom: 18,
      //     attribution:
      //         '&copy; <a href="http://map.tianditu.gov.cn/">tianditu</a> contributors'
      // });
      // var terrainAno = L.tileLayer(tdtTerrAno, { maxZoom: 18 });
      // var terrain = L.layerGroup([terrainMap, terrainAno]);
      // this.baseLayers = {
      //     "Mapbox Vector map": vector,
      //     "OSM Vector map": vectorOSM,
      //     "TDT Satellite map": satellite,
      //     "TDT Terrain map": terrain
      // };
      // var overlayLayers = {};
      // L.control.layers(this.baseLayers, overlayLayers).addTo(this.mapEl);
      // this.baseLayers["Mapbox Vector map"].addTo(this.mapEl);

      // // 底图均默认为0层级
      // this.baseLayers["Mapbox Vector map"].setZIndex(0);
      // this.baseLayers["OSM Vector map"].setZIndex(0);
      // this.baseLayers["TDT Satellite map"].setZIndex(0);
      // this.baseLayers["TDT Terrain map"].setZIndex(0);

      // new L.supermap.BaiduTileLayer("", {
      //       noWrap: true
      //   }).addTo(this.mapEl);

      // var TDTWaterSystem = L.tileLayer.wms('http://gisserver.tianditu.gov.cn/TDTService/wfs',{
      //     layers: 'HYDL',
      //     format: 'image/png',
      //     transparent: true,
      //     noWarp:true
      // })
      // var TDTWaterSystem = L.tileLayer.wms('http://210.26.48.56:30123/geoserver/Basin_shp/wms', {
      //   layers: 'asian_4',
      //   format: 'image/png',
      //   transparent: true,
      //   noWarp: true
      // })


      // 河网图层
      var TDTWaterSystems = L.layerGroup()
      
      // console.log(this.geoserverBaseUrl)
      // console.log(`${this.geoserverBaseUrl}/geoserver/SEIMS/wms`)
      // // var Level3 = L.tileLayer.wms('http://210.26.48.56:30123/geoserver/SEIMS/wms', {
      // //   layers: 'Level3_shp',
      // //   format: 'image/png',
      // //   transparent: true,
      // //   noWarp: true,
      // //   maxZoom: 2,
      // //   minZoom: 0
      // // }).addTo(TDTWaterSystems)
      // // var Level4 = L.tileLayer.wms('http://210.26.48.56:30123/geoserver/SEIMS/wms', {
      // //   layers: 'Level4_shp',
      // //   format: 'image/png',
      // //   transparent: true,
      // //   noWarp: true,
      // //   maxZoom: 4,
      // //   minZoom: 2
      // // }).addTo(TDTWaterSystems)
      // // var Level5 = L.tileLayer.wms('http://210.26.48.56:30123/geoserver/SEIMS/wms', {
      // //   layers: 'Level5_shp',
      // //   format: 'image/png',
      // //   transparent: true,
      // //   noWarp: true,
      // //   maxZoom: 6,
      // //   minZoom: 4
      // // }).addTo(TDTWaterSystems)
      // // var Level6 = L.tileLayer.wms('http://210.26.48.56:30123/geoserver/SEIMS/wms', {
      // //   layers: 'Level6_shp',
      // //   format: 'image/png',
      // //   transparent: true,
      // //   noWarp: true,
      // //   maxZoom: 8,
      // //   minZoom: 6
      // // }).addTo(TDTWaterSystems)
      // // var Level7 = L.tileLayer.wms('http://210.26.48.56:30123/geoserver/SEIMS/wms', {
      // //   layers: 'Level7_shp',
      // //   format: 'image/png',
      // //   transparent: true,
      // //   noWarp: true,
      // //   maxZoom: 10,
      // //   minZoom: 8
      // // }).addTo(TDTWaterSystems)
      // // var Level8 = L.tileLayer.wms('http://210.26.48.56:30123/geoserver/SEIMS/wms', {
      // //   layers: 'Level8_shp',
      // //   format: 'image/png',
      // //   transparent: true,
      // //   noWarp: true,
      // //   maxZoom: 12,
      // //   minZoom: 10
      // // }).addTo(TDTWaterSystems)
      // // var Level9 = L.tileLayer.wms('http://210.26.48.56:30123/geoserver/SEIMS/wms', {
      // //   layers: 'Level9_shp',
      // //   format: 'image/png',
      // //   transparent: true,
      // //   noWarp: true,
      // //   maxZoom: 14,
      // //   minZoom: 12
      // // })
      // // var Level10 = L.tileLayer.wms('http://210.26.48.56:30123/geoserver/SEIMS/wms', {
      // //   layers: 'Level10_shp',
      // //   format: 'image/png',
      // //   transparent: true,
      // //   noWarp: true,
      // //   maxZoom: 18,
      // //   minZoom: 13
      // // }).addTo(TDTWaterSystems)

      // 9 个板块、5 级河网。同一缩放只显示一级：缩小看主干，放大才出现更细的河网。
      var riverWmsUrl = `${this.geoserverBaseUrl}/geoserver/SEIMS/wms`
      var riverRegions = [
        { prefix: 'africa', fine: 'SEIMS:africa_river_12_shp' },
        { prefix: 'arctic', fine: 'SEIMS:arctic_thinnest' },
        { prefix: 'asia', fine: 'SEIMS:asia_river_10' },
        { prefix: 'australia', fine: 'SEIMS:australia_thinnest' },
        { prefix: 'europe', fine: 'SEIMS:europe_river_10_shp' },
        { prefix: 'greenland', fine: 'SEIMS:greenland_thinnest' },
        { prefix: 'northAmerica', fine: 'SEIMS:northamerica_river_10_shp' },
        { prefix: 'siberia', fine: 'SEIMS:siberia_thinnest' },
        { prefix: 'southAmerica', fine: 'SEIMS:southamerica_river_10_shp' }
      ]
      var riverZoomBands = [
        { threshold: '100000', minZoom: 0, maxZoom: 4 },
        { threshold: '10000', minZoom: 5, maxZoom: 7 },
        { threshold: '1000', minZoom: 8, maxZoom: 10 },
        { threshold: '100', minZoom: 11, maxZoom: 13 }
      ]
      // 每个洲单独请求。拼在同一次 GetMap 里时，只要有一个图层失败，所有洲的瓦片都会空白。
      var addRiverLayer = (layerName, minZoom, maxZoom) => {
        L.tileLayer.wms(riverWmsUrl, {
          layers: layerName,
          format: 'image/png',
          transparent: true,
          noWarp: true,
          minZoom: minZoom,
          maxZoom: maxZoom
        }).addTo(TDTWaterSystems)
      }
      riverZoomBands.forEach((band) => {
        riverRegions.forEach((region) => {
          addRiverLayer('SEIMS:' + region.prefix + '_' + band.threshold, band.minZoom, band.maxZoom)
        })
      })
      riverRegions.forEach((region) => {
        addRiverLayer(region.fine, 14, 19)
      })

      // 本地
      // var local_Level3 = L.tileLayer.wms('http://localhost:8080/geoserver/SEIMS/wms', {
      //   layers: 'SEIMS:Level3',
      //   format: 'image/png',
      //   transparent: true,
      //   noWarp: true,
      //   maxZoom: 2,
      //   minZoom: 0
      // }).addTo(TDTWaterSystems)
      // var local_Level4 = L.tileLayer.wms('http://localhost:8080/geoserver/SEIMS/wms', {
      //   layers: 'SEIMS:Level4',
      //   format: 'image/png',
      //   transparent: true,
      //   noWarp: true,
      //   maxZoom: 4,
      //   minZoom: 2
      // }).addTo(TDTWaterSystems)
      // var local_Level5 = L.tileLayer.wms('http://localhost:8080/geoserver/SEIMS/wms', {
      //   layers: 'SEIMS:Level5',
      //   format: 'image/png',
      //   transparent: true,
      //   noWarp: true,
      //   maxZoom: 6,
      //   minZoom: 4
      // }).addTo(TDTWaterSystems)
      // var local_Level6 = L.tileLayer.wms('http://localhost:8080/geoserver/SEIMS/wms', {
      //   layers: 'SEIMS:asia_river_6_shp',
      //   format: 'image/png',
      //   transparent: true,
      //   noWarp: true,
      //   maxZoom: 8,
      //   minZoom: 6
      // }).addTo(TDTWaterSystems)
      // var local_Level7 = L.tileLayer.wms('http://localhost:8080/geoserver/SEIMS/wms', {
      //   layers: 'SEIMS:asia_river_7_shp',
      //   format: 'image/png',
      //   transparent: true,
      //   noWarp: true,
      //   maxZoom: 10,
      //   minZoom: 8
      // }).addTo(TDTWaterSystems)
      // var local_Level8 = L.tileLayer.wms('http://localhost:8080/geoserver/SEIMS/wms', {
      //   layers: 'SEIMS:asia_river_8_shp',
      //   format: 'image/png',
      //   transparent: true,
      //   noWarp: true,
      //   maxZoom: 12,
      //   minZoom: 10
      // }).addTo(TDTWaterSystems)
      // var local_Level9 = L.tileLayer.wms('http://localhost:8080/geoserver/SEIMS/wms', {
      //   layers: 'SEIMS:asia_river_9_shp',
      //   format: 'image/png',
      //   transparent: true,
      //   noWarp: true,
      //   maxZoom: 14,
      //   minZoom: 12
      // })
      // var local_Level10 = L.tileLayer.wms('http://localhost:8080/geoserver/SEIMS/wms', {
      //   layers: 'SEIMS:Level10_shp',
      //   format: 'image/png',
      //   transparent: true,
      //   noWarp: true,
      //   maxZoom: 18,
      //   minZoom: 13
      // }).addTo(TDTWaterSystems)

      // 湖泊图层
      var TDTLakeSystems = L.layerGroup()
      // 本地
      // var HydroLakes = L.tileLayer.wms('http://localhost:8080/geoserver/SEIMS/wms', {
      //   layers: '	SEIMS:HydroLAKES_polys_v10',
      //   format: 'image/png',
      //   transparent: true,
      //   noWarp: true,
      // }).addTo(TDTLakeSystems)

      // 服务器
      var HydroLakes = L.tileLayer.wms(`${this.geoserverBaseUrl}/geoserver/SEIMS/wms`, {
        layers: '	SEIMS:HydroLAKES_polys_v10',
        format: 'image/png',
        transparent: true,
        noWarp: true,
      }).addTo(TDTLakeSystems)


      var TDTGlacierSystems = L.layerGroup()
      var RVIGlacier = L.tileLayer.wms(`${this.geoserverBaseUrl}/geoserver/SEIMS/wms`, {
        layers: '	SEIMS:glacier_global',
        format: 'image/png',
        transparent: true,
        noWarp: true,
      }).addTo(TDTGlacierSystems)

      // Gaode tiles load outside China and draw the China border, including the South China Sea line.
      var gaodeMap = createGaodeBasemap();

      this.baseLayers = {
        "Map": gaodeMap,
      };
      var overlayLayers = {
        "River": TDTWaterSystems,
        "Lake": TDTLakeSystems,
        "Glacier": TDTGlacierSystems
      };
      L.control.layers(this.baseLayers, overlayLayers).addTo(this.mapEl);
      this.baseLayers["Map"].addTo(this.mapEl);

      this.baseLayers["Map"].setZIndex(0);
      // 比例尺
      L.control
        .scale({
          position: "bottomright"
        })
        .addTo(this.mapEl);
      // 绘图控件
      var options = {
        position: "topleft", // toolbar position, options are 'topleft', 'topright', 'bottomleft', 'bottomright'
        drawMarker: false, // adds button to draw markers
        drawPolyline: false, // adds button to draw a polyline
        drawRectangle: true, // adds button to draw a rectangle
        drawPolygon: true, // adds button to draw a polygon
        drawCircle: false, // adds button to draw a cricle
        cutPolygon: false, // adds button to cut a hole in a polygon
        editMode: true, // adds button to toggle edit mode for all layers
        dragMode: false,
        removalMode: true // adds a button to remove layers
      };
      //   this.mapEl.pm.addControls(options);
      let DefaultIcon = L.icon({
        iconUrl: icon,
        shadowUrl: iconShadow,
        iconSize: [24, 36],
        iconAnchor: [12, 36]
      });
      L.Marker.prototype.options.icon = DefaultIcon;

      //   var groupedOverlays = {
      //     "地图注记": {
      //       "矢量地图注记": ExampleData.LayerGroups.cities,
      //       "Restaurants": ExampleData.LayerGroups.restaurants
      //     },
      //     "Random": {
      //       "Dogs": ExampleData.LayerGroups.dogs,
      //       "Cats": ExampleData.LayerGroups.cats
      //     }
      //   };

      // // Use the custom grouped layer control, not "L.control.layers"
      // L.control.groupedLayers(ExampleData.Basemaps, groupedOverlays).addTo(map);

    },
    //弃用，放到createmodel组件中
    listenDraw() {
      var _this = this;
      this.mapEl.on('pm:create', e => {
        _this.showDownloadGeoJSONBtn = false;
        _this.drawingLayerGroup.clearLayers();
        _this.drawingLayerGroup.addLayer(e.layer);
      });
      this.mapEl.on('pm:remove', e => {
        _this.showDownloadGeoJSONBtn = false;
        _this.drawingLayerGroup.clearLayers();
      });
      this.mapEl.on('click', e => {
        if (_this.querySwitch) {
          var latlng = e.latlng
          var lon = latlng['lng'];
          var lat = latlng['lat'];
          var baseUrl = "";
          //   this.removeUpstreamClickPoint();
          switch (_this.queryType) {
            case "standard": {
              //各级流域范围接口待补充
              // baseUrl = "/basins/querySubLevel/" + this.levelSelectQuery;
              baseUrl = "/basins/querySubLevel/" + this.levelSelect + "?lon=" + lon + "&lat=" + lat;
              break;
            }
            case "upstream": {
              //水体上游范围接口待补充
              baseUrl = "/basins/upstream";
              break;
            }
            case "pointupstream": {
              //任一点上游范围接口
              var timestamp = new Date().getTime();
              _this.downloadUpstreamTimestamp = timestamp;
              baseUrl = "/basins/queryUpstreamBasin/" + this.levelSelect + "?lon=" + lon + "&lat=" + lat +
                "&dir=" + this.upstreamDir + "&upa=" + this.upstreamUpa + "&elv=" + this.upstreamElv + "&timeStamp=" + timestamp;
              this.addUpstreamClickPoint(lon, lat);
              break;
            }
            case "whole": {
              //临时写法
              baseUrl = "/basins/queryScope"
            }
          }
          this.$Spin.show();
          request
            .get(baseUrl)
            .then(res => {
              if (res.data != 0) {
                var tempGeoJSON = res.data;
                _this.showDownloadGeoJSONBtn = true;
                _this.toDownloadGeoJSONStr = tempGeoJSON;
                _this.addGeoJSONToMap(JSON.stringify(tempGeoJSON), "red");
                _this.$Spin.hide();
              }
              else {
                _this.$Message.error('No Basin Info Here.');
                _this.$Spin.hide();
              };
            })
            .catch(err => {
              confirm('Something Wrong!');
              _this.$Spin.hide();
            });
          // this.showDownloadGeoJSONBtn = true;
          // this.toDownloadGeoJSONStr = basin_scale;
          // this.addGeoJSONToMap(JSON.stringify(basin_scale), "red");

        }
      });
    },
  },
}

</script>
<style scoped src="../assets/css/leaflet.groupedlayercontrol.css"></style>
<style scoped>
.map {
  height: calc(100vh - 67px);
  /* height: calc(100vh - 86px); */
}

/* 定义自定义鼠标指针样式 */
.custom-cursor {
  cursor: crosshair;
}

/* [修改说明] 与 front 一致：十字光标样式 */
.leaflet-container.crosshair-cursor-enabled,
.leaflet-container.crosshair-cursor-enabled .leaflet-grab,
.leaflet-container.crosshair-cursor-enabled .leaflet-interactive {
  cursor: crosshair !important;
}
</style>