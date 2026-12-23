<template>
  <div>
    <transition name="fade">
      <Modal v-model="riverShowTemp" draggable scrollable footer-hide :mask="false" title="Extraction of river-watershed attributes" width="780px"
        @on-visible-change="modalVisible">
        <Steps :current="activeKey - 1" style="margin-left: 20px ;margin-right: 20px;width: 95%;">
          <Step title="Create project"></Step>
          <Step title="Select data"></Step>
          <Step title="Specify POI"></Step>
        </Steps>
        <!-- step1 -->
        <div v-show="activeKey == '1'" style="margin: 20px;margin-top: 20px;">
          <div class="selectFlex" style="height: 35px;margin-bottom: 20px;">
            <!-- 输入项目名称 -->
            <Form :model="formProjectItem" :label-width="120" :rules="ruleProject" ref="formProjectItem" inline>
              <FormItem label="project name" prop='projectName'>
                <Input v-model="formProjectItem.projectName" placeholder="Please enter the project name" clearable
                  style="width: 300px"></Input>
              </FormItem>
            </Form>
          </div>
          <div class="finishBtn" style="margin-top: 15px;">
            <!-- 创建项目 -->
            <Button v-if="createProjectStatus == 'modelSetting'" type="info" ghost
              @click="createProject">Create project</Button>
            <div v-else-if="createProjectStatus == 'modelRunning'" style="width:85%">
              <i-progress :percent="99.99" status="active" hide-info></i-progress>
              <span>Project creating......</span>
            </div>
            <div v-else-if="createProjectStatus == 'modelRunSuccessed'" style="width:100%">
              <p class="finishFont">Project created</p>
              <div class="finishBtn" style="margin-top: 10px;">
                <Button type="info" ghost @click="giveUpCurrentProject">Cancel</Button>
                <Button style="margin-left:20px" type="primary" @click="nextStep">Next step</Button>
              </div>
            </div>
          </div>
        </div>
        <!-- step2 -->
        <div v-show="activeKey == '2'" style="margin: 20px;margin-top: 10px;margin-bottom: 0px">
          <div style="margin-bottom: 5px;">Basic data:</div>
            <Table border ref="selection1" :columns="tablecolumns1" :data="tabledata1" height="88">
              <template #action="{ row, index }">
                <!-- `${apiBaseUrl}/infboy/uploadTIF` -->
                <Upload :action="apiBaseUrl + '/infboy/uploadTIF'" :data="uploaddata" :show-upload-list="false" :on-success="()=> updatesuccess1(index)"
                  :before-upload="(file)=> beforeUpload1(file, index)" :on-error="uploadFailed">
                  <Button icon="ios-cloud-upload-outline" :loading="!!uploadLoading1[index]">{{ uploadLoading1[index] ? 'Uploading' : 'Upload' }}</Button>
                </Upload>
              </template>
              <template #source="{ row, index }">
                <Select v-model="sourceSelectdata[tabledata1[index].Factor]" @on-change="(value)=> selectChange1(value, index)" transfer>
                    <Option v-for="item in sourcedata1[tabledata1[index].Factor]" :value="item" :key="item">{{ item }}</Option>
                </Select>
              </template>
            </Table>
            <div style="margin-bottom: 5px;margin-top: 5px;">Attribute data:</div>
            <Table border ref="selection" :columns="tablecolumns" :data="tabledata" height="280" @on-selection-change="handleSelect">
              <template #action="{ row, index }">
                <Upload :action="apiBaseUrl + '/infboy/uploadTIF'" :data="uploaddata" show-upload-list :on-success="()=> updatesuccess(index)"
                  :before-upload="(file)=> beforeUpload(file, index)" :on-error="uploadFailed">
                  <Button icon="ios-cloud-upload-outline" :loading="!!uploadLoading[index]">{{ uploadLoading[index] ? 'Uploading' : 'Upload' }}</Button>
                </Upload>
              </template>
              <template #source="{ row, index }">
                <Select v-model="sourceSelectdata[tabledata[index].Factor]" @on-change="(value)=> selectChange(value, index)" transfer>
                    <Option v-for="item in sourcedata[tabledata[index].Factor]" :value="item" :key="item">{{ item }}</Option>
                </Select>
              </template>
            </Table>
            <!-- <div style="margin-top: 16px">
                <Button @click="handleSelectAll(true)">Set all selected</Button>
                <Button @click="handleSelectAll(false)">Cancel all selected</Button>
            </div> -->
            <div class="finishBtn" style="margin-left: 0px;margin-right: 0px;margin-top: 10px;">
              <Button style="" type="primary" @click="previousStep">Previous step</Button>
              <Button style="margin-left:20px" type="primary" @click="nextStep">Next step</Button>
            </div>
          </div>
          <!-- step3 -->
          <div v-show="activeKey == '3'" style="margin: 20px;margin-bottom: 0px;">
            <div style="margin: 10px;margin-left: 0px;">
              <Space>
                Define outlet by click on the map:
                  <i-switch v-model="selectPOISwitch" @on-change="switchChange" style="margin-left: 10px;">
                      <Icon slot="open" type="md-pin" size="14"></Icon>
                      <Icon slot="close" type="md-close" size="14"></Icon>
                  </i-switch>
              </Space>
            </div>
            <div style="margin-bottom: 5px;">
              <!-- <input style="margin-left:-20px;" type="file" ref="fileInput" @change="handleFileChange"> -->
              <Upload :action="apiBaseUrl + '/infboy/upload'" :data="uploaddata" :show-upload-list="false" :on-success="inidata"
                  :before-upload="beforeUploadPoi" :on-error="uploadFailed" :on-progress="onProgress" >Upload POI：
                  <Button icon="ios-cloud-upload-outline" :loading="poiUploading">{{ poiUploading ? 'Uploading' : 'Upload files' }}</Button>
              </Upload>
            </div>

            <Checkbox v-model="clickEuRadius">Consider buffer zone(Euclidean distance)</Checkbox>
            <Checkbox v-model="clickFpRadius">Consider buffer zone(Flowpath distance)</Checkbox>
            <div v-show="clickEuRadius || clickFpRadius">
              Buffer radius (meters):
              <InputNumber :min="1" v-model="radius"/>
            </div>
              
            <Table border max-height="250" highlight-row :columns="POIcolumns" no-data-text="Nodata" :data="POIdata" :loading="tableLoading" style="margin-top: 10px;"
              ref="table1">
              <template #action3="{ row, index }">
                <Button :type="complte_watershedList[index] == 1 ? 'success' : 'primary'" size="small" style="margin-right: 5px" :disabled="!basinRespons || viewingBasin[index]"
                    :loading="!!viewingBasin[index]" @click.stop="locate(index)">{{ viewingBasin[index] ? 'Loading' : 'View' }}</Button>
                <Button type="error" size="small" @click.stop="remove(row, index)">Delete</Button>
              </template>
            </Table>
            <div class="finishBtn" style="margin-left: 0px;margin-right: 0px;margin-top: 10px;">
              <Button type="primary" @click="previousStep" style="float: left;width: 40%;">Previous step</Button>

              <Button type="primary" @click="static" :loading="extracting" :disabled="extracting || !POIdata.length" style="float: right;width: 90px;margin-left: 155px;">{{ extracting ? 'Running' : 'Extract' }}</Button>
              <Button type="primary" @click="viewTable" :disabled="!reportReady" style="float: right;margin-left:5px;width: 100px;">View report</Button>
            </div>
          </div>
         
          <!-- 3、统计数据 -->
          <!-- <TabPane label="统计数据导出">
            <div>
              <Space>
                <InputNumber :min="1" v-model="radius" @on-change="radius_tableData_Change" />
                环境因子：
                <Select v-model="typeSelect" style="width:250px" @on-change="typeSelectChange">
                    <Option v-for="item in TypeList" :value="item" :key="item">{{ item }}</Option>
                </Select>
                POI点：
                <Select v-model="pointSelect" style="width:130px" @on-change="pointSelectChange">
                    <Option v-for="item in pointList" :value="item" :key="item">{{ item }}</Option>
                </Select>
              </Space>
              <div id="landuseChart" style="height: 300px;width: 500px;margin-top: 30px;"></div>
              <div style="margin-top: 10px;">
                  <Button type="primary" :disabled="disabled" :loading="loading" @click="download">下载统计数据</Button>
              </div>
            </div>
          </TabPane> -->
      </Modal>
    </transition>
    
    <transition name="fade">
      <Modal v-model="staticDataModal" draggable scrollable footer-hide :mask="false" title="Report" z-index="999" width="1300px">
        <Table :columns="columns" :data="data" border max-height="500" size="default" no-data-text="Nodata" ref="table" :loading="tableloading2" style="margin: 20px;"></Table>
        <Space class="ivu-mt" wrap>
          <Button type="primary" @click="exportData(1)" style="margin-left: 20px;"><Icon type="ios-download-outline"></Icon> Export table data</Button>
          <Button type="primary" @click="exportShpData()" style="margin-left: 60px;"><Icon type="ios-download-outline"></Icon> Export shp data</Button>
        </Space>
      </Modal>
    </transition>
  </div>
</template>

<script>
import * as echarts from 'echarts';
import { request } from "@/network/request";
import MyComponent from "@/components/MapView.vue"
import { eventBus } from "@/network/eventBus"; // 导入事件总线

// import GeoTIFF, { fromBlob } from "geotiff";

export default {
  name: 'CreateModel',
  components: {
    MyComponent,
  },
  props: {
    riverShow: {
      type: Boolean
    }
  },
  watch: {
    //监听POItable数据变化
    POIdata(newValue) {
      console.log('myData发生了改变', newValue);
      if (newValue.length == 0) this.disabled = true;
      else {
        if(this.typeSelect == "") {
            this.typeSelect = "Landuse";
            this.typeSelectChange()
        }
        else {this.typeSelectChange()}
      }
    },
    riverShow(newVal, oldVal) {
      this.riverShowTemp = newVal
    },
    immediate: true,
    projectNameState(newValue, oldValue) {
        // 当store中的状态变化时，你可以根据需要进行相应的处理
        this.projectName = newValue;
        this.username=sessionStorage.getItem('username');
        console.log(this.projectName)
        console.log(this.username)
        this.uploaddata['projectName'] = this.projectName
        this.uploaddata['username'] = this.username 
        // this.uploaddata['tiftype'] = this.typeSelect
    },
  },
  mounted() {
    this.mapCM = this.$store.getters.storeMap;
    // this.init()
    this.initController();
    this.listenDraw();
    // this.initChart();
    this.POILayers = L.layerGroup([]);
    this.mapCM.addLayer(this.POILayers);

    const columns = [
        {
          title: 'ID',
          key: 'ID',
          align: 'center',
          width: 50,
          fixed: 'left',
          sortable: true
        },
        {
          title: 'Topographical',
          align: 'center',
          children: this.Topographical
        },
        
        // {
        //   title: 'Landuse',
        //   align: 'center',
        //   children: this.Landuse
        // },
        // {
        //   title: 'SoilType',
        //   align: 'center',
        //   children: this.SoilType
        // },
    ];
    this.columns = columns

    this.variables['Landuse'] = this.Landuse
    this.variables['Soiltype'] = this.Soiltype
    this.variables['Topographical'] = this.Topographical
    this.variables['Geological'] = this.Geological
    this.variables['Climate'] = this.Climate
    this.variables['Permafrost'] = this.Permafrost
    this.variables['Glacier'] = this.Glacier
    this.variables['NDVI'] = this.NDVI
    this.variables['LAI'] = this.LAI
    this.variables['EVI'] = this.EVI
    this.variables['ET'] = this.ET
    this.variables['NPP'] = this.NPP
    this.variables['Porosity'] = this.Porosity
    this.variables['Subsurface Permeability'] = this.Subsurface_Permeability
    this.variables['Population Count'] = this.Population_Count
    this.variables['Population Density'] = this.Population_Density
    this.variables['GPP'] = this.GPP
    this.variables['Soil Properties'] = this.Soil_Properties

    this.variables['Road Density'] = this.Road_Density
    this.variables['Nighttime Lights 2013'] = this.Stable_Lights
    this.variables['Human Footprint 2009'] = this.Human_Footprint
    this.variables['Total GDP 2015'] = this.Total_GDP
    this.variables['Per Capita GDP 2015'] = this.Per_Capita_GDP
    this.variables['HDI 2009'] = this.HDI
    


    // const data = [];
    // const d=
    // {
    //   "key": 1,
    //   "ID": 1,
    //   "Elevation_max": "678.7",
    //   "Elevation_min": "5.4",
    //   "Elevation_mean": "260.3909025",
    //   "Evergreen Broadleaf Forests": "18.13314711",
    //   "Woody Savannas": "18.00512104",
    //   "Savannas": "28.85242086",
    //   "Grasslands": "6.645716946",
    //   "Permanent Wetlands": "4.131750466",
    //   "Croplands": "0.046554935",
    //   "Urban and Built-up Lands": "1.44320298",
    //   "Cropland/Natural Vegetation Mosaics": "10.18389199",
    //   "Water Bodies": "12.55819367"
    // }
    // data.push(d)
    // this.data = data
    
    this.complte_TypeList = this.TypeList.map(() => 0);
      
  },
  computed: {
    // 使用计算属性将store中的状态绑定到组件的数据属性
    projectNameState() {
        return this.formProjectItem.projectName;
    },
    
  },
  data() {
    const validateProjectName = (rule, value, callback) => {
      if (value) {
        if (!value.match(/^[\u4E00-\u9FA5A-Za-z0-9_]+?$/)) {
          callback(new Error('Special characters are not allowed'))
        } else if (value.length > 16) {
          callback(new Error('Project name must be shorter than 16 characters'))
        } else {
          callback()
        }
      }
    };
    const validateStreamValueCell = (rule, value, callback) => {
      if (!value.match(/^\+?[1-9][0-9]*$/)) {
        callback(new Error('Enter a positive integer'))
      } else {
        callback()
      }
    };
    const validateStreamValueArea = (rule, value, callback) => {
      // if (!value.match(/^[0-9]+(\.[0-9]{1,6})?$/)) {
      if (!value.match(/^(([1-9]\d{0,6})|0)(\.\d{0,5})?$/)) {
        callback(new Error('Threshold must be greater than zero, with at most 5 decimal places'))
      } else {
        callback()
      }
    };
    return {

      apiBaseUrl: process.env.VUE_APP_BASE_API, // 与 axios 相同，走同源 /api，避免 HTTPS 页面请求 HTTP
      uploadLoading1: {},
      uploadLoading: {},
      poiUploading: false,

      clickEuRadius: false,
      clickFpRadius: false,
      tableloading2: false,
      polldataState: false,
      activeKey:1,
      variables:{
        // 'Landuse': this.Landuse,
        // 'SoilType': this.SoilType,
        // 'Elevation': this.Topographical
      },

      columns: [],
      data: [],

      complte_TypeList: [],
      complte_watershedList:[],
      viewingBasin: {},
      basinViewBounds: {},
      data_f: [],
      _reportRows: {},

      basinRespons: false,
      extracting: false,
      reportReady: false,
      complteAttributes: false,
      // [修改说明] 记录 Extract 轮询定时器，重复点击时先清理，避免重复列/重复请求
      _extractTimer1: null,
      _extractPollData: null,
      _attrWaitPoll: null,
      _viewTablePoll: null,
      _viewTablePoll1: null,
      
      selectedFile: null,
      streamValue: 30,
      selectSubOutletsSwitch: false,
      subBasinOutletColumns: [
        {
          type: 'index',
          width: 45,
          height: 10,
          align: 'center'
        },
        {
          title: 'Lon',
          key: 'lon',
          height: 20,
        },
        {
          title: 'Lat',
          key: 'lat',
          height: 20,
        },
        {
          title: 'Action',
          slot: 'action',
          width: 100,
          align: 'center',
          height: 20,
        }
      ],
      riverShowTemp: false,
      formProjectItem: {
        projectName: 'test1_river',
        // projectName:'',
      },
      namedProjectBtnStatus: false,
      ruleProject: {
        projectName: [
          { required: true, message: 'Project name is required', trigger: 'change' },
          { type: 'string', validator: validateProjectName, trigger: 'change' }
        ]
      },
      createProjectStatus: 'modelSetting',
      isProjectNameVaild: false,
      ///////
      mapCM: null,
      drawingLayerGroup: null,//绘画图层组
      drawingBasinLayerGroup: null,//流域图层组
      drawingSubBasinLayerGroup: null,//子流域图层组
      streamLayerGroup: null,//河网图层组
      HLULayerGroup: null,//HLU图层组
      HLUlayer: null,

      subBasinOutletLayerStatus: false,

      basinScopeType: 'basinScopeFromSystem',
      basinCkb: false,
      levelSelect: 7,
      runSubBasinLoading: false,
      HLUDivisionLoading: false,
      levelLayerList: [],
      basinLayer: null,
      querySwitch: false,
      basinScopeSelectSystem: false,
      completeBasinScopeSelection: false,
      completeRunSubBasin: false,
      completeHLUDivision: false,
      basinScopeSelectLoadingStatus: false,
      completeStreamNetValueCommit: false,
      StreamNetValueCommitLoading: false,
      spinShow: false,
      DEMDataSize: 90,
      formStreamNetworkValue: {
        streamValueArea: '1.62',
        streamValueCell: '200',
      },
      HANDNum: 5,
      subareaType: null,
      selectLake: false,
      ruleStreamNetwork: {
        streamValueCell: [
          { required: true, message: 'Stream threshold is required', trigger: 'blur' },
          // {type:'number',pattern:/^\+?[1-9][0-9]*$/,message:'Enter a positive integer', trigger: 'blur',} //transform(value) {return Number(value);}
          { type: 'number', validator: validateStreamValueCell, trigger: 'blur', }
        ],
        streamValueArea: [
          { required: true, message: 'Stream threshold is required', trigger: 'blur' },
          // {type:'number', pattern:/^[0-9]+(\.[0-9]{1,3})?$/,message:'阈值应大于零', trigger: 'blur' }
          { type: 'number', validator: validateStreamValueArea, trigger: 'blur', }
        ]
      },
      outletType: 'outletFromSystemMapDraw',
      outletDrawSwitch: false,
      outletGeoJson: null,
      outletlon: null,
      outletlat: null,
      uploadList: [],
      outletMaxLength: 4,
      uploadMaxLength: 1,
      loadingStatus: false,
      outletOnMap: false,
      basinOutletSelectLoadingStatus: false,
      subbasinDelineationStatus: 'modelSetting',
      upstreamByClickSwitch: false,
      ucpLayer: null,//临时标记选取的上游流域范围点的图层。ucp:upstream-click-point
      subBasinOutletLayerGroup: null,//子流域出口图层组

      isSoilMapSelect: true,
      isLanduseMapSelect: true,
      isSlopeSelect: true,
      soilMapSelect: 'ChinaSoilType1km',
      soilMapDataType: 'soilMapFromSystem',
      soilParaSelect: '',
      landuseMapList: this.$store.getters.landuseMapList,
      overlayRangeList: this.$store.getters.overlayRangeList,
      landuseMapSelect: 'MODIS',
      soilOverlayRangeSelect: 'all',
      landuseOverlayRangeSelect: 'all',
      slopeOverlayRangeSelect: 'all',
      landuseDataType: 'landuseFromSystem',
      simulationUnitDelineationStatus: 'modelSetting',


      climatePreprocessStatus: 'modelSetting',
      climateOptions: {
        //设置可选的时间范围。在CMFD数据集的时间范围
        disabledDate(date) {
          let CMFDData = new Date('2018-12-30 10:30:00').getTime()
          let timeDiff = Date.now() - CMFDData
          return date && date.valueOf() > Date.now() - timeDiff;
        }
      },

      obsDataTypeSelect: [],
      obsDataTypeSelectSystem: [],
      obsDataTypeLocal: {
        name: '',
      },
      obsDataResource: [],
      obsFromSystem: 'obsFromSystem',
      obsFromLocal: 'obsFromLocal',
      observedUploadList: [],
      observedLoadingStatus: false,
      downloadObserverdExampleLoadingStatus: false,
      observedPreprocessStatus: 'modelSetting',
      // 
      preprocessToMongoDB: false,
      basinScopeTypeDes: '',
      outletTypeDes: '',
      soilMapDataTypeDes: '',
      soilParaDataTypeDes: '',
      landuseDataTypeDes: '',
      rainDataTypeDes: '',
      meteoDataTypeDes: '',
      submitProjectDetailStatus: false,
      dropProjectDetailStatus: false,

      TypeList: [
          // "Landuse",
          // "Soil",
          // "Geological",
          // "NDVI",
          // "Porosity",
          // "Topographical",
          "Elevation",
          "Slope",
          "Area"
      ],
      oldTypeList:[],
      typeSelect: "",
      uploaddata:{
          projectName:'',
          username:'',
          tiftype:''
      },
      projectName:'test1_river',
      username: '',
      tempStreamLayerGroup: [],


      // 数据管理表格
      tablecolumns1: [
          {
              title: 'Factor',
              width: 105,
              key: 'Factor',
              className: 'factor-cell',
              render: (h, params) => h('span', params.row.Factor === 'dem' ? 'DEM' : params.row.Factor)
          },
          {
              title: 'Source',
              minWidth: 350,
              slot: 'source',
              key: 'Source',
          },
          {
              title: 'Action',
              slot: 'action',
              width: 120,
              key: 'Source',
          },
      ],
      tabledata1: [
          {
            Factor: "dem",
          },
      ],

      // 数据管理表格
      tablecolumns: [
          {
              type: 'selection',
              width: 60,
              align: 'center'
          },
          {
              title: 'Factor',
              width: 150,
              key: 'Factor',
              className: 'factor-cell'
          },
          {
              title: 'Source',
              minWidth: 280,
              slot: 'source',
              key: 'Source',
          },
          {
              title: 'Action',
              slot: 'action',
              width: 115,
              key: 'Source',
          },
      ],

      tabledata: [
          {
            Factor: 'Landuse'
          },
          {
            Factor: 'Soiltype'
          },
          {
            Factor: 'Soil Properties'
          },
          {
            Factor: 'Geological'
          },
          {
            Factor: 'Climate'
          },
          {
            Factor: 'Permafrost'
          },
          {
            Factor: 'Glacier'
          },
          {
            Factor: 'NDVI'
          },
          {
            Factor: 'LAI'
          },
          {
            Factor: 'EVI'
          },
          {
            Factor: 'ET'
          },
          {
            Factor: 'NPP'
          },
          {
            Factor: 'GPP'
          },
          {
            Factor: 'Porosity'
          },
          {
            Factor: 'Subsurface Permeability'
          },
          {
            Factor: 'Population Count'
          },
          {
            Factor: 'Population Density'
          },
          {
            Factor: 'Road Density'
          },
          {
            Factor: 'Nighttime Lights 2013'
          },
          {
            Factor: 'Human Footprint 2009'
          },
          {
            Factor: 'Per Capita GDP 2015'
          },
          {
            Factor: 'Total GDP 2015'
          },
          {
            Factor: 'HDI 2009'
          },
      ],

      sourcedata1:{
        "dem":[
          "MERIT DEM"
        ],
      },

      sourcedata:{
        "Landuse":[
          "MODIS"
        ],
        "Soiltype":[
          "HWSD v2.0"
        ],
        "Soil Properties":[
          "SoilGrids"
        ],
        "Geological":[
          "GLiM"
        ],
        "Climate":
        [
          "ERA5"
        ],
        "Permafrost":
        [
          "ESA"
        ],
        "Glacier":
        [
          "RGI v7"
        ],
        "NDVI":[
          "MODIS"
        ],
        "LAI":[
          "MODIS"
        ],
        "EVI":[
          "MODIS"
        ],
        "ET":[
          "MODIS"
        ],
        "NPP":[
          "MODIS"
        ],
        "GPP":[
          "MODIS"
        ],
        "Porosity":[
          "GLHYMPS"
        ],
        "Subsurface Permeability":[
          "GLHYMPS"
        ],
        "Population Count":[
          "GPW4"
        ],
        "Population Density":[
          "GPW4"
        ],
        "Road Density":[
          "GRIP v4"
        ],
        "Nighttime Lights 2013":[
          "DMSP-OLS Nighttime Lights v4"
        ],
        "Human Footprint 2009":[
          "Human Footprint v2"
        ],
        "Per Capita GDP 2015":[
          "GDP PPP v2"
        ],
        "Total GDP 2015":[
          "GDP PPP v2"
        ],
        "HDI 2009":[
          "HDI v2"
        ],
      },
      sourceSelectdata:{
        "dem":"MERIT DEM",
        "Landuse":"MODIS",
        "Soiltype":"HWSD v2.0",
        "Soil Properties":"SoilGrids",
        "Geological":"GLiM",
        "Climate":"ERA5",
        "Permafrost":"ESA",
        "Glacier":"RGI v7",
        "NDVI":"MODIS",
        "LAI":"MODIS",
        "EVI":"MODIS",
        "ET":"MODIS",
        "NPP":"MODIS",
        "GPP":"MODIS",
        "Subsurface Permeability":"GLHYMPS",
        "Porosity":"GLHYMPS",
        "Population Count":"GPW4",
        "Population Density":"GPW4",
        "Road Density":"GRIP v4",
        "Nighttime Lights 2013":"DMSP-OLS Nighttime Lights v4",
        "Human Footprint 2009":"Human Footprint v2",
        "Per Capita GDP 2015":"GDP PPP v2",
        "Total GDP 2015":"GDP PPP v2",
        "HDI 2009":"HDI v2",
      },
      old_sourceSelectdata:{},
      globalsourcedata:{
        "dem":"MERIT DEM",
        "Landuse":"MODIS",
        "Soiltype":"HWSD v2.0",
        "Soil Properties":"SoilGrids",
        "Geological":"GLiM",
        "Climate":"ERA5",
        "Permafrost":"ESA",
        "Glacier":"RGI v7",
        "NDVI":"MODIS",
        "LAI":"MODIS",
        "EVI":"MODIS",
        "ET":"MODIS",
        "NPP":"MODIS",
        "GPP":"MODIS",
        "Subsurface Permeability":"GLHYMPS",
        "Porosity":"GLHYMPS",
        "Population Count":"GPW4",
        "Population Density":"GPW4",
        "Road Density":"GRIP v4",
        "Nighttime Lights 2013":"DMSP-OLS Nighttime Lights v4",
        "Human Footprint 2009":"Human Footprint v2",
        "Per Capita GDP 2015":"GDP PPP v2",
        "Total GDP 2015":"GDP PPP v2",
        "HDI 2009":"HDI v2",
      },

      chartDatas: {
        "Landuse":[],
        "Soiltype":[],
        "Geological":[],
      },
      chartData: {
        "Landuse":[],
        "Soiltype":[],
        "Geological":[],
      },
      textDatas: {
        "Soil Properties":[],
        "Climate":[],
        "Permafrost":[],
        "Glacier":[],
        "Porosity":[],
        "NDVI":[],
        "Elevation":[],
        "Slope":[],
        "Area":[],
        "NDVI":[],
        "LAI":[],
        "EVI":[],
        "ET":[],
        "NPP":[],
        "GPP":[],
        "Subsurface Permeability":[],
        "Population Count":[],
        "Population Density":[],
        "Road Density":[],
        "Nighttime Lights 2013":[],
        "Human Footprint 2009":[],
        "Per Capita GDP 2015":[],
        "Total GDP 2015":[],
        "HDI 2009":[],

      },
      textData: {
        "Soil Properties":"",
        "Climate":"",
        "Permafrost":"",
        "Glacier":"",
        "Porosity":"",
        "NDVI":"",
        "Elevation":"",
        "Slope":"",
        "Area":"",
        "NDVI":"",
        "LAI":"",
        "EVI":"",
        "ET":"",
        "NPP":"",
        "GPP":"",
        "Subsurface Permeability":"",
        "Population Count":"",
        "Population Density":"",
        "Road Density":"",
        "Nighttime Lights 2013":"",
        "Human Footprint 2009":"",
        "Per Capita GDP 2015":"",
        "Total GDP 2015":"",
        "HDI 2009":"",
      },

      Landuse:[
        {
          title: 'Evergreen Needleleaf Forests(%)',
          key: 'Evergreen Needleleaf Forests',
          align: 'center',
          width: 100,
        },
        {
          title: 'Evergreen Broadleaf Forests',
          key: 'Evergreen Broadleaf Forests',
          align: 'center',
          width: 100,
        },{
          title: 'Deciduous Needleleaf Forests',
          key: 'Deciduous Needleleaf Forests',
          align: 'center',
          width: 100,
        },{
          title: 'Deciduous Broadleaf Forests',
          key: 'Deciduous Broadleaf Forests',
          align: 'center',
          width: 100,
        },{
          title: 'Mixed Forests',
          key: 'Mixed Forests',
          align: 'center',
          width: 100,
        },{
          title: 'Closed Shrublands',
          key: 'Closed Shrublands',
          align: 'center',
          width: 110,
        },{
          title: 'Open Shrublands',
          key: 'Open Shrublands',
          align: 'center',
          width: 100,
        },{
          title: 'Woody Savannas',
          key: 'Woody Savannas',
          align: 'center',
          width: 100,
        },{
          title: 'Savannas',
          key: 'Savannas',
          align: 'center',
          width: 100,
        },{
          title: 'Grasslands',
          key: 'Grasslands',
          align: 'center',
          width: 100,
        },{
          title: 'Permanent Wetlands',
          key: 'Permanent Wetlands',
          align: 'center',
          width: 100,
        },{
          title: 'Croplands',
          key: 'Croplands',
          align: 'center',
          width: 100,
        },{
          title: 'Urban and Built-up Lands',
          key: 'Urban and Built-up Lands',
          align: 'center',
          width: 100,
        },{
          title: 'Cropland/Natural Vegetation Mosaics',
          key: 'Cropland/Natural Vegetation Mosaics',
          align: 'center',
          width: 100,
        },{
          title: 'Permanent Snow and Ice',
          key: 'Permanent Snow and Ice',
          align: 'center',
          width: 100,
        },{
          title: 'Barren',
          key: 'Barren',
          align: 'center',
          width: 100,
        },{
          title: 'Water Bodies',
          key: 'Water Bodies',
          align: 'center',
          width: 100,
        }
      ],
      Soiltype:[
        {
          title: 'Acrisols(%)',
          key: 'Acrisols',
          align: 'center',
          width: 70,
        },{
          title: 'Alisols',
          key: 'Alisols',
          align: 'center',
          width: 70,
        },{
          title: 'Andosols',
          key: 'Andosols',
          align: 'center',
          width: 70,
        },{
          title: 'Arenosols',
          key: 'Arenosols',
          align: 'center',
          width: 70,
        },{
          title: 'Anthrosols',
          key: 'Anthrosols',
          align: 'center',
          width: 70,
        },{
          title: 'Chernozems',
          key: 'Chernozems',
          align: 'center',
          width: 70,
        },{
          title: 'Calcisols',
          key: 'Calcisols',
          align: 'center',
          width: 70,
        },{
          title: 'Cambisols',
          key: 'Cambisols',
          align: 'center',
          width: 70,
        },{
          title: 'Cryosols',
          key: 'Cryosols',
          align: 'center',
          width: 70,
        },{
          title: 'Fluvisols',
          key: 'Fluvisols',
          align: 'center',
          width: 70,
        },{
          title: 'Ferralsols',
          key: 'Ferralsols',
          align: 'center',
          width: 70,
        },{
          title: 'Glaciers',
          key: 'Glaciers',
          align: 'center',
          width: 70,
        },{
          title: 'Gleysols',
          key: 'Gleysols',
          align: 'center',
          width: 70,
        },{
          title: 'Gypsisols',
          key: 'Gypsisols',
          align: 'center',
          width: 70,
        },{
          title: 'Histosols',
          key: 'Histosols',
          align: 'center',
          width: 70,
        },{
          title: 'Islands',
          key: 'Islands',
          align: 'center',
          width: 70,
        },{
          title: 'Kastanozems',
          key: 'Kastanozems',
          align: 'center',
          width: 75,
        },{
          title: 'Leptosols',
          key: 'Leptosols',
          align: 'center',
          width: 70,
        },{
          title: 'Luvisols',
          key: 'Luvisols',
          align: 'center',
          width: 70,
        },{
          title: 'Lixisols',
          key: 'Lixisols',
          align: 'center',
          width: 70,
        },{
          title: 'Nitisols',
          key: 'Nitisols',
          align: 'center',
          width: 70,
        },{
          title: 'Phaeozems',
          key: 'Phaeozems',
          align: 'center',
          width: 70,
        },{
          title: 'Planosols',
          key: 'Planosols',
          align: 'center',
          width: 70,
        },{
          title: 'Plinthosols',
          key: 'Plinthosols',
          align: 'center',
          width: 70,
        },
        {
          title: 'Podzols',
          key: 'Podzols',
          align: 'center',
          width: 70,
        },{
          title: 'Regosols',
          key: 'Regosols',
          align: 'center',
          width: 70,
        },{
          title: 'Retisols',
          key: 'Retisols',
          align: 'center',
          width: 70,
        },{
          title: 'Solonchaks',
          key: 'Solonchaks',
          align: 'center',
          width: 70,
        },{
          title: 'Solonetz',
          key: 'Solonetz',
          align: 'center',
          width: 70,
        },{
          title: 'Stagnosols',
          key: 'Stagnosols',
          align: 'center',
          width: 70,
        },{
          title: 'Technosols',
          key: 'Technosols',
          align: 'center',
          width: 70,
        },{
          title: 'Umbrisols',
          key: 'Umbrisols',
          align: 'center',
          width: 70,
        },{
          title: 'Vertisols',
          key: 'Vertisols',
          align: 'center',
          width: 70,
        },{
          title: 'Open Water',
          key: 'Open Water',
          align: 'center',
          width: 70,
        },{
          title: 'No Data',
          key: 'No Data',
          align: 'center',
          width: 70,
        }
      ],
      Soil_Properties:[
        {
          title: 'bdod_0-5cm_max(cg/cm3)',
          key: 'bdod_0-5cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'bdod_0-5cm_min',
          key: 'bdod_0-5cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'bdod_0-5cm_mean',
          key: 'bdod_0-5cm_mean',
          align: 'center',
          width: 100,
        },

        {
          title: 'bdod_5-15cm_max',
          key: 'bdod_5-15cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'bdod_5-15cm_min',
          key: 'bdod_5-15cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'bdod_5-15cm_mean',
          key: 'bdod_5-15cm_mean',
          align: 'center',
          width: 100,
        },

        {
          title: 'bdod_15-30cm_max',
          key: 'bdod_15-30cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'bdod_15-30cm_min',
          key: 'bdod_15-30cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'bdod_15-30cm_mean',
          key: 'bdod_15-30cm_mean',
          align: 'center',
          width: 100,
        },

        {
          title: 'bdod_30-60cm_max',
          key: 'bdod_30-60cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'bdod_30-60cm_min',
          key: 'bdod_30-60cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'bdod_30-60cm_mean',
          key: 'bdod_30-60cm_mean',
          align: 'center',
          width: 100,
        },

        {
          title: 'bdod_60-100cm_max',
          key: 'bdod_60-100cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'bdod_60-100cm_min',
          key: 'bdod_60-100cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'bdod_60-100cm_mean',
          key: 'bdod_60-100cm_mean',
          align: 'center',
          width: 100,
        },

        {
          title: 'bdod_100-200cm_max',
          key: 'bdod_100-200cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'bdod_100-200cm_min',
          key: 'bdod_100-200cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'bdod_100-200cm_mean',
          key: 'bdod_100-200cm_mean',
          align: 'center',
          width: 100,
        },
        
        {
          title: 'cfvo_0-5cm_max(Per10000)',
          key: 'cfvo_0-5cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'cfvo_0-5cm_min',
          key: 'cfvo_0-5cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'cfvo_0-5cm_mean',
          key: 'cfvo_0-5cm_mean',
          align: 'center',
          width: 100,
        },

        {
          title: 'cfvo_5-15cm_max',
          key: 'cfvo_5-15cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'cfvo_5-15cm_min',
          key: 'cfvo_5-15cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'cfvo_5-15cm_mean',
          key: 'cfvo_5-15cm_mean',
          align: 'center',
          width: 100,
        },

        {
          title: 'cfvo_15-30cm_max',
          key: 'cfvo_15-30cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'cfvo_15-30cm_min',
          key: 'cfvo_15-30cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'cfvo_15-30cm_mean',
          key: 'cfvo_15-30cm_mean',
          align: 'center',
          width: 100,
        },

        {
          title: 'cfvo_30-60cm_max',
          key: 'cfvo_30-60cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'cfvo_30-60cm_min',
          key: 'cfvo_30-60cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'cfvo_30-60cm_mean',
          key: 'cfvo_30-60cm_mean',
          align: 'center',
          width: 100,
        },

        {
          title: 'cfvo_60-100cm_max',
          key: 'cfvo_60-100cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'cfvo_60-100cm_min',
          key: 'cfvo_60-100cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'cfvo_60-100cm_mean',
          key: 'cfvo_60-100cm_mean',
          align: 'center',
          width: 100,
        },

        {
          title: 'cfvo_100-200cm_max',
          key: 'cfvo_100-200cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'cfvo_100-200cm_min',
          key: 'cfvo_100-200cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'cfvo_100-200cm_mean',
          key: 'cfvo_100-200cm_mean',
          align: 'center',
          width: 100,
        },
        
        {
          title: 'clay_0-5cm_max(g/kg)',
          key: 'clay_0-5cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'clay_0-5cm_min',
          key: 'clay_0-5cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'clay_0-5cm_mean',
          key: 'clay_0-5cm_mean',
          align: 'center',
          width: 100,
        },
        
        {
          title: 'clay_5-15cm_max',
          key: 'clay_5-15cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'clay_5-15cm_min',
          key: 'clay_5-15cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'clay_5-15cm_mean',
          key: 'clay_5-15cm_mean',
          align: 'center',
          width: 100,
        },

        {
          title: 'clay_15-30cm_max',
          key: 'clay_15-30cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'clay_15-30cm_min',
          key: 'clay_15-30cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'clay_15-30cm_mean',
          key: 'clay_15-30cm_mean',
          align: 'center',
          width: 100,
        },

        {
          title: 'clay_30-60cm_max',
          key: 'clay_30-60cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'clay_30-60cm_min',
          key: 'clay_30-60cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'clay_30-60cm_mean',
          key: 'clay_30-60cm_mean',
          align: 'center',
          width: 100,
        },

        {
          title: 'clay_60-100cm_max',
          key: 'clay_60-100cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'clay_60-100cm_min',
          key: 'clay_60-100cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'clay_60-100cm_mean',
          key: 'clay_60-100cm_mean',
          align: 'center',
          width: 100,
        },

        {
          title: 'clay_100-200cm_max',
          key: 'clay_100-200cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'clay_100-200cm_min',
          key: 'clay_100-200cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'clay_100-200cm_mean',
          key: 'clay_100-200cm_mean',
          align: 'center',
          width: 100,
        },
        
        {
          title: 'sand_0-5cm_max(g/kg)',
          key: 'sand_0-5cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'sand_0-5cm_min',
          key: 'sand_0-5cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'sand_0-5cm_mean',
          key: 'sand_0-5cm_mean',
          align: 'center',
          width: 100,
        },

        {
          title: 'sand_5-15cm_max',
          key: 'sand_5-15cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'sand_5-15cm_min',
          key: 'sand_5-15cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'sand_5-15cm_mean',
          key: 'sand_5-15cm_mean',
          align: 'center',
          width: 100,
        },

        {
          title: 'sand_15-30cm_max',
          key: 'sand_15-30cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'sand_15-30cm_min',
          key: 'sand_15-30cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'sand_15-30cm_mean',
          key: 'sand_15-30cm_mean',
          align: 'center',
          width: 100,
        },

        {
          title: 'sand_30-60cm_max',
          key: 'sand_30-60cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'sand_30-60cm_min',
          key: 'sand_30-60cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'sand_30-60cm_mean',
          key: 'sand_30-60cm_mean',
          align: 'center',
          width: 100,
        },

        {
          title: 'sand_60-100cm_max',
          key: 'sand_60-100cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'sand_60-100cm_min',
          key: 'sand_60-100cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'sand_60-100cm_mean',
          key: 'sand_60-100cm_mean',
          align: 'center',
          width: 100,
        },

        {
          title: 'sand_100-200cm_max',
          key: 'sand_100-200cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'sand_100-200cm_min',
          key: 'sand_100-200cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'sand_100-200cm_mean',
          key: 'sand_100-200cm_mean',
          align: 'center',
          width: 100,
        },
        
        {
          title: 'silt_0-5cm_max(g/kg)',
          key: 'silt_0-5cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'silt_0-5cm_min',
          key: 'silt_0-5cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'silt_0-5cm_mean',
          key: 'silt_0-5cm_mean',
          align: 'center',
          width: 100,
        },

        {
          title: 'silt_5-15cm_max',
          key: 'silt_5-15cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'silt_5-15cm_min',
          key: 'silt_5-15cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'silt_5-15cm_mean',
          key: 'silt_5-15cm_mean',
          align: 'center',
          width: 100,
        },

        {
          title: 'silt_15-30cm_max',
          key: 'silt_15-30cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'silt_15-30cm_min',
          key: 'silt_15-30cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'silt_15-30cm_mean',
          key: 'silt_15-30cm_mean',
          align: 'center',
          width: 100,
        },

        {
          title: 'silt_30-60cm_max',
          key: 'silt_30-60cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'silt_30-60cm_min',
          key: 'silt_30-60cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'silt_30-60cm_mean',
          key: 'silt_30-60cm_mean',
          align: 'center',
          width: 100,
        },

        {
          title: 'silt_60-100cm_max',
          key: 'silt_60-100cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'silt_60-100cm_min',
          key: 'silt_60-100cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'silt_60-100cm_mean',
          key: 'silt_60-100cm_mean',
          align: 'center',
          width: 100,
        },

        {
          title: 'silt_100-200cm_max',
          key: 'silt_100-200cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'silt_100-200cm_min',
          key: 'silt_100-200cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'silt_100-200cm_mean',
          key: 'silt_100-200cm_mean',
          align: 'center',
          width: 100,
        },
        
        {
          title: 'soc_0-5cm_max(g/kg)',
          key: 'soc_0-5cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'soc_0-5cm_min',
          key: 'soc_0-5cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'soc_0-5cm_mean',
          key: 'soc_0-5cm_mean',
          align: 'center',
          width: 100,
        },

        {
          title: 'soc_5-15cm_max',
          key: 'soc_5-15cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'soc_5-15cm_min',
          key: 'soc_5-15cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'soc_5-15cm_mean',
          key: 'soc_5-15cm_mean',
          align: 'center',
          width: 100,
        },

        {
          title: 'soc_15-30cm_max',
          key: 'soc_15-30cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'soc_15-30cm_min',
          key: 'soc_15-30cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'soc_15-30cm_mean',
          key: 'soc_15-30cm_mean',
          align: 'center',
          width: 100,
        },

        {
          title: 'soc_30-60cm_max',
          key: 'soc_30-60cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'soc_30-60cm_min',
          key: 'soc_30-60cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'soc_30-60cm_mean',
          key: 'soc_30-60cm_mean',
          align: 'center',
          width: 100,
        },

        {
          title: 'soc_60-100cm_max',
          key: 'soc_60-100cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'soc_60-100cm_min',
          key: 'soc_60-100cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'soc_60-100cm_mean',
          key: 'soc_60-100cm_mean',
          align: 'center',
          width: 100,
        },

        {
          title: 'soc_100-200cm_max',
          key: 'soc_100-200cm_max',
          align: 'center',
          width: 100,
        },{
          title: 'soc_100-200cm_min',
          key: 'soc_100-200cm_min',
          align: 'center',
          width: 100,
        },{
          title: 'soc_100-200cm_mean',
          key: 'soc_100-200cm_mean',
          align: 'center',
          width: 100,
        },

      ],
      Topographical:[
        {
          title: 'Elevation_max(m)',
          key: 'Elevation_max',
          align: 'center',
          width: 100,
        },
        {
          title: 'Elevation_min',
          key: 'Elevation_min',
          align: 'center',
          width: 100,
        },
        {
          title: 'Elevation_mean',
          key: 'Elevation_mean',
          align: 'center',
          width: 100,
        },
        {
          title: 'Slope_max(radians)',
          key: 'Slope_max',
          align: 'center',
          width: 100,
        },
        {
          title: 'Slope_min',
          key: 'Slope_min',
          align: 'center',
          width: 100,
        },
        {
          title: 'Slope_mean',
          key: 'Slope_mean',
          align: 'center',
          width: 100,
        },
        {
          title: 'Area(km2)',
          key: 'Area',
          align: 'center',
          width: 70,
        },
      ],
      Geological:[
        {
          title: 'Intermediate Volcanic Rocks(%)',
          key: 'Intermediate Volcanic Rocks',
          align: 'center',
          width: 100,
        },{
          title: 'Basic Volcanic Rocks',
          key: 'Basic Volcanic Rocks',
          align: 'center',
          width: 100,
        },{
          title: 'Acid Plutonic Rocks',
          key: 'Acid Plutonic Rocks',
          align: 'center',
          width: 100,
        },{
          title: 'Metamorphic Rocks',
          key: 'Metamorphic Rocks',
          align: 'center',
          width: 100,
        },{
          title: 'Unconsolidated Sediments',
          key: 'Unconsolidated Sediments',
          align: 'center',
          width: 100,
        },{
          title: 'Siliciclastic Sedimentary Rocks',
          key: 'Siliciclastic Sedimentary Rocks',
          align: 'center',
          width: 100,
        },{
          title: 'Basic Plutonic Rocks',
          key: 'Basic Plutonic Rocks',
          align: 'center',
          width: 100,
        },{
          title: 'Intermediate Plutonic Rocks',
          key: 'Intermediate Plutonic Rocks',
          align: 'center',
          width: 100,
        },{
          title: 'Mixed Sedimentary Rocks',
          key: 'Mixed Sedimentary Rocks',
          align: 'center',
          width: 100,
        },{
          title: 'Water Bodies',
          key: 'Water Bodies',
          align: 'center',
          width: 100,
        },{
          title: 'Pyroclastic',
          key: 'Pyroclastic',
          align: 'center',
          width: 100,
        },{
          title: 'Carbonate Sedimentary Rocks',
          key: 'Carbonate Sedimentary Rocks',
          align: 'center',
          width: 100,
        },{
          title: 'Acid Volcanic Rocks',
          key: 'Acid Volcanic Rocks',
          align: 'center',
          width: 100,
        },{
          title: 'Evaporites',
          key: 'Evaporites',
          align: 'center',
          width: 100,
        },{
          title: 'Ice and Glaciers',
          key: 'Ice and Glaciers',
          align: 'center',
          width: 100,
        },{
          title: 'No Data',
          key: 'No Data',
          align: 'center',
          width: 100,
        }
      ],
      Climate:[
        {
          title: 'Dewpoint 2m Temperature_max(K)',
          key: 'dewpoint_2m_temperature_max',
          align: 'center',
          width: 100,
        },
        {
          title: 'Dewpoint 2m Temperature_mean',
          key: 'dewpoint_2m_temperature_mean',
          align: 'center',
          width: 100,
        },
        {
          title: 'Dewpoint 2m Temperature_min',
          key: 'dewpoint_2m_temperature_min',
          align: 'center',
          width: 100,
        },
        {
          title: 'Mean 2m Air Temperature_max(K)',
          key: 'mean_2m_air_temperature_max',
          align: 'center',
          width: 100,
        },
        {
          title: 'Mean 2m Air Temperature_mean',
          key: 'mean_2m_air_temperature_mean',
          align: 'center',
          width: 100,
        },
        {
          title: 'Mean 2m Air Temperature_min',
          key: 'mean_2m_air_temperature_min',
          align: 'center',
          width: 100,
        },
        {
          title: 'Wind_U_10m_max(m/s)',
          key: 'wind_u_10m_max',
          align: 'center',
          width: 100,
        },
        {
          title: 'Wind_U_10m_mean',
          key: 'wind_u_10m_mean',
          align: 'center',
          width: 100,
        },
        {
          title: 'Wind_U_10m_min',
          key: 'wind_u_10m_min',
          align: 'center',
          width: 100,
        },
        {
          title: 'Wind_V_10m_max(m/s)',
          key: 'wind_v_10m_max',
          align: 'center',
          width: 100,
        },
        {
          title: 'Wind_V_10m_mean',
          key: 'wind_v_10m_mean',
          align: 'center',
          width: 100,
        },
        {
          title: 'Wind_V_10m_min',
          key: 'wind_v_10m_min',
          align: 'center',
          width: 100,
        },
        {
          title: 'Wind_10m_max(m/s)',
          key: 'wind_10m_max',
          align: 'center',
          width: 100,
        },
        {
          title: 'Wind_10m_mean',
          key: 'wind_10m_mean',
          align: 'center',
          width: 100,
        },
        {
          title: 'Wind_10m_min',
          key: 'wind_10m_min',
          align: 'center',
          width: 100,
        },
        {
          title: 'Max 2m Air Temperature_max(K)',
          key: 'max_2m_air_temperature_max',
          align: 'center',
          width: 100,
        },
        {
          title: 'Max 2m Air Temperature_mean',
          key: 'max_2m_air_temperature_mean',
          align: 'center',
          width: 100,
        },
        {
          title: 'Max 2m Air Temperature_min',
          key: 'max_2m_air_temperature_min',
          align: 'center',
          width: 100,
        },
        {
          title: 'Min 2m Air Temperature_max(K)',
          key: 'min_2m_air_temperature_max',
          align: 'center',
          width: 100,
        },
        {
          title: 'Min 2m Air Temperature_mean',
          key: 'min_2m_air_temperature_mean',
          align: 'center',
          width: 100,
        },
        {
          title: 'Min 2m Air Temperature_min',
          key: 'min_2m_air_temperature_min',
          align: 'center',
          width: 100,
        },
        {
          title: 'Total Precipitation_max(m)',
          key: 'total_precipitation_max',
          align: 'center',
          width: 100,
        },
        {
          title: 'Total Precipitation_mean',
          key: 'total_precipitation_mean',
          align: 'center',
          width: 100,
        },
        {
          title: 'Total Precipitation_min',
          key: 'total_precipitation_min',
          align: 'center',
          width: 100,
        },
        {
          title: 'Surface Pressure_max(Pa)',
          key: 'surface_pressure_max',
          align: 'center',
          width: 100,
        },
        {
          title: 'Surface Pressure_mean',
          key: 'surface_pressure_mean',
          align: 'center',
          width: 100,
        },
        {
          title: 'Surface Pressure_min',
          key: 'surface_pressure_min',
          align: 'center',
          width: 100,
        },
        {
          title: 'Mean Sea Level Pressure_max(Pa)',
          key: 'mean_sea_level_pressure_max',
          align: 'center',
          width: 100,
        },
        {
          title: 'Mean Sea Level Pressure_mean',
          key: 'mean_sea_level_pressure_mean',
          align: 'center',
          width: 100,
        },
        {
          title: 'Mean Sea Level Pressure_min',
          key: 'mean_sea_level_pressure_min',
          align: 'center',
          width: 100,
        },
      ],
      Permafrost:[
        {
          title: 'Permafrost Area(m2)',
          key: 'permafrost_area_m2',
          align: 'center',
          width: 100,
        },
        {
          title: 'Permafrost Area(%)',
          key: 'permafrost_area_%',
          align: 'center',
          width: 100,
        },
        {
          title: 'Active Layer_mean(m)',
          key: 'active_layer_mean',
          align: 'center',
          width: 100,
        },
        {
          title: 'Active Layer_max',
          key: 'active_layer_max',
          align: 'center',
          width: 100,
        },
        {
          title: 'Active Layer_min',
          key: 'active_layer_min',
          align: 'center',
          width: 100,
        },
      ],
      Glacier:[
        {
          title: 'Glacier Area(m2)',
          key: 'glacier_area_m2',
          align: 'center',
          width: 100,
        },
        {
          title: 'Glacier Area(%)',
          key: 'glacier_area_%',
          align: 'center',
          width: 100,
        },
      ],
      NDVI:[
        {
          title: 'NDVI_max',
          key: 'NDVI_max',
          align: 'center',
          width: 100,
        },{
          title: 'NDVI_min',
          key: 'NDVI_min',
          align: 'center',
          width: 100,
        },{
          title: 'NDVI_mean',
          key: 'NDVI_mean',
          align: 'center',
          width: 100,
        },
      ],
      LAI:[
        {
          title: 'LAI_max',
          key: 'LAI_max',
          align: 'center',
          width: 70,
        },{
          title: 'LAI_min',
          key: 'LAI_min',
          align: 'center',
          width: 70,
        },{
          title: 'LAI_mean',
          key: 'LAI_mean',
          align: 'center',
          width: 70,
        },
      ],
      ET:[
        {
          title: 'ET_max(kg/m2/8day)',
          key: 'ET_max',
          align: 'center',
          width: 70,
        },{
          title: 'ET_min',
          key: 'ET_min',
          align: 'center',
          width: 70,
        },{
          title: 'ET_mean',
          key: 'ET_mean',
          align: 'center',
          width: 70,
        },
      ],
      EVI:[
        {
          title: 'EVI_max',
          key: 'EVI_max',
          align: 'center',
          width: 70,
        },{
          title: 'EVI_min',
          key: 'EVI_min',
          align: 'center',
          width: 70,
        },{
          title: 'EVI_mean',
          key: 'EVI_mean',
          align: 'center',
          width: 70,
        },
      ],
      GPP:[
        {
          title: 'GPP_max(kg*C/m2)',
          key: 'GPP_max',
          align: 'center',
          width: 70,
        },{
          title: 'GPP_min',
          key: 'GPP_min',
          align: 'center',
          width: 70,
        },{
          title: 'GPP_mean',
          key: 'GPP_mean',
          align: 'center',
          width: 70,
        },
      ],
      NPP:[
        {
          title: 'NPP_max(kg*C/m2)',
          key: 'NPP_max',
          align: 'center',
          width: 70,
        },{
          title: 'NPP_min',
          key: 'NPP_min',
          align: 'center',
          width: 70,
        },{
          title: 'NPP_mean',
          key: 'NPP_mean',
          align: 'center',
          width: 70,
        },
      ],
      Porosity:[
        {
          title: 'Porosity_max',
          key: 'Porosity_max',
          align: 'center',
          width: 100,
        },{
          title: 'Porosity_min',
          key: 'Porosity_min',
          align: 'center',
          width: 100,
        },{
          title: 'Porosity_mean',
          key: 'Porosity_mean',
          align: 'center',
          width: 100,
        },
      ],
      Subsurface_Permeability:[
        {
          title: 'Subsurface_Permeability_max(m2)',
          key: 'Subsurface Permeability_max',
          align: 'center',
          width: 100,
        },{
          title: 'Subsurface_Permeability_min',
          key: 'Subsurface Permeability_min',
          align: 'center',
          width: 100,
        },{
          title: 'Subsurface_Permeability_mean',
          key: 'Subsurface Permeability_mean',
          align: 'center',
          width: 100,
        },
      ],
      Population_Count:[
        {
          title: 'Population_Count_sum(people)',
          key: 'Population Count_sum',
          align: 'center',
          width: 100,
        },{
          title: 'Population_Count_max',
          key: 'Population Count_max',
          align: 'center',
          width: 100,
        },{
          title: 'Population_Count_min',
          key: 'Population Count_min',
          align: 'center',
          width: 100,
        },{
          title: 'Population_Count_mean',
          key: 'Population Count_mean',
          align: 'center',
          width: 100,
        },
      ],
      Population_Density:[
        {
          title: 'Population_Density_max(people/km2)',
          key: 'Population Density_max',
          align: 'center',
          width: 100,
        },{
          title: 'Population_Density_min',
          key: 'Population Density_min',
          align: 'center',
          width: 100,
        },{
          title: 'Population_Density_mean',
          key: 'Population Density_mean',
          align: 'center',
          width: 100,
        },
      ],
      Road_Density:[
        {
          title: 'Road_Density_max(m/km2)',
          key: 'Road Density_max',
          align: 'center',
          width: 100,
        },{
          title: 'Road_Density_min',
          key: 'Road Density_min',
          align: 'center',
          width: 100,
        },{
          title: 'Road_Density_mean',
          key: 'Road Density_mean',
          align: 'center',
          width: 100,
        },
      ],
      Stable_Lights:[
        {
          title: 'Stable_Lights_sum',
          key: 'Nighttime Lights 2013_sum', // type + "_max"
          align: 'center',
          width: 100,
        },{
          title: 'Stable_Lights_max',
          key: 'Nighttime Lights 2013_max', // type + "_max"
          align: 'center',
          width: 100,
        },{
          title: 'Stable_Lights_min',
          key: 'Nighttime Lights 2013_min',
          align: 'center',
          width: 100,
        },{
          title: 'Stable_Lights_mean',
          key: 'Nighttime Lights 2013_mean',
          align: 'center',
          width: 100,
        },
      ],
      Human_Footprint:[
        {
          title: 'Human_Footprint_2009_sum',
          key: 'Human Footprint 2009_sum',
          align: 'center',
          width: 100,
        },{
          title: 'Human_Footprint_2009_max',
          key: 'Human Footprint 2009_max',
          align: 'center',
          width: 100,
        },{
          title: 'Human_Footprint_2009_min',
          key: 'Human Footprint 2009_min',
          align: 'center',
          width: 100,
        },{
          title: 'Human_Footprint_2009_mean',
          key: 'Human Footprint 2009_mean',
          align: 'center',
          width: 100,
        },
      ],
      Per_Capita_GDP:[
        {
          title: 'Per_Capita_GDP_2015_max(dollar/people)',
          key: 'Per Capita GDP 2015_max',
          align: 'center',
          width: 100,
        },{
          title: 'Per_Capita_GDP_2015_min',
          key: 'Per Capita GDP 2015_min',
          align: 'center',
          width: 100,
        },{
          title: 'Per_Capita_GDP_2015_mean',
          key: 'Per Capita GDP 2015_mean',
          align: 'center',
          width: 100,
        }
      ],
      Total_GDP:[
        {
          title: 'Total_GDP_sum(dollar)',
          key: 'Total GDP 2015_sum',
          align: 'center',
          width: 100,
        },{
          title: 'Total_GDP_max',
          key: 'Total GDP 2015_max',
          align: 'center',
          width: 100,
        },{
          title: 'Total_GDP_min',
          key: 'Total GDP 2015_min',
          align: 'center',
          width: 100,
        },{
          title: 'Total_GDP_mean',
          key: 'Total GDP 2015_mean',
          align: 'center',
          width: 100,
        },
      ],
      HDI:[
        {
          title: 'HDI_max',
          key: 'HDI 2009_max',
          align: 'center',
          width: 100,
        },{
          title: 'HDI_min',
          key: 'HDI 2009_min',
          align: 'center',
          width: 100,
        },{
          title: 'HDI_mean',
          key: 'HDI 2009_mean',
          align: 'center',
          width: 100,
        },
      ],

      selecttabledata: [], // 用于存储选中的数据
      selectPOISwitch: false,
      tableLoading: false,
      POIdata: [],
      oldPOIdata: [],
      mapCM: null,
      POILayers: null,
      pointSelect: "",
      POIcolumns: [
        {
            type: 'index',
            width: 60,
            align: 'center'
        },
        {
            title: 'Lon',
            key: 'lon',
            minWidth: 150
        },
        {
            title: 'Lat',
            key: 'lat',
            minWidth: 150
        },
        {
            title: 'Action',
            slot: 'action3',
            width: 240,
            align: 'center',
        }
      ],
      staticDataModal: false,
      basinType: 1,//1:流域上游，2：湖泊流域
      radius: 100,
      oldradius: 100,
      pointList: [],
    }
  },
  methods: {
    previousStep(){
      this.activeKey -= 1
      this.resizeStepTable()
    },
    nextStep(){
      this.activeKey += 1
      this.resizeStepTable()
    },
    resizeStepTable(){
      this.$nextTick(() => {
        if (this.activeKey == 2) {
          const basic = this.$refs.selection1
          const attrs = this.$refs.selection
          if (basic && typeof basic.handleResize === 'function') basic.handleResize()
          if (attrs && typeof attrs.handleResize === 'function') attrs.handleResize()
        }
        if (this.activeKey == 3) {
          const table = this.$refs.table
          if (table && typeof table.handleResize === 'function') table.handleResize()
        }
      })
    },
    handleFileChange(event) {
      this.selectedFile = event.target.files[0];
    },
    uploadFile() {
      if (this.selectedFile) {
        const formData = new FormData();
        formData.append('file', this.selectedFile);
        fetch('`${apiBaseUrl}/infboy/upload`', {
          method: 'POST',
          body: formData
        })
          .then(response => {
            const randomParam = Math.random();
            const randomParam2 = Math.random();
            const newURL2 = '`${apiBaseUrl}/infboy/downLandUseSta?rand=`' + randomParam + randomParam2;
            var downloadRandName2 = 'downloadLink' + randomParam2;
            downloadRandName2 = document.createElement('a');
            downloadRandName2.href = newURL2;
            //downloadRandName2.target = '_blank'; // 在新标签页中打开下载链接
            // 模拟点击下载链接
            downloadRandName2.click();
            console.log(response);
          })
          .catch(error => {
            console.error('Error:', error);
          });
      } else {
        alert('Please select a CSV file.');
      }
    },
    addCrossCursor() {
      this.$el.classList.add('cross-cursor');
    },
    removeCrossCursor() {
      this.$el.classList.remove('cross-cursor');
    },
    modalVisible(isVisible) {
      // console.log(isVisible);
      this.$emit('update:createModelShow', isVisible); //实现createModelShow的双向绑定
    },
    namedProject(name) {
      this.namedProjectBtnStatus = true;
      // 从sessionStorage获取数据
      this.$refs[name].validate((valid) => {
        if (valid) {
          this.isProjectNameVaild = true
          console.log(this.formProjectItem.projectName)
          this.$store.commit("SET_PROJECT_NAME", this.formProjectItem.projectName);
          this.$Notice.success({
            title: 'Project name saved',
            duration: 5
          });
          setTimeout(() => {
            this.namedProjectBtnStatus = false;
          }, 200);
        }
      })
    },
    createProject() {
      this.namedProject('formProjectItem')
      this.createProjectStatus = 'modelRunning';
      const username = sessionStorage.getItem('username');
      console.log(username)
      const projectName = this.projectName;
      console.log(projectName)
      if (this.isProjectNameVaild) {
        let params = new URLSearchParams();
        params.append("newProjectName", this.projectName);
        params.append("userName", username);
        request
          .post('/project/create', params)
          .then(res => {
            if (res.data.errCode == 200) {
              this.$Message.success({
                content: 'Project created successfully!',
                duration: 5
              });
              this.createProjectStatus = 'modelRunSuccessed';
              // this.$store.commit("SET_PROJECT_NAME", this.formProjectItem.projectName);
            } else {
              this.$Message.error({
                content: 'Project already exists. Please create a new one!',
                duration: 5,
              });
              this.formProjectItem.projectName = '';
              this.createProjectStatus = 'modelSetting';
              this.isProjectNameVaild = false;
            }
          })
          .catch(e => {
            console.log(e)
            this.$Message.error('Failed to create the project. Please try again!');
            this.createProjectStatus = 'modelSetting';
          });
      } else {
        this.$Message.error({
          content: 'Invalid project name. Please set it again!',
          duration: 5,
        });
        this.formProjectItem.projectName = '';
        this.createProjectStatus = 'modelSetting';
        this.isProjectNameVaild = true
      }
    },
    giveUpCurrentProject() {
      this.formProjectItem.projectName = ''
      this.createProjectStatus = 'modelSetting';
      //todo 后端编写删除当前项目文件
    },
    handleSubmitProject(name) {
      this.$refs[name].validate((valid) => {
        if (valid) {
          this.$Message.success('Success!');
        } else {
          this.$Message.error('Fail!');
        }
      })
    },
    initController() {
      //
      this.drawingLayerGroup = L.layerGroup([]);
      this.drawingLayerGroup.addTo(this.mapCM);
      //
      this.drawingBasinLayerGroup = L.layerGroup([]);
      this.drawingBasinLayerGroup.addTo(this.mapCM);
      //
      this.drawingSubBasinLayerGroup = L.layerGroup([]);
      this.drawingSubBasinLayerGroup.addTo(this.mapCM);
      //
      this.streamLayerGroup = L.layerGroup([]);
      this.streamLayerGroup.addTo(this.mapCM);
      //
      this.HLULayerGroup = L.layerGroup([]);
      this.HLULayerGroup.addTo(this.mapCM);
      //
      this.subBasinOutletLayerGroup = L.layerGroup([]);
      this.subBasinOutletLayerGroup.addTo(this.mapCM);


      var options = {
        position: "topright", // toolbar position, options are 'topleft', 'topright', 'bottomleft', 'bottomright'
        drawMarker: true, // adds button to draw markers
        drawCircleMarker: false,
        drawPolyline: false, // adds button to draw a polyline
        drawRectangle: false, // adds button to draw a rectangle
        drawPolygon: false, // adds button to draw a polygon
        drawCircle: false, // adds button to draw a cricle
        cutPolygon: false, // adds button to cut a hole in a polygon
        editMode: true, // adds button to toggle edit mode for all layers
        dragMode: false,
        removalMode: true // adds a button to remove layers
      };
      this.mapCM.pm.addControls(options);
    },
    listenDraw() {
      //地图点击监听
      this.mapCM.on('click', e => {
        if (this.selectPOISwitch) {
          var latlng = e.latlng;
          var lon = Number(Number(latlng['lng']).toFixed(6));
          var lat = Number(Number(latlng['lat']).toFixed(6));

          let newData = {}
          newData['lat'] = lat
          newData['lon'] = lon

          if(!this.POIdata.includes(newData)) {
              this.POIdata.push(newData)
              // this.$store.commit("SET_POI_LIST", this.data);
              this.poiMarker(lat, lon).addTo(this.POILayers)
          }
          if(this.pointSelect == "") {
              this.pointSelect = 1
              // this.$store.commit("SET_POI_SELECT", 1);
          }
          console.log(this.pointSelect)
        }
      });
      this.mapCM.on('contextmenu', e => {
        console.log("右击了")
        if (this.selectPOISwitch) {
          this.riverShowTemp = true;
          //改指针.
          eventBus.$emit("change-cursor-pointer");
          this.selectPOISwitch = false;
        }
      })
    },
    initLevelLabel() {
      for (var i = 2; i < 11; i++) {
        var item = {
          value: i,
          label: 'level ' + i
        }
        this.levelLayerList.push(item);
      }
    },
    addUpstreamClickPoint(type, lon, lat) {
      if (type == 'basinOutlet') {
        this.removeUpstreamClickPoint()
        this.ucpLayer = L.marker([lat, lon], {
          icon: new L.Icon({
            className: "rivermap-icon",
            iconUrl: require('../../assets/riverpoint.png'),
            iconSize: [24, 24],
            iconAnchor: [12, 24],
          })
        })
        this.mapCM.addLayer(this.ucpLayer);
        // this.drawingBasinLayerGroup.addLayer(this.ucpLayer);
        // var id = this.drawingBasinLayerGroup.getLayerId(this.ucpLayer);
        // console.log(id);
        //更新store.
        this.$store.commit("SET_BASINOUTLETLAYER_OBJECT", this.ucpLayer);
        //改图层父组件中图层的状态
        this.$emit("changeLayerStatus", "basinoutlet", true)
      } else if (type == 'subBasinOutlet') {
        var layer = L.marker([lat, lon], {
          icon: new L.Icon({
            className: "rivermap-icon",
            iconUrl: require('../../assets/subBasinOutlet.png'),
            iconSize: [24, 24],
            iconAnchor: [12, 24],
          })
        })

        this.subBasinOutletLayerGroup.addLayer(layer)
        this.$store.commit("SET_SUBBASINOUTLETLAYER_OBJECT", this.subBasinOutletLayerGroup);
        //改图层父组件中图层的状态.千万不能提交多次
        if (this.subBasinOutletLayerStatus == false)
          this.$emit("changeLayerStatus", "subbasinoutlet", true)
        this.subBasinOutletLayerStatus = true;
      }

    },
    removeUpstreamClickPoint() {
      if (this.ucpLayer !== null) {
        this.ucpLayer.remove();
      }
    },
    changeStandardBasinsLevel() {
      try {
        this.basinLayer.remove();
      } catch { }
      var level = this.levelSelect;
      this.basinLayer = L.tileLayer.wms((process.env.VUE_APP_GEOSERVER_BASE_URL || '') + '/geoserver/Basin_shp/wms', {
        layers: 'Asia_level_0' + level,
        format: 'image/png',
        transparent: true,
        noWarp: true
      }).addTo(this.mapCM);
      console.log('Show Standard Basin Layer in Level ' + level + '.');
    },
    changeBasinScopeDataResource() {
      if (this.basinScopeType !== 'basinScopeFromSystem') {
        this.basinCkb = false;
        // this.querySwitch=false;
        this.upstreamByClickSwitch = false;
        try {
          this.basinLayer.remove();
          this.showBasinsLayer(false)
        } catch { }
      }
    },
    //根据离散颜色及数据范围生成对应值的颜色
    getSeparatedColorByVal(minVal, maxVal, colors, val) {
      let length = colors.length;
      let avg = ((maxVal - minVal) / length).toFixed(4);
      //生成等分区间
      let regions = [];
      for (let i = 0; i < length; i++) {
        if (i === length - 1) {
          regions.push([(minVal + avg * i), maxVal]);
        } else {
          regions.push([(minVal + avg * i), (minVal + avg * (i + 1))]);
        }
      }
      //返回对应值颜色
      for (let i = 0; i < regions.length; i++) {
        if (val >= regions[i][0] && val <= regions[i][1]) {
          return colors[i];
        }
      }
    },
    // 随机生成是十六进制颜色
    getRandomHexColor() {
      var letters = '0123456789ABCDEF';
      var color = '#';
      for (var i = 0; i < 6; i++) {
        color += letters[Math.floor(Math.random() * 16)];
      }
      return color;
    },

    addGeoJSONToMap(type, GeoJSONStr, color) {
      var file = JSON.parse(GeoJSONStr);

      var fillOpacity = 0;
      var stroke = false;
      // switch (type) {
      //   case 'basinLayer':
      //     fillOpacity = 0;
      //     break;
      //   case 'subBasinLayer':
      //     fillOpacity = 0.2;
      //     break;
      // }

      // let separatedColors = ['#DAF7A6', '#FFC300', '#FF5733', '#C70039', '#900C3F', '#581845'];//离散颜色
      const separatedColors = [
        "#FF0000", "#FF0033", "#FF0066", "#FF0099", "#FF00CC", "#FF00FF", "#FF3300", "#FF3333", "#FF3366", "#FF3399", "#FF33CC", "#FF33FF", "#FF6600", "#FF6633", "#FF6666", "#FF6699", "#FF66CC", "#FF66FF", "#FF9900", "#FF9933", "#FF9966", "#FF9999", "#FF99CC", "#FF99FF", "#FFCC00", "#FFCC33", "#FFCC66", "#FFCC99", "#FFCCCC", "#FFCCCC", "#FFFF00", "#FFFF33", "#FFFF66", "#FFFF99", "#FFFFCC",
        "#00FF00", "#00FF33", "#00FF66", "#00FF99", "#00FFCC", "#00FFFF", "#0033FF", "#0033CC", "#003399", "#003366", "#003333", "#0033FF", "#0066FF", "#0066CC", "#006699", "#006666", "#006633", "#0099FF", "#0099CC", "#009999", "#009966", "#00CCFF", "#00CCCC", "#00CC99", "#00CC66", "#FFFF3F", "#FFFF8C", "#FFFFBF",
        "#C28F5C", "#C8B47F", "#CBCDA4", "#D1D1E1", "#D4B4A8", "#D7B7A4", "#DECBAD", "#E5C5BD", "#E8E4D4", "#EBDCD5", "#EFD8F1", "#F2F2F2", "#F4C5C4", "#F7B4B4", "#FADBDC", "#FDA5DC", "#FFFFFF", "#F7D7A8", "#F5B47D", "#F2B4B4", "#F2D1E2", "#F2D1E5", "#F5D7E2", "#F5D7E5", "#F5D7E8", "#F7D7E8", "#F7D7EC", "#FAD7E8", "#FAD7EC",
        "#A1CAF1", "#B1D1FC", "#BACED8", "#BDCDFE", "#BFC2FB", "#BFC2FC", "#BFC2FD", "#BFC2FE", "#C7DFDF", "#C7E8FE", "#CBEAF8", "#CFDEDF", "#CFE8FE", "#CFE8FD", "#CFE8FC", "#CFE8FB", "#D7E8FD", "#D7E8FE", "#D7E8FD", "#D7E8FC"

      ];
      // #FF0000: 红色
      // #00FF00: 绿色
      // #0000FF: 蓝色
      // #FFFF00: 黄色
      // #00FFFF: 青色
      // #FF00FF: 品红
      // #C0C0C0: 银色
      // #808080: 灰色
      // #FFA500: 橙色
      // #8B4513: 深棕色
      // #9400D3: 紫色
      // #A9A9A9: 中灰色
      // #B8860B: 浅黄色
      // #7789D5: 浅蓝色
      // #6B8E23: 橄榄绿
      // #CD5C5C: 砖红色
      // #DC143C: 紫红色
      // #4682B4: 深蓝色
      // #B22222: 猩红色
      // #FDBE62: 米色
      let minVal = 1;
      let maxVal = 49;
      let _this = this

      if (type == "subBasinLayer") {
        stroke = true
      }

      if (type == "basinLayer" || type == "streamLayer") {
        fillOpacity = 0;
        stroke = true;
      }
      else fillOpacity = 0.3;

      var geoJsonLayer = L.geoJSON(file, {
        // style: function (feature) {
        //   feature.properties.value = random(1, 100);
        //   feature.properties.color = getSeparatedColorByVal(minVal, maxVal, separatedColors, feature.properties.value);
        //   return { color: color, fillColor: feature.properties.color, fillOpacity: fillOpacity };
        //   // return { color: color, fillColor: color, fillOpacity: fillOpacity };
        // }
        mouseCancelMove: false,
        onEachFeature: function (feature, layer) {

          // console.log(feature.properties.VALUE)
          // if (feature.properties.VALUE == null) {
          //   console.log("feature.properties.VALUE == null")
          //   feature.properties.VALUE = 1//红色
          // }
          feature.properties.color = _this.getRandomHexColor();
          // feature.properties.color = _this.getSeparatedColorByVal(minVal, maxVal, separatedColors, feature.properties.VALUE);
          console.log(feature.properties.color)

          layer.setStyle(type == "basinLayer" ? {
            stroke: true,
            color: "#FFD000",
            fillOpacity: 0,
            weight: 3,
            className: "view-basin-boundary"
          } : {
            stroke: stroke,//取消边框
            color: color,
            fillColor: feature.properties.color,
            fillOpacity: fillOpacity,//默认0.2
            weight: 1,
          });
          //popup弹窗
          // layer.bindPopup(feature.properties.VALUE);
          if (type == 'HLULayer') {
            layer.on({
              click: (e) => {
                const prop = e.target.feature.properties;
                _this.clickHLUid = prop.VALUE;
                console.log(prop.VALUE)
              }
            })
          }
        }
      }).bindPopup(function (layer) {
        return layer.feature.properties.description;
      });
      // this.HLUlayer = geoJsonLayer;
      this.loadFeatures(type, geoJsonLayer);
      return geoJsonLayer;

      // this.mapCM.on('click', function (e) {
      //   var features = geoJsonLayer.getLayers();
      //   for (var i in features) {
      //     console.log(features[i])
      //     console.log(e)
      //     // if (features[i]._path && features[i]._path._rings[0][0] == e.latlng.lat && features[i]._path._rings[0][1] == e.latlng.lng) {
      //     //   console.log(features[i]._path._rings[0][2]);
      //     // }
      //   }
      // });
    },
    //222
    loadFeatures(type, featureCollection) {
      switch (type) {
        case 'basinLayer':
          featureCollection.eachLayer(layer => {
            this.drawingBasinLayerGroup.addLayer(layer);
          });
          this.$store.commit("SET_BASINBOUNDLAYER_OBJECT", this.drawingBasinLayerGroup);
          break;
        case 'subBasinLayer':
          this.drawingSubBasinLayerGroup.clearLayers();
          featureCollection.eachLayer(layer => {
            this.drawingSubBasinLayerGroup.addLayer(layer);
          });
          this.$store.commit("SET_SUBBASINLAYER_OBJECT", this.drawingSubBasinLayerGroup);//在getdatashowcontrol组件中相应更改
          break;
        case 'streamLayer':
          this.streamLayerGroup.clearLayers();
          featureCollection.eachLayer(layer => {
            this.streamLayerGroup.addLayer(layer);
          });
          this.$store.commit("SET_STREAMLAYER_OBJECT", this.streamLayerGroup);//在getdatashowcontrol组件中相应更改
          break;
        case 'HLULayer':
          featureCollection.eachLayer(layer => {
            this.HLULayerGroup.addLayer(layer);
          });
          this.$store.commit("SET_HLULAYER_OBJECT", this.HLULayerGroup);//在getdatashowcontrol组件中相应更改
          break;
      }
    },
    removeBasinLayer() {
      console.log('Select local data, remove basin layer');
      try {
        this.basinLayer.remove();
      } catch { }
    },
    basinScopeSelectSystemReselect() {
      this.drawingBasinLayerGroup.clearLayers();
      //改指针
      eventBus.$emit("change-cursor");

      this.riverShowTemp = false;

      //更新store
      this.$store.commit("SET_BASINBOUNDLAYER_OBJECT", null);
      this.$store.commit("SET_BASINOUTLETLAYER_OBJECT", null);

      //更新图层状态
      this.$emit("changeLayerStatus", "basinbound", false)
      this.$emit("changeLayerStatus", "basinoutlet", false)

      this.basinScopeSelectSystem = false;
    },
    
    streamNetValueCommit() {
      // this.completeStreamNetValueCommit = true;
      this.StreamNetValueCommitLoading = true;
      let params = new URLSearchParams();
      params.append("projectName", this.projectName);
      params.append("streamNetValue", this.formStreamNetworkValue.streamValueCell);
      request.post('/basins/preprocess/streamNetworkValue', params)
        .then(res => {
          this.StreamNetValueCommitLoading = false;
          if (res.data.errCode == 200) {
            this.$Notice.success({
              title: 'Stream threshold saved. Watershed delineation result generated',
              duration: 5
            })
            this.completeStreamNetValueCommit = true;
          } else {
            this.$Notice.warning({
              title: 'Failed to set the stream threshold. Please try again.',
              desc: 'Reason: ' + res.data.msg,
              duration: 5
            });
          }
        }).catch(e => {
          this.$Notice.error({
            title: 'Failed to set the stream threshold. Please try again.',
          });
        })
      // this.handleSubmitProject('formStreamNetworkValue')
    },
    uploadSuccess(res, file) {
      if (res.errCode == 200) {
        this.$Notice.success({
          title: 'File uploaded',
          duration: 5
        })
      } else {
        this.$Notice.warning({
          title: 'File upload failed',
          desc: 'Reason: ' + res.msg,
          duration: 5
        });
      }
    },
    handleFormatError(file) {
      this.$Notice.warning({
        title: 'Invalid file format',
        desc: file.name + ' has an invalid format. Please choose another file.',
        duration: 5
      });
    },
    handleMaxSize(file) {
      this.$Notice.warning({
        title: 'File size limit exceeded',
        desc: 'File ' + file.name + ' is larger than 100 MB.'
      });
    },
    handleBeforeUpload(file) {
      this.uploadList.push(file);
      const FileExt = file.name.replace(/.+\./, "");//取得文件的后缀名
      const check = this.uploadList.length <= this.outletMaxLength;
      if (!check) {
        this.$Notice.warning({
          title: 'You can upload at most ' + this.outletMaxLength + ' files.',
          duration: 5
        });
      } else if (['shp', 'shx', 'dbf', 'prj'].indexOf(FileExt.toLowerCase()) === -1) { //
        this.$Notice.error({ title: 'Please upload files ending in shp, shx, dbf, or prj', duration: 5 });
        var index = this.uploadList.indexOf(file.name);
        this.uploadList.splice(index, 1);
      } else if (file.size > 102400) {
        this.$Notice.warning({
          title: 'File size limit exceeded',
          desc: 'File ' + file.name + ' is larger than 100 MB.',
          duration: 5
        });
        var index = this.uploadList.indexOf(file.name);
        this.uploadList.splice(index, 1);
      }
      return false;
    },
    upload() {
      this.loadingStatus = true;
      let requestConfig = {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
      }
      for (let i = 0; i < this.uploadList.length; i++) {
        let fileFormData = new FormData();
        fileFormData.append('file', this.uploadList[i]);
        request
          .post('/file/upload', fileFormData, requestConfig)
          .then(res => {
            if (res.data.errCode == 200) {
              this.$Notice.success({
                title: this.uploadList[i].name + ' uploaded',
                duration: 5
              })
            } else {
              this.$Notice.warning({
                title: this.uploadList[i].name + ' upload failed',
                desc: 'Reason: ' + res.data.msg,
                duration: 5
              });
            }
          }).catch(e => {
            this.$Notice.error({
              title: this.uploadList[i].name + ' upload failed'
            });
          })
      }
      window.setTimeout(() => {
        this.loadingStatus = false;
      }, 3000);
    },
    
    downloadFile() {
      const url = './static/subbasinLandUse.csv';
      // 创建一个 <a> 标签
      const downloadLink = document.createElement('a');
      downloadLink.href = url;
      downloadLink.target = '_blank'; // 在新标签页中打开下载链接

      // 模拟点击下载链接
      downloadLink.click();
    },
    geoserverPublih() {
      var paramObj = {
        fileName: "D:/WEB/basins/test/test7/workspace/spatial_raster/dem.tif",
        workSpace: this.projectName,
        styleName: "dem",
        dataSetName: "dem",
        layerName: "dem",
        dataType: 2,
        crs: 4326
      };
      var options = {
        headers: {
          "content-type": "application/json"
        },
        method: "POST",
        data: JSON.stringify(paramObj)
      };
      request('/geoserver/publish', options)
        .then(res => {
          // console.log(res);
          if (res.data.errCode == 200) {
            console.log("gerosrver publish success");
          } else {
            console.log("gerosrver publish failed");
          }
        }).catch(e => {
          console.log("gerosrver publish failed");
        })
    },
    handleBeforeObservedUpload(file) {
      this.observedUploadList.push(file);
      const FileExt = file.name.replace(/.+\./, "");//取得文件的后缀名
      const check = this.observedUploadList.length <= 20;
      if (!check) {
        this.$Notice.warning({
          title: 'You can upload at most 20 files.',
          duration: 5
        });
      } else if (['csv'].indexOf(FileExt.toLowerCase()) === -1) { //
        this.$Notice.error({ title: 'Please upload a file ending in csv', duration: 5 });
        var index = this.observedUploadList.indexOf(file.name);
        this.observedUploadList.splice(index, 1);
      } else if (file.size > 102400) {
        this.$Notice.warning({
          title: 'File size limit exceeded',
          desc: 'File ' + file.name + ' is larger than 100 MB.',
          duration: 5
        });
        var index = this.observedUploadList.indexOf(file.name);
        this.observedUploadList.splice(index, 1);
      }
      return false;
    },
    observedUpload() {
      this.observedLoadingStatus = true;
      let requestConfig = {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
      }
      let formData = new FormData();
      for (let i = 0; i < this.observedUploadList.length; i++) {
        formData.append('file', this.observedUploadList[i]);
      }
      formData.append('projectName', this.projectName);
      request
        .post('/file/observedUpload', formData, requestConfig)
        .then(res => {
          if (res.data.errCode == 200) {
            this.$Notice.success({
              title: 'Observation data uploaded',
              duration: 5
            })
          } else {
            this.$Notice.warning({
              title: 'Observation data upload failed',
              desc: 'Reason: ' + res.data.msg,
              duration: 5
            });
          }
        }).catch(e => {
          this.$Notice.error({
            title: 'Observation data upload failed'
          });
        })

      window.setTimeout(() => {
        this.observedLoadingStatus = false;
      }, 3000);
    },
    outletUploadClose(event, name) {
      for (var i = this.observedUploadList.length - 1; i >= 0; i--) {
        if (this.observedUploadList[i].name == name) {
          this.observedUploadList.splice(i, 1);
        }
      }
    },
    downloadObserverdExample() {
      this.downloadObserverdExampleLoadingStatus = true;
      request.get("/file/downloadObservedExample", {
        responseType: 'blob'
      },
      )
        .then(res => {
          var fileName = "ObserverdExample.zip";
          var fileURL = window.URL.createObjectURL(new Blob([res.data], { type: 'application/zip' }));
          var fileLink = document.createElement('a');
          fileLink.href = fileURL;
          fileLink.setAttribute('download', fileName);
          document.body.appendChild(fileLink);
          fileLink.click();
          // 下载完成移除元素
          // document.body.removeChild(a);
          // 释放掉blob对象
          window.URL.revokeObjectURL(fileURL);
        })
        .catch(e => {
          this.$Notice.error('Failed to download the observation example file');
        })
      window.setTimeout(() => {
        this.downloadObserverdExampleLoadingStatus = false;
      }, 3000);
    },
    observedPreprocess() {
      this.observedPreprocessStatus = 'modelRunning';
      window.setTimeout(() => {
        this.observedPreprocessStatus = 'modelRunSuccessed';
      }, 3000);
    },
    ///
    saveProjectPreprocess() {
      if (this.createProjectStatus == 'modelRunSuccessed' && this.subbasinDelineationStatus == 'modelRunSuccessed' && this.simulationUnitDelineationStatus == 'modelRunSuccessed'
        && this.climatePreprocessStatus == 'modelRunSuccessed' && this.observedPreprocessStatus == 'modelRunSuccessed') {
        this.showProjectDetail()
        this.preprocessToMongoDB = true;
      } else {
        this.$Notice.warning({
          title: 'Preprocessing is not complete. Please check the settings.',
          duration: 5
        });
      }
    },
    showProjectDetail() {
      if (this.basinScopeType == 'basinScopeFromSystem') {
        this.basinScopeTypeDes = 'Use the system watershed'
      } else if (this.basinScopeType == 'basinScopeFromLocal') {
        this.basinScopeTypeDes = 'Use the uploaded watershed'
      };
      if (this.outletType == 'outletFromSystemMapDraw') {
        this.outletTypeDes = 'Drawn on the map'
      } else if (this.outletType == 'outletFromLocal') {
        this.outletTypeDes = 'Uploaded locally'
      };
      if (this.soilMapDataType == 'soilMapFromSystem') {
        this.soilMapDataTypeDes = this.getDictValue(this.soilMapList, this.soilMapSelect)
        this.soilParaDataTypeDes = this.getDictValue(this.soilParaList, this.soilParaSelect)
      } else if (this.soilMapDataType == 'soilMapFromLocal') {
        this.soilMapDataTypeDes = 'Uploaded locally'
        this.soilParaDataTypeDes = 'Uploaded locally'
      };
      if (this.landuseDataType == 'landuseFromSystem') {
        this.landuseDataTypeDes = this.getDictValue(this.landuseMapList, this.landuseMapSelect)
      } else if (this.landuseDataType == 'landuseFromLocal') {
        this.landuseDataTypeDes = 'Uploaded locally'
      };
      if (this.rainDataType == 'rainFromSystem') {
        this.rainDataTypeDes = this.getDictValue(this.rainDataList, this.rainDataSelect)
      } else if (this.rainDataType == 'rainFromLocal') {
        this.rainDataTypeDes = 'Uploaded locally'
      };
      if (this.meteoDataType == 'meteoFromSystem') {
        this.meteoDataTypeDes = this.getDictValue(this.meteoDataList, this.meteoDataSelect)
      } else if (this.meteoDataType == 'meteoFromLocal') {
        this.meteoDataTypeDes = 'Uploaded locally'
      };
    },
    getDictValue(jsObjects, selectValue) {
      var result = jsObjects.filter(x => x.value === selectValue);
      return result[0].label
    },
    submitProjectDetail() {
      this.submitProjectDetailStatus = true;
      let params = new URLSearchParams();
      params.append("projectName", this.projectName);
      request.post('/SEIMSDataProcessing/dbBuildMongodb', params)
        .then(res => {
          if (res.data === true) {
            this.$Notice.success({
              title: 'Preprocessing data saved',
              duration: 5
            })
            this.submitProjectDetailStatus = false;
            this.preprocessToMongoDB = false;
            this.riverShowTemp = false;
            // this.geoserverPublih();
          } else {
            this.$Notice.warning({
              title: 'Failed to save preprocessing data. Please try again.',
              desc: 'Reason: ' + res.data.msg,
              duration: 5
            });
            this.submitProjectDetailStatus = false;
          }
        }).catch(e => {
          this.$Notice.error({
            title: 'Failed to save preprocessing data. Please try again.',
          });
          this.submitProjectDetailStatus = false;
        })
    },
    dropProjectDetail() {
      this.preprocessToMongoDB = false;
    },

    transformDecimal(number, i) {
      let decimalNum = null;
      // 先转换为数值型
      let num = Number(number);
      // 判断是否为数值型
      if (!isNaN(num)) {
        // 切分整数与小数
        let arr = num.toString().split(".");
        // 是小数且小数位大于保留个数
        if (arr.length > 1 && arr[1].length > i) {
          // 小数部分字符串
          let decimal = arr[1].slice(i, i + 1);
          // toFixed 有 bug，四舍六入五随机
          // 当四舍五入的数为 5，给其 + 1
          if (decimal === '5') {
            // 这里可能会存在 0.1 ** 5 = 0.000010000000000000003 但不影响四舍五入
            num += Math.pow(0.1, i + 1);
          }
          decimalNum = num.toFixed(i);
        }
        else {
          decimalNum = num;
        }
        decimalNum = Number(decimalNum);
      }
      return String(decimalNum);
    },
    convertCellArea(type) {
      var streamValueArea = this.formStreamNetworkValue.streamValueArea;
      var streamValueCell = this.formStreamNetworkValue.streamValueCell;
      if (type == 'cell') {
        var valueAreaTmp = streamValueCell * Math.pow(this.DEMDataSize, 2) * 0.000001
        this.formStreamNetworkValue.streamValueArea = this.transformDecimal(valueAreaTmp, 4)
      } else if (type == 'area') {
        var valueCellTmp = (streamValueArea * 1000000) / Math.pow(this.DEMDataSize, 2);
        this.formStreamNetworkValue.streamValueCell = this.transformDecimal(valueCellTmp, 0)
      }
    },
    handleCloseObs(event, name) {
      const index = this.obsDataTypeSelect.indexOf(name);
      this.obsDataTypeSelect.splice(index, 1);
    },
    obsDataTypeLocalSubmit() {
      var obsName = this.obsDataTypeLocal.name;
      // console.log(obsName);
      // console.log(this.getBLen(obsName));
      // console.log(this.obsDataTypeSelect.indexOf(obsName));

      //可以分次添加多个观测数据类型
      if (this.getBLen(obsName) && this.obsDataTypeSelect.indexOf(obsName) < 0) {
        this.obsDataTypeSelect.push(obsName);
      }
    },
    addObsDataTypeSelectSystem(val) {
      if (val in this.obsDataTypeSelect) {

      } else {
        this.obsDataTypeSelect.push(val);
      }

    },
    getBLen(str) {
      if (str == null) return 0;
      if (typeof str != "string") {
        str += "";
      }
      return str.replace(/[^\x00-\xff]/g, "01").length;
    },
    obsSelectShow(obsName) {
      if (this.obsDataResource.indexOf(obsName) < 0) {
        return true
      } else {
        return false
      }
    },
    dateFormat(fmt, date) {
      let ret;
      const opt = {
        "Y+": date.getFullYear().toString(),        // 年
        "m+": (date.getMonth() + 1).toString(),     // 月
        "d+": date.getDate().toString(),            // 日
        "H+": date.getHours().toString(),           // 时
        "M+": date.getMinutes().toString(),         // 分
        "S+": date.getSeconds().toString()          // 秒
        // 有其他格式化字符需求可以继续添加，必须转化成字符串
      };
      for (let k in opt) {
        ret = new RegExp("(" + k + ")").exec(fmt);
        if (ret) {
          fmt = fmt.replace(ret[1], (ret[1].length == 1) ? (opt[k]) : (opt[k].padStart(ret[1].length, "0")))
        };
      };
      return fmt;
    },
    coordText(value) {
      return Number(value).toFixed(6)
    },
    poiPayload(list) {
      return JSON.stringify((list || []).map(item => {
        const lonText = this.coordText(item.lon)
        const latText = this.coordText(item.lat)
        return { lon: Number(lonText), lat: Number(latText), lonText: lonText, latText: latText }
      }))
    },
    pointFolderName(lon, lat) {
      return this.projectName + '_' + this.coordText(lon) + '_' + this.coordText(lat)
    },
    clearAllPoints() {
      this.POIdata = []
      this.pointSelect = ""
      if (this.POILayers) this.POILayers.clearLayers()
    },
    showBasinLimitNotice(message) {
      var text = message || 'Watershed area is larger than 2000 km2. Please select another outlet.'
      if (text.indexOf('larger than 2000') !== -1) {
        this.$Notice.warning({
          title: 'Watershed area is larger than 2000 km2.',
          desc: 'Please select another outlet.',
          duration: 0
        })
        return
      }
      this.$Notice.warning({
        title: text,
        duration: 0
      })
    },
    showExtractFailedNotice(message) {
      this.$Notice.warning({
        title: message || 'Watershed extraction failed. Please select another outlet.',
        duration: 0
      })
    },
    stopExtractAfterFailure(message) {
      this._basinLimitHit = true
      if (this._extractTimer1) {
        clearInterval(this._extractTimer1)
        this._extractTimer1 = null
      }
      if (this._extractPollData) {
        clearInterval(this._extractPollData)
        this._extractPollData = null
      }
      this.extracting = false
      this.basinRespons = false
      this.clearAllPoints()
      this.$Notice.close('basin')
      this.showExtractFailedNotice(message)
    },
    remove(row, index) {
      let at = index
      if (!this.POIdata[at] || this.POIdata[at].lon !== row.lon || this.POIdata[at].lat !== row.lat) {
        at = this.POIdata.findIndex(item => item.lon === row.lon && item.lat === row.lat)
      }
      if (at < 0) return
      this.POIdata.splice(at, 1);
      if (this.POIdata.length === 0) {
        this.pointSelect = ""
      } else if (!(Number(this.pointSelect) >= 1) || Number(this.pointSelect) > this.POIdata.length) {
        this.pointSelect = 1
      }
      this.POILayers.clearLayers();
      var arr = this.POIdata;
      for (var i = 0; i < arr.length; i++) {
        // console.log(arr[i]);
        var lat = arr[i].lat;
        var lon = arr[i].lon;
        //创建marker

        // var layer = L.marker([lat, lon], {
        //   icon: new L.Icon({
        //     className: "rivermap-icon",
        //     iconUrl: require('../../assets/subBasinOutlet.png'),
        //     iconSize: [24, 24],
        //     iconAnchor: [12, 24],
        //   })
        // }).addTo(this.POILayers)//添加到图层
        this.poiMarker(lat, lon).addTo(this.POILayers)
      }
    },
    uploadfactor() {
      console.log(this.typeSelect)
    },
    typeSelectChange() {
      this.uploaddata['tiftype'] = this.typeSelect
    },
    init() {
      this.mapCM = this.$store.getters.storeMap,
      this.tempStreamLayerGroup = L.layerGroup([]);
      this.tempStreamLayerGroup.addTo(this.mapCM);
    },
    checkUploadSize(file) {
      if (file && file.size > 100 * 1024 * 1024) {
        this.$Notice.warning({
          title: 'File is larger than 100 MB.',
          desc: 'Please upload a smaller file.',
          duration: 0
        })
        return false
      }
      return true
    },
    clearUploadLoading() {
      this.uploadLoading1 = {}
      this.uploadLoading = {}
      this.poiUploading = false
    },
    showUploadSuccess() {
      this.$nextTick(() => {
        this.$Notice.success({
          title: 'Upload succeeded.',
          duration: 0
        })
      })
    },
    uploadFailed(error) {
      this.clearUploadLoading()
      if (error && error.status === 413) {
        this.$Notice.warning({
          title: 'File is larger than 100 MB.',
          desc: 'Please upload a smaller file.',
          duration: 0
        })
        return
      }
      this.$Notice.error({
        title: 'Upload failed.',
        desc: 'Please try again.',
        duration: 0
      })
    },
    beforeUploadPoi(file) {
      if (!this.checkUploadSize(file)) return false
      this.poiUploading = true
      return true
    },
    beforeUpload1(file, index){
      if (!this.checkUploadSize(file)) return false
      this.$set(this.uploadLoading1, index, true)
      console.log(index)
      this.uploaddata['tiftype'] = this.tabledata1[index].Factor
      console.log(this.uploaddata['tiftype'])
      this.filename = file.name
      console.log(this.filename)
    },
    beforeUpload(file, index){
      if (!this.checkUploadSize(file)) return false
      this.$set(this.uploadLoading, index, true)
      console.log(index)
      this.uploaddata['tiftype'] = this.tabledata[index].Factor
      console.log(this.uploaddata['tiftype'])
      this.filename = file.name
      console.log(this.filename)
    },
    updatesuccess1(index){
      var _this = this;
      this.$set(this.uploadLoading1, index, false)
      console.log(this.tabledata1[index].Factor)
      this.sourcedata1[this.tabledata1[index].Factor].push(this.filename)
      //执行burn-in。河网画到地图上以后再提示上传完成。
      let params = new URLSearchParams();
      params.append("projectName", this.projectName);
      params.append("username", this.username);
      params.append("threshold", "");
      request
        .post('/basins/BurnIn', params)
        .then(res => {
          if (res.data) {
            var streamLayer = _this.addGeoJSONToMap('streamLayer', JSON.stringify(res.data), "blue");
            if (streamLayer && streamLayer.getBounds && streamLayer.getBounds().isValid()) {
              _this.mapCM.fitBounds(streamLayer.getBounds(), { padding: [48, 48], maxZoom: 12 })
            }
            _this.$nextTick(function () {
              _this.showUploadSuccess()
            })
          } else {
            this.$Message.error({
              content: 'BURN-IN failed.',
              duration: 5,
            });
            this.showUploadSuccess()
          }
        })
        .catch(e => {
          console.log(e)
          this.$Message.error('BURN-IN failed.');
          this.showUploadSuccess()
        });
    },
    updatesuccess(index){
      this.$set(this.uploadLoading, index, false)
      console.log(this.tabledata[index].Factor)
      this.sourcedata[this.tabledata[index].Factor].push(this.filename)
      this.showUploadSuccess()
    },
    selectChange1(value, index){
      console.log(value)
      this.sourceSelectdata['dem'] = value
      console.log(this.sourceSelectdata)
    },
    selectChange(value, index){
      console.log(value)
      this.sourceSelectdata[this.tabledata[index].Factor] = value
      console.log(this.sourceSelectdata)
    },
    handleSelect(selection, row) {
      // selection 是已选项目数据数组
      // row 是当前选中的数据对象
      console.log(selection)
      // this.selecttabledata = selection;
      this.TypeList=['Elevation','Slope','Area']
      for (let Factor of selection) {
        this.TypeList.push(Factor.Factor)
      }
      console.log(this.TypeList)
    },
    onProgress() {
      this.tableLoading = true
    },
    inidata(response, file, fileList) {
      console.log(fileList)
      this.POIdata = this.POIdata.concat(response)
      console.log(this.POIdata)
      if(this.pointSelect == "") this.pointSelect = 1;

      this.filename = fileList[0].name
      this.tableLoading = false
      this.poiUploading = false
      this.showUploadSuccess()
      //初始化图表.this.data的监听中执行
      // this.radius_tableData_Change();
      //地图添加POI标记
      this.addPOIMarker();
      // this.initChart()
    },
    addPOIMarker() {
      var arr = this.POIdata;
      for (var i = 0; i < arr.length; i++) {
          // console.log(arr[i]);
          var lat = arr[i].lat;
          var lon = arr[i].lon;
          //创建marker
          this.poiMarker(lat, lon).addTo(this.POILayers)
      }
    },
    poiMarker(lat, lon) {
      return L.marker(new L.LatLng(lat, lon), {
        icon: L.divIcon({
          className: 'poi-dot poi-dot-river',
          iconSize: [14, 14],
          iconAnchor: [7, 7]
        })
      })
    },

    locate(index) {
      var saved = this.basinViewBounds[index]
      if (saved) {
        this.mapCM.fitBounds(saved, { padding: [48, 48], maxZoom: 12 })
      }

      // 请求后端查看流域范围
      if(this.basinRespons & this.complte_watershedList[index] != 1) {
        if (this.viewingBasin[index]) return
        this.$set(this.viewingBasin, index, true)
        const noticeName = 'pollBasin' + index
        this.$Notice.info({
          name: noticeName,
          title: 'Loading watershed extent...',
          duration: 0
        });


        let pointdata = JSON.stringify(JSON.parse(this.poiPayload([this.POIdata[index]]))[0])
        let params1 = new URLSearchParams();
        params1.append("basinType", this.basinType);
        var DEMsourcetype = "1"
        if (this.sourceSelectdata['dem'] != this.globalsourcedata['dem']) {
          DEMsourcetype = "2"
        }
        params1.append("DEMsourcetype", DEMsourcetype);
        params1.append("radius", this.radius);
        params1.append("pointdata", pointdata);
        params1.append("projectName", this.projectName);
        params1.append("username", sessionStorage.getItem('username'));
        
        // 一次请求一个流域 实时返回范围
        request
        .post('/file/generateWatershed', params1)
        .then(res => {
            this.$set(this.viewingBasin, index, false)
            this.$Notice.close(noticeName)
            if (res != null) {
              this.$set(this.complte_watershedList, index, 1)
              console.log(res.data)
              console.log("渲染")
              var bounds = null
              for (var json of res.data) {
                var layer = this.addGeoJSONToMap('basinLayer', JSON.stringify(json), "red");
                if (layer && layer.getBounds && layer.getBounds().isValid()) {
                  bounds = bounds ? bounds.extend(layer.getBounds()) : layer.getBounds()
                }
              }
              if (bounds && bounds.isValid()) {
                this.$set(this.basinViewBounds, index, bounds)
                this.mapCM.fitBounds(bounds, { padding: [48, 48], maxZoom: 12 })
              }
              this.$Notice.success({
                title: 'Watershed extent loaded!',
              });
            }
        })
        .catch(e => {
            this.$set(this.viewingBasin, index, false)
            this.$Notice.close(noticeName)
            console.log(e)
            console.log('流域范围拉取失败！')
            this.$Message.error('Watershed extraction failed!');
        });
      }
    },

    applyFactorRecord(type, record, rowId) {
      if (record == null || rowId == null) return
      const fields = {}
      const copyNameValues = (list) => {
        if (!Array.isArray(list)) return
        list.forEach(item => {
          if (!item || item.name == null) return
          if (type === 'Area') {
            if (String(item.name).toLowerCase() === 'area' || fields.Area == null) fields.Area = item.value
          } else {
            fields[item.name] = item.value
          }
        })
      }
      if (Array.isArray(record)) {
        copyNameValues(Array.isArray(record[0]) ? record[0] : record)
      } else if (typeof record === 'object') {
        const directTypes = ['Soil Properties', 'Climate', 'Permafrost', 'Glacier']
        const sumTypes = ['Total GDP 2015', 'Human Footprint 2009', 'Nighttime Lights 2013', 'Population Count']
        if (type === 'Area') {
          fields.Area = record.area != null ? record.area : record.Area
        } else if (!directTypes.includes(type) && (record.max !== undefined || record.min !== undefined || record.mean !== undefined)) {
          fields[type + '_max'] = record.max
          fields[type + '_min'] = record.min
          fields[type + '_mean'] = record.mean
          if (sumTypes.includes(type)) fields[type + '_sum'] = record.sum
        } else {
          Object.keys(record).forEach(key => {
            if (key !== 'id' && key !== 'ID') fields[key] = record[key]
          })
        }
      }
      const row = this._reportRows[rowId] || { key: rowId, ID: rowId }
      this.$set(this._reportRows, rowId, Object.assign({}, row, fields))
    },
    flushReportTable() {
      const ids = Object.keys(this._reportRows).map(id => Number(id)).filter(id => !isNaN(id)).sort((a, b) => a - b)
      this.data = ids.map(id => Object.assign({}, this._reportRows[id]))
      this.tableloading2 = false
      this.$nextTick(() => {
        const table = this.$refs.table2
        if (table && typeof table.handleResize === 'function') table.handleResize()
      })
    },
    viewTable(){
      if (!this.reportReady) {
        return;
      }
      this.staticDataModal = true
      var _this = this
      console.log(this.basinRespons)
      console.log(this.polldataState)
      // [修改说明] 仅完成提示时可能已把 complteAttributes 置 true，但表数据尚未拉取；
      // 若报表为空则强制重新拉取，避免 View report 一直空白
      if (this.basinRespons && (this.data == null || this.data.length === 0)) {
        this.polldataState = false;
        this.complteAttributes = false;
        this.complte_TypeList = this.TypeList.map(() => 0);
        this.data_f = [];
        this._reportRows = {};
      }
      // 当流域范围提取完成且没有拉取过数据  才进行拉取
      if (this.basinRespons && this.polldataState == false) {
        this.tableloading2 = true
        this.polldataState = true
        console.log(this.TypeList)
        console.log(this.complteAttributes)

        // 轮询，没有完全拉取数据回来，就每5秒拉取计算结果
        const pollData = setInterval(() => {
          if(!this.complteAttributes){
            for (let [index, type] of this.TypeList.entries()) {
              // 数值型
              if (type == "Glacier" || type == "Permafrost" || type == "Climate" || type == "Human Footprint 2009" || type == "Total GDP 2015" || type == "Per Capita GDP 2015" || type == "HDI 2009" || type == "Nighttime Lights 2013" || type == "Road Density" || type == "Elevation" || type == "Slope" || type == "Area" || type == "NDVI" ||  type == "Porosity" ||  type == "LAI" ||  type == "EVI" ||  type == "ET" ||  type == "NPP" || type == "GPP" ||  type == "Subsurface Permeability" || type == "Population Count"|| type == "Population Density" || type == "Soil Properties") {
                  // 已经拉取过的数据不继续请求后端拉取
                  if (this.complte_TypeList[index] == 1 && this.oldPOIdata && JSON.stringify(this.oldPOIdata) === JSON.stringify(this.POIdata)  && this.oldradius == this.radius && JSON.stringify(this.sourceSelectdata) === JSON.stringify(this.old_sourceSelectdata) && this.oldTypeList.length != 0 && this.containsArray(this.oldTypeList, this.TypeList)){
                      console.log(this.data)
                  }
                  else{
                      console.log(type)
                      console.log("请求后端拉取计算结果")
                      this.old_sourceSelectdata = JSON.parse(JSON.stringify(this.sourceSelectdata));
                      let current_type = type
                      let polling = new FormData();
                      polling.append("projectname", this.projectName);
                      polling.append("username", sessionStorage.getItem('username'));
                      polling.append('filepathandname',"data_prepare/spatial/" + type + "Static.txt") //生成的最后一个文件是txt文件，以此作为结束的标志
                      request.post("/Polling", polling)
                        .then(res=>{
                          console.log(type)
                          console.log(res.data.errCode);
                          console.log(res.data);
                          if (res.data.errCode == 200) {
                            this.basinRespons = true
                            console.log(res.data)
                            const payload = Array.isArray(res.data.data) ? res.data.data : []
                            if (payload.length === 0 && this.POIdata && this.POIdata.length > 0) {
                              console.log(current_type + ' result is empty, keep waiting')
                              return
                            }
                            this.textDatas[type] = payload
                            const pointIndex = Number(this.pointSelect) > 0 ? Number(this.pointSelect) - 1 : 0
                            this.textData[type] = payload[pointIndex]
                            this.pointList = new Array(this.POIdata.length).fill(1).map((v, i) => ++i);
                            this.oldPOIdata = [...this.POIdata]
                            this.oldTypeList = [...this.TypeList]
                            this.oldradius = this.radius

                            const records = Array.isArray(this.textDatas[type]) ? this.textDatas[type] : []
                            records.forEach((record, recordIndex) => {
                              this.applyFactorRecord(type, record, recordIndex + 1)
                            })
                            
                            this.disabled = false;
                            this.loading = false;    
                          
                            this.complte_TypeList[index] = 1

                            if (this.complte_TypeList.every(element => element === 1)) {
                              // 清楚计时器
                              clearInterval(pollData);
                            }
                          }else if(res.data.errCode == 204){
                            _this.$Notice.close('static')
                            this.$Notice.info({
                              name: 'static',
                              title: "Watershed factor extraction not completed yet!",
                              duration: 5,
                            });
                          }else {
                            // [修改说明] 提取失败后停止轮询
                            clearInterval(pollData);
                            if (_this._viewTablePoll1) {
                              clearInterval(_this._viewTablePoll1);
                              _this._viewTablePoll1 = null;
                            }
                            _this.stopAttributeWaitPoll();
                            _this.$Notice.close('static')
                            this.$Notice.error({
                              title: "Watershed factor extraction failed!",
                              duration: 0,
                            });
                          }
                        })
                        .catch(err=>{
                          console.log(err);
                          if (err && err.response) {
                            return;
                          }
                          clearInterval(pollData);
                          if (_this._viewTablePoll1) {
                            clearInterval(_this._viewTablePoll1);
                            _this._viewTablePoll1 = null;
                          }
                          _this.stopAttributeWaitPoll();
                          _this.$Notice.close('static')
                          this.$Notice.error({
                              title: "Watershed factor extraction failed!",
                              duration: 0,
                            });
                        });
                  }
              }
              //类型
              else {
                  console.log("类型") 
                  if (this.complte_TypeList[index] == 1 && this.oldPOIdata && JSON.stringify(this.oldPOIdata) === JSON.stringify(this.POIdata) && this.oldradius == this.radius && JSON.stringify(this.sourceSelectdata) === JSON.stringify(this.old_sourceSelectdata) && this.oldTypeList.length != 0 && this.containsArray(this.oldTypeList, this.TypeList)){
                      console.log(this.data)
                  }
                  else{
                      console.log("请求后端拉取计算结果")
                      this.old_sourceSelectdata = JSON.parse(JSON.stringify(this.sourceSelectdata));

                      let polling = new FormData();
                      polling.append("projectname", this.projectName);
                      polling.append("username", sessionStorage.getItem('username'));
                      polling.append('filepathandname',"data_prepare/spatial/" + type + "Static.txt") //生成的最后一个文件是txt文件，以此作为结束的标志
                      request.post("/Polling", polling)
                        .then(res=>{
                          // console.log(res.data.errCode);
                          if (res.data.errCode == 200) {
                            console.log(res.data.data)
                            const payload = Array.isArray(res.data.data) ? res.data.data : []
                            if (payload.length === 0 && this.POIdata && this.POIdata.length > 0) {
                              console.log(type + ' result is empty, keep waiting')
                              return
                            }
                            this.chartDatas[type] = payload
                            const pointIndex = Number(this.pointSelect) > 0 ? Number(this.pointSelect) - 1 : 0
                            this.chartData[type] = payload[pointIndex]
                            this.pointList = new Array(this.POIdata.length).fill(1).map((v, i) => ++i);
                            this.oldPOIdata = [...this.POIdata]
                            this.oldTypeList = [...this.TypeList]
                            this.oldradius = this.radius

                            
                            const records = Array.isArray(this.chartDatas[type]) ? this.chartDatas[type] : []
                            records.forEach((record, recordIndex) => {
                              const rowId = recordIndex + 1
                              this.applyFactorRecord(type, record, rowId)
                              const row = this._reportRows[rowId]
                              const columns = this.variables[type]
                              if (row && Array.isArray(columns)) {
                                columns.forEach(col => {
                                  if (row[col.key] == null || row[col.key] === '') row[col.key] = 0
                                })
                                this.$set(this._reportRows, rowId, Object.assign({}, row))
                              }
                            })

                            this.complte_TypeList[index] = 1

                            if (this.complte_TypeList.every(element => element === 1)) {
                              // 清楚计时器
                              clearInterval(pollData);
                            }
                          }else if(res.data.errCode == 204){
                            this.$Notice.close('static')
                            this.$Notice.info({
                              name: 'static',
                              title: "Watershed factor extraction not completed yet!",
                              duration: 5,
                            });
                          }else {
                            // [修改说明] 提取失败后停止轮询
                            clearInterval(pollData);
                            if (_this._viewTablePoll1) {
                              clearInterval(_this._viewTablePoll1);
                              _this._viewTablePoll1 = null;
                            }
                            _this.stopAttributeWaitPoll();
                            this.$Notice.close('static')
                            this.$Notice.error({
                              title: "Watershed factor extraction failed!",
                              duration: 0,
                            });
                          }
                        })
                        .catch(err=>{
                          console.log(err);
                          if (err && err.response) {
                            return;
                          }
                          clearInterval(pollData);
                          if (_this._viewTablePoll1) {
                            clearInterval(_this._viewTablePoll1);
                            _this._viewTablePoll1 = null;
                          }
                          _this.stopAttributeWaitPoll();
                          this.$Notice.close('static')
                          this.$Notice.error({
                              title: "Watershed factor extraction failed!",
                              duration: 0,
                          });
                        });
                  }
              }
            }
          }
        }, 5000); 
        this._viewTablePoll = pollData;
        
        // 轮询，数据完全拉取回来才渲染到表格中
        if(!this.complteAttributes){
          const pollData1 = setInterval(() => {
            // 当所有属性都提取完成，才渲染表单
            if (this.complte_TypeList.every(element => element === 1)) {
              this.complteAttributes = true
              clearInterval(pollData1);
              _this._viewTablePoll1 = null;
              _this.flushReportTable()
              if (!_this._attrNotified) {
                _this._attrNotified = true
                _this.$Notice.close('static')
                _this.$Notice.success({
                    name: 'attrDone',
                    title: 'Watershed attributes extraction completed!',
                    duration: 0,
                });
              }
            }
          }, 1000);
          this._viewTablePoll1 = pollData1;
        }
        
        console.log(this.data)
      }
      else if(!this.basinRespons){
        _this.$Notice.info({
          name: 'static',
          title: 'Extracting watershed, please wait!',
          duration: 0
        });
      }else{

      }

    },

    static(){
      if (this.extracting || !this.POIdata.length) {
        return;
      }
      this.extracting = true;
      this._basinLimitHit = false;
      this._watershedRequestPending = false;
      // [修改说明] 重复点击 Extract 时先清旧定时器，并重置表头/表数据，避免失败重试后列重复
      if (this._extractTimer1) {
        clearInterval(this._extractTimer1);
        this._extractTimer1 = null;
      }
      if (this._extractPollData) {
        clearInterval(this._extractPollData);
        this._extractPollData = null;
      }
      if (this._attrWaitPoll) {
        clearInterval(this._attrWaitPoll);
        this._attrWaitPoll = null;
      }
      this.$Notice.close('attrDone');
      this.$Notice.close('basinDone');
      if (this.drawingBasinLayerGroup) {
        this.drawingBasinLayerGroup.clearLayers();
      }
      this._basinNotified = false
      this._attrNotified = false
      this._attrChecking = false
      this.data = [];
      this.data_f = [];
      this._reportRows = {};
      this.columns = [
        {
          title: 'ID',
          key: 'ID',
          align: 'center',
          width: 50,
          fixed: 'left',
          sortable: true
        },
        {
          title: 'Topographical',
          align: 'center',
          children: this.Topographical
        },
      ];

      var radiusType = 1
      if( (this.clickEuRadius || this.clickFpRadius) ){
        if (this.clickEuRadius) {
          // 欧式距离
          radiusType = 1
        } else {
          // 流向距离
          radiusType = 2
        }
      }
      else{
        this.radius = "all"
      }

      this.basinRespons = false
      this.reportReady = false
      this.polldataState = false
      this.complteAttributes = false
      this.complte_TypeList = this.TypeList.map(() => 0);
      this.complte_watershedList = this.POIdata.map(() => 0);
      this.viewingBasin = {};
      this.basinViewBounds = {};

      console.log(this.sourceSelectdata)
      
      //JSON数组转字符串
      var dataStr = this.poiPayload(this.POIdata);
      console.log(dataStr);

      var _this = this;

      // console.log("------------------------------")
      // console.log(JSON.stringify(this.oldPOIdata) !== JSON.stringify(this.POIdata))
      // console.log(JSON.stringify(this.sourceSelectdata) !== JSON.stringify(this.old_sourceSelectdata))
      // console.log(this.oldradius != this.radius)
      // console.log(JSON.stringify(this.oldPOIdata))
      // console.log(JSON.stringify(this.POIdata))
      // console.log(JSON.stringify(this.sourceSelectdata))
      // console.log(JSON.stringify(this.old_sourceSelectdata))
      // console.log(this.oldradius)
      // console.log(this.radius)
      // console.log("------------------------------")

      //生成流域范围，并渲染
      if (JSON.stringify(this.oldPOIdata) !== JSON.stringify(this.POIdata) || JSON.stringify(this.sourceSelectdata) !== JSON.stringify(this.old_sourceSelectdata) || this.oldradius != this.radius){
        // this.$Spin.show({
        //   render: (h) => {
        //     return h('div', [
        //       h('Icon', {
        //         'class': 'demo-spin-icon-load',
        //         props: {
        //           type: 'ios-loading',
        //           size: 18
        //         }
        //       }),
        //       h('div', 'Obtaining watershed extent')
        //     ])
        //   }
        // });
        _this.$Notice.info({
            name: 'basin',
            title: 'Extracting watershed, please wait!',
            duration: 0
        });
        var successNum = 0

        console.log(this.POIdata);
        let params1 = new URLSearchParams();
        params1.append("basinType", this.basinType);
        var DEMsourcetype = "1"
        if (this.sourceSelectdata['dem'] != this.globalsourcedata['dem']) {
          DEMsourcetype = "2"
        }
        var dataStr = this.poiPayload(this.POIdata);
        

        params1.append("DEMsourcetype", DEMsourcetype);
        params1.append("radiusType", radiusType);
        params1.append("radius", this.radius);
        params1.append("pointdata", dataStr);
        params1.append("projectName", this.projectName);
        params1.append("username", sessionStorage.getItem('username'));

        const paramsObj = Object.fromEntries(params1.entries());
        console.log(paramsObj);
        // 一次请求所有个流域 不返回范围，在轮询时选择是否返回
        _this._watershedRequestPending = true
        request.post('/file/generateWatersheds', params1).then(function (res) {
          _this._watershedRequestPending = false
          var rows = res && res.data ? res.data : null
          if (!Array.isArray(rows)) {
            _this.stopExtractAfterFailure('Watershed extraction failed. Please select another outlet.')
            return
          }
          var failed = rows.filter(function (item) { return item && item.extractFailed })
          if (failed.length) {
            _this.stopExtractAfterFailure(failed[0].message)
            return
          }
          var limited = rows.filter(function (item) { return item && item.limitExceeded })
          if (!limited.length) return
          _this._basinLimitHit = true
          if (_this._extractTimer1) {
            clearInterval(_this._extractTimer1)
            _this._extractTimer1 = null
          }
          if (_this._extractPollData) {
            clearInterval(_this._extractPollData)
            _this._extractPollData = null
          }
          _this.extracting = false
          _this.basinRespons = false
          _this.clearAllPoints()
          _this.$Notice.close('basin')
          _this.showBasinLimitNotice(limited[0].message)
        }).catch(function () {
          _this._watershedRequestPending = false
          _this.stopExtractAfterFailure('Watershed extraction failed. Please select another outlet.')
        })
      }
      // 若流域已经提取完成
      else{
        this.basinRespons = true
        // this.staticDataModal = true
        this.$Notice.close('basin')
      }

      // 轮询。每5秒更新请求一次
      console.log("轮询流域提取状态")
      var _this = this
      this._extractTimer1 = window.setInterval(() => {
        setTimeout( () =>{
          var points = _this.POIdata || []
          if (!points.length) return
          // 每个点自己的缓冲区范围栅格都存在才算完成
          var checks = points.map(function (point) {
            var polling = new FormData();
            polling.append("projectname", _this.pointFolderName(point.lon, point.lat));
            polling.append("username", sessionStorage.getItem('username'));
            polling.append('filepathandname', "data_prepare/spatial/basin_buffer_" + _this.radius + ".tif")
            return request.post("/Polling", polling).then(function (res) {
              return res && res.data ? res.data.errCode : 204
            }).catch(function () {
              return 204
            })
          })
          Promise.all(checks).then(function (codes) {
            console.log(codes)
            if (_this._basinLimitHit) return
            if (codes.every(function (code) { return code == 200 })) {
                if (_this._watershedRequestPending) return
                clearInterval(_this._extractTimer1)
                _this._extractTimer1 = null
                _this.basinRespons = true
                _this.$Notice.close('basin')
                if (!_this._basinNotified) {
                  _this._basinNotified = true
                  _this.$Notice.success({
                      name: 'basinDone',
                      title: 'Watershed extraction completed!',
                      duration: 0
                  });
                }
            } else if (codes.some(function (code) { return code != 200 && code != 204 })) {
                clearInterval(_this._extractTimer1)
                _this._extractTimer1 = null
                _this.extracting = false
                _this.$Notice.error({
                  title: "Watershed extraction failed!",
                  duration: 0,
                });
            } else {
                console.log("继续轮询")
            }
          })
        }, 0);
      }, 5000);
      
      // // 原环境因子轮询算法
      // const pollData = setInterval(() => {
      //   // 如果data有值了，就清除定时器
      //   if (this.basinRespons) {

      //     _this.$Notice.info({
      //       name: 'static',
      //       title: '正在提取流域环境因子，请稍候！',
      //       duration: 5
      //     });

      //     //设置没被选中的type的图表div不显示
      //     // const notInObjKeys = this.TypeList.filter(value => !Object.keys(this.sourcedata).includes(value));
      //     const notInObjKeys = Object.keys(this.sourcedata).filter(key => !this.TypeList.includes(key));
      //     console.log("$$$$$$$$$$$$$$$$")
      //     console.log(notInObjKeys)
      //     // 不显示不展示的环境因子图表
      //     for(let notintype of notInObjKeys) {
      //       let chartdiv
      //       switch (notintype) {  
      //         case "Elevation":
      //           console.log("Elevation")
      //           chartdiv = 'elevationChartdiv'
      //           break;  
      //         case "NDVI":
      //           console.log("NDVI")
      //           chartdiv = 'NDVIChartdiv'
      //           break;  
      //         case "Landuse":
      //           console.log("Landuse")
      //           chartdiv = 'landuseChartdiv'
      //           break;   
      //         case "Soil":
      //           console.log("Soil")
      //           chartdiv = 'soilChartdiv'
      //           break;  
      //         case "Geological":
      //           console.log("Geological")
      //           chartdiv = 'geologicalChartdiv'
      //           break;  
      //         case "Porosity":
      //           console.log("Porosity")
      //           chartdiv = 'porosityChartdiv'
      //           break;    
      //         case "Subsurface Permeability":
      //           console.log("Subsurface Permeability")
      //           chartdiv = 'subsurfacePermeabilityChartdiv'
      //           break;    
      //         case "LAI":
      //           console.log("LAI")
      //           chartdiv = 'LAIChartdiv'
      //           break;    
      //         case "ET":
      //           console.log("ET")
      //           chartdiv = 'ETChartdiv'
      //           break;    
      //         case "EVI":
      //           console.log("EVI")
      //           chartdiv = 'EVIChartdiv'
      //           break;    
      //         case "NPP":
      //           console.log("NPP")
      //           chartdiv = 'NPPChartdiv'
      //           break;    
      //         case "Population Count":
      //           console.log("Population Count")
      //           chartdiv = 'populationCountChartdiv'
      //           break;    
      //         case "Population Density":
      //           console.log("Population Density")
      //           chartdiv = 'populationDensityChartdiv'
      //           break;    
      //       }
      //       let div = document.getElementById(chartdiv);
      //       div.style.display = 'none'; // 不显示，且不占据空间
      //     }
      //     console.log(this.TypeList)
      //     // 显示要展示的环境因子图表，并请求后端计算环境因子
      //     for (let type of this.TypeList) {
      //       let chartdiv;
      //       switch (type) {  
      //         case "Elevation":
      //           console.log("Elevation")
      //           chartdiv = 'elevationChartdiv'
      //           break;  
      //         case "NDVI":
      //           console.log("NDVI")
      //           chartdiv = 'NDVIChartdiv'
      //           break;  
      //         case "Landuse":
      //           console.log("Landuse")
      //           chartdiv = 'landuseChartdiv'
      //           break;   
      //         case "Soil":
      //           console.log("Soil")
      //           chartdiv = 'soilChartdiv'
      //           break;  
      //         case "Geological":
      //           console.log("Geological")
      //           chartdiv = 'geologicalChartdiv'
      //           break;  
      //         case "Porosity":
      //           console.log("Porosity")
      //           chartdiv = 'porosityChartdiv'
      //           break;    
      //         case "Subsurface Permeability":
      //           console.log("Subsurface Permeability")
      //           chartdiv = 'subsurfacePermeabilityChartdiv'
      //           break;    
      //         case "LAI":
      //           console.log("LAI")
      //           chartdiv = 'LAIChartdiv'
      //           break;    
      //         case "ET":
      //           console.log("ET")
      //           chartdiv = 'ETChartdiv'
      //           break;    
      //         case "EVI":
      //           console.log("EVI")
      //           chartdiv = 'EVIChartdiv'
      //           break;    
      //         case "NPP":
      //           console.log("NPP")
      //           chartdiv = 'NPPChartdiv'
      //           break;    
      //         case "Population Count":
      //           console.log("Population Count")
      //           chartdiv = 'populationCountChartdiv'
      //           break;    
      //         case "Population Density":
      //           console.log("Population Density")
      //           chartdiv = 'populationDensityChartdiv'
      //           break;    
      //       }
      //       console.log(type)
      //       let div = document.getElementById(chartdiv);
      //       div.style.display = 'block'; // 显示，且占据空间

      //       let chartInstance
      //       switch (type) {  
      //         case "Elevation":
      //           console.log("Elevation")
      //           chartInstance = echarts.getInstanceByDom(document.getElementById('elevationChart'));
      //           break;  
      //         case "NDVI":
      //           console.log("NDVI")
      //           chartInstance = echarts.getInstanceByDom(document.getElementById('NDVIChart'));
      //           break;  
      //         case "Landuse":
      //           console.log("Landuse")
      //           chartInstance = echarts.getInstanceByDom(document.getElementById('landuseChart'));
      //           break;   
      //         case "Soil":
      //           console.log("Soil")
      //           chartInstance = echarts.getInstanceByDom(document.getElementById('soilChart'));
      //           break;  
      //         case "Geological":
      //           console.log("Geological")
      //           chartInstance = echarts.getInstanceByDom(document.getElementById('geologicalChart'));
      //           break;  
      //         case "Porosity":
      //           console.log("Porosity")
      //           chartInstance = echarts.getInstanceByDom(document.getElementById('porosityChart'));
      //           break;    
      //         case "LAI":
      //           console.log("LAI")
      //           chartInstance = echarts.getInstanceByDom(document.getElementById('LAIChart'));
      //           break;    
      //         case "NPP":
      //           console.log("NPP")
      //           chartInstance = echarts.getInstanceByDom(document.getElementById('NPPChart'));
      //           break;    
      //         case "EVI":
      //           console.log("EVI")
      //           chartInstance = echarts.getInstanceByDom(document.getElementById('EVIChart'));
      //           break;    
      //         case "ET":
      //           console.log("ET")
      //           chartInstance = echarts.getInstanceByDom(document.getElementById('ETChart'));
      //           break;    
      //         case "Subsurface Permeability":
      //           console.log("Subsurface Permeability")
      //           chartInstance = echarts.getInstanceByDom(document.getElementById('subsurfacePermeabilityChart'));
      //           break;    
      //         case "Population Count":
      //           console.log("Population Count")
      //           chartInstance = echarts.getInstanceByDom(document.getElementById('populationCountChart'));
      //           break;    
      //         case "Population Density":
      //           console.log("Population Density")
      //           chartInstance = echarts.getInstanceByDom(document.getElementById('populationDensityChart'));
      //           break;    

                
      //       }
      //       console.log(type)
      //       console.log(chartInstance)
      //       console.log(this.oldradius)
      //       console.log(this.radius)
      //       console.log(this.oldradius != this.radius)

      //       chartInstance.showLoading();
            
      //       // 数值型
      //       if (type == "Elevation" || type == "NDVI" ||  type == "Porosity" ||  type == "LAI" ||  type == "EVI" ||  type == "ET" ||  type == "NPP" ||  type == "Subsurface Permeability" || type == "Population Count"|| type == "Population Density") {
      //           // 上一次TypeSelect是否包含当前选中的所有Type
      //           if (this.oldPOIdata && JSON.stringify(this.oldPOIdata) === JSON.stringify(this.POIdata) && this.textDatas[type].length != 0 && this.oldradius == this.radius && JSON.stringify(this.sourceSelectdata) === JSON.stringify(this.old_sourceSelectdata) && this.oldTypeList.length != 0 && this.containsArray(this.oldTypeList, this.TypeList)){
      //               this.textData[type] = this.textDatas[type][this.pointSelect - 1]
      //               console.log(this.textData[type])
      //               var option;
      //               chartInstance.clear();
      //               var max = ""
      //               var mean = ""
      //               var min = ""
      //               if (this.textData[type] != undefined) {
      //                 var max = this.textData[type].max
      //                 var mean = this.textData[type].mean
      //                 var min = this.textData[type].min
      //               }

      //               option = {
      //                   title: {
      //                     text: type,
      //                     left: 'center'
      //                   },
      //                   radar: {
      //                       // shape: 'circle',
      //                       indicator: [
      //                           { name: 'mean', max: max},
      //                           { name: 'max', max: max},
      //                           { name: 'min', max: max}
      //                       ]
      //                   },
      //                   tooltip: {
      //                       trigger: 'item',
      //                       textStyle:{fontSize: 12}
      //                   },
      //                   series: [
      //                       {
      //                       type: 'radar',
      //                       data: [
      //                           {
      //                               value: [mean, max, min],
      //                               name: type
      //                           }
      //                       ]
      //                       }
      //                   ]
      //               };
      //               option && chartInstance.setOption(option);
      //               chartInstance.hideLoading();
      //               if (type == this.TypeList[this.TypeList.length - 1]){
      //                 _this.$Notice.close('static')
      //                 _this.$Notice.success({
      //                     title: '流域环境因子提取完成！',
      //                     duration: 5
      //                 });
      //               }
      //           }
      //           else{
      //               console.log("请求后端")
      //               this.old_sourceSelectdata = JSON.parse(JSON.stringify(this.sourceSelectdata));

      //               let params = new URLSearchParams();
      //               params.append("basinType", this.basinType);
      //               let sourcetype = "1"
      //               if (this.sourceSelectdata[type] != this.globalsourcedata[type] || (type == "Elevation" && this.sourceSelectdata['dem'] != this.globalsourcedata['dem'])) {
      //                 sourcetype = "2"
      //               }
      //               console.log(sourcetype)
      //               params.append("sourcetype", sourcetype);
      //               params.append("type", type);
      //               params.append("radius", this.radius);
      //               params.append("pointdata", dataStr);
      //               params.append("projectName", this.projectName);
      //               params.append("username", sessionStorage.getItem('username'));
      //               request.post('/file/statisticsNDVI', params)

      //               // 轮询
      //               console.log("轮询")
      //               let current_type = type
      //               let timer2 = window.setInterval(() => {
      //                 setTimeout( () =>{
      //                   let polling = new FormData();
      //                   polling.append("projectname", this.projectName);
      //                   polling.append("username", sessionStorage.getItem('username'));
      //                   polling.append('filepathandname',"data_prepare/spatial/" + type + "Static.txt") //生成的最后一个文件是txt文件，以此作为结束的标志
      //                   request.post("/Polling", polling)
      //                     .then(res=>{
      //                       console.log(res.data.errCode);
      //                       if (res.data.errCode == 200) {
      //                         this.basinRespons = true
      //                         _this.$Notice.success({
      //                           title: current_type + '环境因子提取成功！',
      //                           duration: 5
      //                         });
      //                         // 清除定时器
      //                         clearInterval(timer2)
      //                         console.log(res.data)
      //                         this.textDatas[type] = res.data.data
      //                         this.textData[type] = res.data.data[this.pointSelect - 1]
      //                         this.pointList = new Array(this.POIdata.length).fill(1).map((v, i) => ++i);
      //                         this.oldPOIdata = [...this.POIdata]
      //                         this.oldTypeList = [...this.TypeList]
      //                         this.oldradius = this.radius
      //                         // 向div中添加文字  
      //                         // myDiv.innerHTML = JSON.stringify(this.textData[type])
      //                         var option;
      //                         chartInstance.clear();
      //                         // chartInstance.showLoading();
      //                         var max = ""
      //                         var mean = ""
      //                         var min = ""
      //                         if (this.textData[type] != undefined) {
      //                           var max = this.textData[type].max
      //                           var mean = this.textData[type].mean
      //                           var min = this.textData[type].min
      //                         }
                              
      //                         option = {
      //                             title: {
      //                               text: type,
      //                               left: 'center'
      //                             },
      //                             radar: {
      //                                 // shape: 'circle',
      //                                 indicator: [
      //                                     { name: 'mean', max: max},
      //                                     { name: 'max', max: max},
      //                                     { name: 'min', max: max}
      //                                 ]
      //                             },
      //                             tooltip: {
      //                                 trigger: 'item',
      //                                 textStyle:{fontSize: 10}
      //                             },
      //                             series: [
      //                                 {
      //                                 type: 'radar',
      //                                 data: [
      //                                     {
      //                                         value: [mean, max, min],
      //                                         name: type
      //                                     }
      //                                 ]
      //                                 }
      //                             ]
      //                         };
      //                         option && chartInstance.setOption(option);
      //                         chartInstance.hideLoading();
      //                         this.disabled = false;
      //                         this.loading = false;    
      //                         if (type == this.TypeList[this.TypeList.length - 1]){
      //                           _this.$Notice.close('static')
      //                           _this.$Notice.success({
      //                               title: '流域环境因子提取完成！',
      //                               duration: 5
      //                           });
      //                         }
      //                       }else if(res.data.errCode == 204){
      //                         // 继续轮询
      //                         console.log("继续轮询")
      //                       }else {
      //                         this.$Notice.success({
      //                           title: "结果计算失败",
      //                           duration: 5,
      //                         });
      //                       }
      //                     })
      //                     .catch(err=>{
      //                       console.log(err);
      //                       // 清除定时器
      //                       clearInterval(timer2)
      //                       confirm('运行失败!');
      //                     });
      //                 }, 0);
      //               }, 5000);
      //           }
      //       }
      //       //类型
      //       else {
      //           console.log("进去了") 
      //           if (this.oldPOIdata && JSON.stringify(this.oldPOIdata) === JSON.stringify(this.POIdata) && this.chartDatas[type].length != 0 && this.oldradius == this.radius && JSON.stringify(this.sourceSelectdata) === JSON.stringify(this.old_sourceSelectdata) && this.oldTypeList.length != 0 && this.containsArray(this.oldTypeList, this.TypeList)){
      //               this.disabled = false;
      //               this.chartData[type] = this.chartDatas[type][this.pointSelect - 1]
      //               chartInstance.clear();
      //               var option;
      //               option = {
      //                   // legend: {
      //                   //     top: 'bottom'
      //                   // },
      //                   title: {
      //                     text: type,
      //                     left: 'center'
      //                   },
      //                   labelLine: {
      //                       normal: {
      //                           length: 5,  // 调整线长，根据需求设置合适的值
      //                           length2: 5  // 调整线的第二段长度，这样可以更好地控制线条在饼图外的长度
      //                       }
      //                   },
      //                   tooltip: {
      //                       trigger: 'item',
      //                       formatter: '{b} : {d}%',
      //                       textStyle:{
      //                           fontSize: 12
      //                       }
      //                   },
      //                   label: {
      //                       normal: {
      //                           show: true,
      //                           textStyle: {
      //                               fontSize: 3 // 调整字号大小
      //                           }
      //                       }
      //                   },
      //                   // toolbox: {
      //                   //     show: true,
      //                   //     feature: {
      //                   //         mark: { show: true },
      //                   //         dataView: { show: true, readOnly: false },
      //                   //         restore: { show: true },
      //                   //         saveAsImage: { show: true }
      //                   //     }
      //                   // },
      //                   series: [
      //                       {
      //                           name: 'Nightingale Chart',
      //                           type: 'pie',
      //                           radius: [40, 100],
      //                           center: ['50%', '50%'],
      //                           roseType: 'radius',
      //                           itemStyle: {
      //                               borderRadius: 8
      //                           },
      //                           data: this.chartData[type]
      //                       }
      //                   ]
      //               };
      //               option && chartInstance.setOption(option);
      //               chartInstance.hideLoading();
      //               this.loading = false;
      //               if (type == this.TypeList[this.TypeList.length - 1]){
      //                 this.$Notice.close('static')
      //                 _this.$Notice.success({
      //                   title: '流域环境因子提取完成！',
      //                   duration: 5
      //                 });
      //               }
      //           }
      //           else{
      //               console.log("请求后端")
      //               this.old_sourceSelectdata = JSON.parse(JSON.stringify(this.sourceSelectdata));
      //               let params = new URLSearchParams();
      //               params.append("basinType", this.basinType);
      //               let sourcetype = "1"
      //               if (this.sourceSelectdata[type] != this.globalsourcedata[type]) {
      //                 sourcetype = "2"
      //               }
      //               console.log(sourcetype)
      //               params.append("sourcetype", sourcetype);
      //               params.append("type", type);
      //               params.append("radius", this.radius);
      //               params.append("pointdata", dataStr);
      //               params.append("projectName", this.projectName);
      //               params.append("username", sessionStorage.getItem('username'));
      //               request.post('/file/statisticsLandUseSta', params)
                        
                    
      //               // 轮询
      //               console.log("轮询")
      //               let timer = window.setInterval(() => {
      //                 setTimeout( () =>{
      //                   let polling = new FormData();
      //                   polling.append("projectname", this.projectName);
      //                   polling.append("username", sessionStorage.getItem('username'));
      //                   polling.append('filepathandname',"data_prepare/spatial/" + type + "Static.txt") //生成的最后一个文件是txt文件，以此作为结束的标志
      //                   request.post("/Polling", polling)
      //                     .then(res=>{
      //                       // console.log(res.data.errCode);
      //                       if (res.data.errCode == 200) {
      //                         // 清除定时器
      //                         clearInterval(timer)
                              
      //                         this.basinRespons = true;
      //                         _this.$Notice.success({
      //                           title: type + '环境因子提取成功！',
      //                           duration: 5
      //                         });

      //                         console.log(res.data.data)
      //                         this.chartDatas[type] = res.data.data
      //                         this.chartData[type] = res.data.data[this.pointSelect - 1]
      //                         this.pointList = new Array(this.POIdata.length).fill(1).map((v, i) => ++i);
      //                         this.oldPOIdata = [...this.POIdata]
      //                         this.oldTypeList = [...this.TypeList]
      //                         this.oldradius = this.radius
      //                         chartInstance.clear();
      //                         var option;
      //                         option = {
      //                             // legend: {
      //                             //     top: 'bottom'
      //                             // },
      //                             title: {
      //                                 text: type,
      //                                 left: 'center'
      //                               },
      //                             labelLine: {
      //                                 normal: {
      //                                     length: 5,  // 调整线长，根据需求设置合适的值
      //                                     length2: 5
      //                                 }
      //                             },
      //                             label: {
      //                                 normal: {
      //                                     show: true,
      //                                     textStyle: {
      //                                         fontSize: 3 // 调整字号大小
      //                                     }
      //                                 }
      //                             },
      //                             tooltip: {
      //                                 trigger: 'item',
      //                                 formatter: '{b} : {d}%',
      //                                 textStyle:{
      //                                     fontSize: 12
      //                                 }
      //                             },
      //                             // toolbox: {
      //                             //     show: true,
      //                             //     feature: {
      //                             //         mark: { show: true },
      //                             //         dataView: { show: true, readOnly: false },
      //                             //         restore: { show: true },
      //                             //         saveAsImage: { show: true }
      //                             //     }
      //                             // },
      //                             series: [
      //                                 {
      //                                     name: 'Nightingale Chart',
      //                                     type: 'pie',
      //                                     radius: [40, 100],
      //                                     center: ['50%', '50%'],
      //                                     roseType: 'radius',
      //                                     itemStyle: {
      //                                         borderRadius: 8
      //                                     },
      //                                     data: this.chartData[type]
      //                                 }
      //                             ]
      //                         };
      //                         option && chartInstance.setOption(option);
      //                         chartInstance.hideLoading();
      //                         if (type == this.TypeList[this.TypeList.length - 1]){
      //                           this.$Notice.close('static')
      //                           _this.$Notice.success({
      //                               title: '流域环境因子提取完成！',
      //                               duration: 5,
      //                           });
      //                         }  
      //                       }else if(res.data.errCode == 204){
      //                         // 继续轮询
      //                         console.log("继续轮询")
      //                       }else {
      //                         this.$Notice.success({
      //                           title: "结果计算失败",
      //                           duration: 5,
      //                         });
      //                       }
      //                     })
      //                     .catch(err=>{
      //                       console.log(err);
      //                       confirm('运行失败!');
      //                       // 清除定时器
      //                       clearInterval(timer)
      //                     });
      //                 }, 0);
      //               }, 2000);
                     
      //           }
      //       }
      //     }
      //     clearInterval(pollData);
      //   }
      // }, 10000); // 每隔10秒检查一次

      // 现环境因子轮询算法：只提交计算请求，不轮询。轮询放在viewdata中

      // 
      this._extractPollData = setInterval(() => {
        // 当流域范围提取完成后请求后端提取流域属性
        if (this.basinRespons) {
          // 清楚计时器
          clearInterval(this._extractPollData);
          this._extractPollData = null;

          _this.$Notice.info({
            name: 'static',
            title: 'Extracting watershed attributes, please wait!',
            duration: 0
          });
          
          console.log(this.TypeList)
          // [修改说明] 重建表头后再按 TypeList 追加列，避免重复 Extract 导致列重复
          this.columns = [
            {
              title: 'ID',
              key: 'ID',
              align: 'center',
              width: 50,
              fixed: 'left',
              sortable: true
            },
            {
              title: 'Topographical',
              align: 'center',
              children: this.Topographical
            },
          ];
          // 显示要展示的环境因子图表，并请求后端计算环境因子
          for (let type of this.TypeList) {
            //改变报表显示的列
            if (type == "Elevation" || type == "Slope" || type == "Area"){

            }
            else if (!this.columns.some(col => col.title === type)){
              this.columns.push({
                title:  type,
                align: 'center',
                children: this.variables[type]
              })
            }
            
            // 数值型
            if (type == "Glacier" || type == "Permafrost" || type == "Climate" ||type == "Human Footprint 2009" || type == "Total GDP 2015" || type == "Per Capita GDP 2015" || type == "HDI 2009" || type == "Nighttime Lights 2013" || type == "Road Density" || type == "Elevation" || type == "Slope" || type == "Area" || type == "NDVI" ||  type == "Porosity" ||  type == "LAI" ||  type == "EVI" ||  type == "ET" ||  type == "NPP" ||  type == "GPP" ||  type == "Subsurface Permeability" || type == "Population Count"|| type == "Population Density"|| type == "Soil Properties") {
                // 上一次TypeSelect是否包含当前选中的所有Type
                if (this.oldPOIdata && JSON.stringify(this.oldPOIdata) === JSON.stringify(this.POIdata) && this.textDatas[type].length != 0 && this.oldradius == this.radius && JSON.stringify(this.sourceSelectdata) === JSON.stringify(this.old_sourceSelectdata) && this.oldTypeList.length != 0 && this.containsArray(this.oldTypeList, this.TypeList)){
                    // this.textData[type] = this.textDatas[type][this.pointSelect - 1]
                    // console.log(this.textData[type])
                    // var option;
                    // var max = ""
                    // var mean = ""
                    // var min = ""
                    // if (this.textData[type] != undefined) {
                    //   var max = this.textData[type].max
                    //   var mean = this.textData[type].mean
                    //   var min = this.textData[type].min
                    // }

                    // option = {
                    //     title: {
                    //       text: type,
                    //       left: 'center'
                    //     },
                    //     radar: {
                    //         // shape: 'circle',
                    //         indicator: [
                    //             { name: 'mean', max: max},
                    //             { name: 'max', max: max},
                    //             { name: 'min', max: max}
                    //         ]
                    //     },
                    //     tooltip: {
                    //         trigger: 'item',
                    //         textStyle:{fontSize: 12}
                    //     },
                    //     series: [
                    //         {
                    //         type: 'radar',
                    //         data: [
                    //             {
                    //                 value: [mean, max, min],
                    //                 name: type
                    //             }
                    //         ]
                    //         }
                    //     ]
                    // };
                    // option && chartInstance.setOption(option);
                    // chartInstance.hideLoading();
                }
                else{
                    console.log("请求后端")
                    console.log(type)
                    this.old_sourceSelectdata = JSON.parse(JSON.stringify(this.sourceSelectdata));

                    let params = new URLSearchParams();
                    params.append("basinType", this.basinType);
                    let sourcetype = "1"
                    if (this.sourceSelectdata[type] != this.globalsourcedata[type]) {
                      sourcetype = "2"
                    }
                    console.log(sourcetype)
                    params.append("sourcetype", sourcetype);
                    params.append("type", type);
                    params.append("radius", this.radius);
                    params.append("pointdata", dataStr);
                    params.append("projectName", this.projectName);
                    params.append("username", sessionStorage.getItem('username'));
                    request.post('/file/statisticsNDVI', params).catch(() => {})
                }
            }
            //类型
            else {
                console.log("类型") 
                if (this.oldPOIdata && JSON.stringify(this.oldPOIdata) === JSON.stringify(this.POIdata) && this.chartDatas[type].length != 0 && this.oldradius == this.radius && JSON.stringify(this.sourceSelectdata) === JSON.stringify(this.old_sourceSelectdata) && this.oldTypeList.length != 0 && this.containsArray(this.oldTypeList, this.TypeList)){
                    this.disabled = false;
                    this.chartData[type] = this.chartDatas[type][this.pointSelect - 1]
                    var option;
                    option = {
                        // legend: {
                        //     top: 'bottom'
                        // },
                        title: {
                          text: type,
                          left: 'center'
                        },
                        labelLine: {
                            normal: {
                                length: 5,  // 调整线长，根据需求设置合适的值
                                length2: 5  // 调整线的第二段长度，这样可以更好地控制线条在饼图外的长度
                            }
                        },
                        tooltip: {
                            trigger: 'item',
                            formatter: '{b} : {d}%',
                            textStyle:{
                                fontSize: 12
                            }
                        },
                        label: {
                            normal: {
                                show: true,
                                textStyle: {
                                    fontSize: 3 // 调整字号大小
                                }
                            }
                        },
                        // toolbox: {
                        //     show: true,
                        //     feature: {
                        //         mark: { show: true },
                        //         dataView: { show: true, readOnly: false },
                        //         restore: { show: true },
                        //         saveAsImage: { show: true }
                        //     }
                        // },
                        series: [
                            {
                                name: 'Nightingale Chart',
                                type: 'pie',
                                radius: [40, 100],
                                center: ['50%', '50%'],
                                roseType: 'radius',
                                itemStyle: {
                                    borderRadius: 8
                                },
                                data: this.chartData[type]
                            }
                        ]
                    };
                    option && chartInstance.setOption(option);
                    chartInstance.hideLoading();
                    this.loading = false;
                }
                else{
                    console.log("请求后端")
                    this.old_sourceSelectdata = JSON.parse(JSON.stringify(this.sourceSelectdata));
                    let params = new URLSearchParams();
                    params.append("basinType", this.basinType);
                    let sourcetype = "1"
                    if (this.sourceSelectdata[type] != this.globalsourcedata[type]) {
                      sourcetype = "2"
                    }
                    console.log(sourcetype)
                    params.append("sourcetype", sourcetype);
                    params.append("type", type);
                    params.append("radius", this.radius);
                    params.append("pointdata", dataStr);
                    params.append("projectName", this.projectName);
                    params.append("username", sessionStorage.getItem('username'));
                    request.post('/file/statisticsLandUseSta', params).catch(() => {})
                }
            }
          }
          // [修改说明] 提交属性计算后自动轮询结果文件，完成后永久提示（不再依赖打开 View Table）
          this.waitAttributeExtractionDone();
        }
      }, 10000); // 每隔10秒检查一次，是否发送计算流域属性请求
    },
    // [修改说明] 停止属性结果等待轮询
    stopAttributeWaitPoll() {
      if (this._attrWaitPoll) {
        clearInterval(this._attrWaitPoll);
        this._attrWaitPoll = null;
      }
      if (this._extractPollData) {
        clearInterval(this._extractPollData);
        this._extractPollData = null;
      }
      if (this._extractTimer1) {
        clearInterval(this._extractTimer1);
        this._extractTimer1 = null;
      }
      if (this._viewTablePoll) {
        clearInterval(this._viewTablePoll);
        this._viewTablePoll = null;
      }
      if (this._viewTablePoll1) {
        clearInterval(this._viewTablePoll1);
        this._viewTablePoll1 = null;
      }
    },
    // 结果文件没生成前，轮询出现 500/502 只表示网关或后端仍忙，继续等，不当成提取失败
    waitAttributeExtractionDone() {
      this.stopAttributeWaitPoll();
      const _this = this;
      this._attrWaitPoll = setInterval(() => {
        if (_this._attrNotified || _this._attrChecking) return;
        if (!_this.TypeList || _this.TypeList.length === 0) {
          return;
        }
        _this._attrChecking = true
        const checks = _this.TypeList.map((type) => {
          const polling = new FormData();
          polling.append("projectname", _this.projectName);
          polling.append("username", sessionStorage.getItem('username'));
          polling.append('filepathandname', "data_prepare/spatial/" + type + "Static.txt");
          return request.post("/Polling", polling)
            .then(res => {
              if (!res || !res.data) return 'pending';
              if (res.data.errCode == 200) return 'ok';
              if (res.data.errCode == 204) return 'pending';
              return 'fail';
            })
            .catch(() => 'pending');
        });
        Promise.all(checks).then((results) => {
          if (_this._attrNotified) return;
          if (results.some(r => r === 'fail')) {
            _this.stopAttributeWaitPoll();
            _this.$Notice.close('static');
            _this.extracting = false;
            _this.$Notice.error({
              name: 'attrDone',
              title: 'Watershed factor extraction failed!',
              duration: 0
            });
            return;
          }
          if (results.length > 0 && results.every(r => r === 'ok')) {
            _this._attrNotified = true
            clearInterval(_this._attrWaitPoll);
            _this._attrWaitPoll = null;
            _this.extracting = false;
            _this.reportReady = true;
            // 结果文件已就绪。表数据仍由 View report 拉取。完成提示只弹一次
            _this.$Notice.close('static');
            _this.$Notice.close('attrDone');
            _this.$Notice.success({
              name: 'attrDone',
              title: 'Watershed attributes extraction completed!',
              duration: 0
            });
          }
        }).finally(() => {
          _this._attrChecking = false
        });
      }, 5000);
    },
    containsArray(superset, subset) {
      return subset.every(value => superset.includes(value));
    },
    // 弃用
    pointSelectChange() {
      console.log("pointSelectChange")
      for (let type of this.TypeList) {
        let chartInstance
        switch (type) {  
          case "Elevation":
            console.log("Elevation")
            chartInstance = echarts.getInstanceByDom(document.getElementById('elevationChart'));
            break;  
          case "NDVI":
            console.log("NDVI")
            chartInstance = echarts.getInstanceByDom(document.getElementById('NDVIChart'));
            break;  
          case "Landuse":
            console.log("Landuse")
            chartInstance = echarts.getInstanceByDom(document.getElementById('landuseChart'));
            break;   
          case "Soiltype":
            console.log("Soil")
            chartInstance = echarts.getInstanceByDom(document.getElementById('soilChart'));
            break;  
          case "Geological":
            console.log("Geological")
            chartInstance = echarts.getInstanceByDom(document.getElementById('geologicalChart'));
            break;  
          case "Porosity":
            console.log("Porosity")
            chartInstance = echarts.getInstanceByDom(document.getElementById('porosityChart'));
            break;
          case "LAI":
            console.log("LAI")
            chartInstance = echarts.getInstanceByDom(document.getElementById('LAIChart'));
            break;    
          case "NPP":
            console.log("NPP")
            chartInstance = echarts.getInstanceByDom(document.getElementById('NPPChart'));
            break;    
          case "EVI":
            console.log("EVI")
            chartInstance = echarts.getInstanceByDom(document.getElementById('EVIChart'));
            break;    
          case "ET":
            console.log("ET")
            chartInstance = echarts.getInstanceByDom(document.getElementById('ETChart'));
            break;    
          case "Subsurface Permeability":
            console.log("Subsurface Permeability")
            chartInstance = echarts.getInstanceByDom(document.getElementById('subsurfacePermeabilityChart'));
            break;    
          case "Population Count":
            console.log("Population Count")
            chartInstance = echarts.getInstanceByDom(document.getElementById('populationCountChart'));
            break;    
          case "Population Density":
            console.log("Population Density")
            chartInstance = echarts.getInstanceByDom(document.getElementById('populationDensityChart'));
            break;    
            
        }
        chartInstance.showLoading();
        console.log(this.pointSelect)
        if ( type == "Elevation" || type == "NDVI" ||  type == "Porosity" ||  type == "LAI" ||  type == "EVI" ||  type == "ET" ||  type == "NPP" ||  type == "Subsurface Permeability" 
        || type == "Population Count"|| type == "Population Density" ) {
            // 简单插入文本
            // var myDiv = document.getElementById('landuseChart');  
            // this.textData[this.typeSelect] = this.textDatas[this.typeSelect][this.pointSelect - 1]
            // myDiv.innerHTML = JSON.stringify(this.textData[this.typeSelect])
            this.textData[type] = this.textDatas[type][this.pointSelect - 1]
            console.log(this.textData[type])
            var option;
            chartInstance.clear();
            var max = this.textData[type].max
            var mean = this.textData[type].mean
            var min = this.textData[type].min

            option = {
                title: {
                  text: type,
                  left: 'center'
                },
                radar: {
                    // shape: 'circle',
                    indicator: [
                        { name: 'mean', max: max},
                        { name: 'max', max: max},
                        { name: 'min', max: max}
                    ]
                },
                tooltip: {
                    trigger: 'item',
                    textStyle:{fontSize: 10}
                },
                series: [
                    {
                    type: 'radar',
                    data: [
                        {
                            value: [mean, max, min],
                            name: type
                        }
                    ]
                    }
                ]
            };
            option && chartInstance.setOption(option);
            chartInstance.hideLoading();
        }else {
            this.chartData[type] = this.chartDatas[type][this.pointSelect - 1]
            // var chartDom = document.getElementById('landuseChart');
            // var myChart = echarts.init(chartDom);
            var option;
            chartInstance.clear();
            option = {
                title: {
                  text: type,
                  left: 'center'
                },
                labelLine: {
                    normal: {
                        length: 5,  // 调整线长，根据需求设置合适的值
                        length2: 5
                    }
                },
                label: {
                    normal: {
                        show: true,
                        textStyle: {
                            fontSize: 3 // 调整字号大小
                        }
                    }
                },
                series: [
                    {
                        type: 'pie',
                        radius: [40, 100],
                        center: ['50%', '50%'],
                        roseType: 'area',
                        itemStyle: {
                            borderRadius: 8
                        },
                        data: this.chartData[type]
                    }
                ]
            };
            option && chartInstance.setOption(option);
            chartInstance.hideLoading();
        }

        var lat = this.POIdata[this.pointSelect - 1].lat;
        var lon = this.POIdata[this.pointSelect - 1].lon;
        this.mapCM.flyTo(new L.LatLng(lat, lon), 8)
      }
    },
    //弃用
    initChart() {
        // $('#landuseChart').css('height', '200px')
        console.log("初始化图表")
        var chartDom = document.getElementById('NDVIChart');
        var myChart = echarts.init(chartDom);

        chartDom = document.getElementById('landuseChart');
        myChart = echarts.init(chartDom);

        chartDom = document.getElementById('soilChart');
        myChart = echarts.init(chartDom);

        chartDom = document.getElementById('porosityChart');
        myChart = echarts.init(chartDom);

        chartDom = document.getElementById('geologicalChart');
        myChart = echarts.init(chartDom);

        chartDom = document.getElementById('LAIChart');
        myChart = echarts.init(chartDom);

        chartDom = document.getElementById('EVIChart');
        myChart = echarts.init(chartDom);

        chartDom = document.getElementById('ETChart');
        myChart = echarts.init(chartDom);

        chartDom = document.getElementById('NPPChart');
        myChart = echarts.init(chartDom);

        chartDom = document.getElementById('subsurfacePermeabilityChart');
        myChart = echarts.init(chartDom);

        chartDom = document.getElementById('populationCountChart');
        myChart = echarts.init(chartDom);

        chartDom = document.getElementById('populationDensityChart');
        myChart = echarts.init(chartDom);

        chartDom = document.getElementById('elevationChart');
        myChart = echarts.init(chartDom);
        
        // this.chart = myChart
    },
    selectPOISwitchOff() {
      this.selectPOISwitch = false
    },
    switchChange() {
      if (this.selectPOISwitch) {
        eventBus.$emit("change-cursor");
        this.riverShowTemp = false;
      } else {
        eventBus.$emit("change-cursor-pointer");
      }
    },
    exportData (type) {
        if (type === 1) {
            this.$refs.table.exportCsv({
                filename: 'The original data'
            });
        } else if (type === 2) {
            this.$refs.table.exportCsv({
                filename: 'Sorting and filtering data',
                original: false
            });
        } else if (type === 3) {
            this.$refs.table.exportCsv({
                filename: 'Custom data',
                columns: this.columns8.filter((col, index) => index < 4),
                data: this.data7.filter((data, index) => index < 4)
            });
        }
    },
    async exportShpData() {
      try {
        // 第一步：请求打包文件
        const params1 = new URLSearchParams();
        params1.append("projectname1", this.projectName);
        params1.append("username1", sessionStorage.getItem('username'));
        
        const packResponse = await request.post('/file/DownloadBasinshps', params1);
        
        if (packResponse.data.errCode !== 200) {
          this.$Message.error({
            content: 'File packaging failed!',
            duration: 5
          });
          return;
        }
        
        this.$Message.success({
          content: 'File packaging succeeded!',
          duration: 5
        });
        
        // 第二步：下载打包好的文件
        const params2 = new URLSearchParams();
        params2.append("filename", "basin_shp");
        params2.append("projectname1", this.projectName);
        params2.append("username1", sessionStorage.getItem('username'));
        
        // const downloadResponse = await request.post('/infboy/downZip', params2);
        
        // if (downloadResponse.data.errCode === 200) {
        //   this.$Message.success({
        //     content: '文件下载完成！',
        //     duration: 5
        //   });
        // } else {
        //   this.$Message.error({
        //     content: '文件下载失败！',
        //     duration: 5
        //   });
        // }

        request.post("/file/downloadBasinshps", params2, {
              responseType: 'blob'
            },
          )
          .then(res => {
            var fileName = "basin_shp.zip";
            var fileURL = window.URL.createObjectURL(new Blob([res.data], { type: 'application/zip' }));
            var fileLink = document.createElement('a');
            fileLink.href = fileURL;
            fileLink.setAttribute('download', fileName);
            document.body.appendChild(fileLink);
            fileLink.click();
            // 下载完成移除元素
            // document.body.removeChild(a);
            // 释放掉blob对象
            window.URL.revokeObjectURL(fileURL);
          })
          .catch(e => {
            this.$Notice.error('Failed to download the file');
          })
        } catch (error) {
          console.error(error);
          this.$Message.error('Operation failed.');
        }
    } 
  },
}
</script>

<style scoped>
.ivu-select-dropdown {
  max-height: 200px; /* 设置下拉菜单的最大高度 */
  overflow: auto; /* 添加滚动条 */
}
</style>

<style>
/* .ivu-divider-horizontal.ivu-divider-with-text-left{
      margin: 16px 0px 10px 0px;
  } */
.ivu-btn {
  padding: 0px 9px;
}

.ivu-tabs-nav-wrap {
  text-align: center;
}

.ivu-tabs-nav-scroll {
  display: table;
}

.ivu-table-small {
    font-size: 10px;
}

.ivu-table-cell {
    padding-left: 4px;
    padding-right: 4px;
}

.upload {
  display: inline-block;
}

.selectFlex {
  margin: 5px;
  display: flex;
  flex-direction: row;
  justify-content: space-around;
}

.selectFlexBasin {
  display: flex;
  flex-direction: row;
  justify-content: center;
}

.finishBtn {
  display: flex;
  justify-content: center;
  margin-top: 0px;
  margin-left: 30px;
  margin-right: 30px;
  text-align: center;
}

.finishBtn>button {
  width: 90%;
}

.finishFont {
  color: #19be6b;
}

/* #streamValueForm .ivu-form-item {
    margin-bottom: 5px;
  } */
.leaflet-container.crosshair-cursor-enabled {
  cursor: crosshair;
}

.cross-cursor {
  cursor: crosshair !important;

}

.demo-spin-icon-load {
  animation: ani-demo-spin 1s linear infinite;
}

.ivu-table td.factor-cell .ivu-table-cell {
  word-break: keep-all;
  overflow-wrap: normal;
}

.view-basin-boundary {
  filter:
    drop-shadow(1px 0 0 #333) drop-shadow(-1px 0 0 #333) drop-shadow(0 1px 0 #333) drop-shadow(0 -1px 0 #333);
}

.poi-dot {
  border-radius: 50%;
  border: 2px solid #fff;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.55);
}

.poi-dot-river {
  background: #e53935;
}
</style>