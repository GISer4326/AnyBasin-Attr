<template>
    <div>
        <Modal v-model="landUseShowTemp" draggable scrollable footer-hide :mask="false" title="湖泊流域环境因子" width="550px"
            :styles="modelStyle" @on-visible-change="modalVisible">
            <!-- <div>
                <input style="margin-left:-20px;" type="file" ref="fileInput" @change="handleFileChange">
                <button @click="uploadFile" style="margin-top: 15px;padding:1px; margin-left: -20px">上传处理</button>
            </div> -->
            <Tabs type="card" :animated="false">
                <TabPane label="POI数据导入">
                    <div>
                        <div style="margin: 10px;">
                            <Space>
                                点击指定POI
                                <i-switch v-model="selectPOISwitch">
                                    <Icon slot="open" type="md-pin" size="14"></Icon>
                                    <Icon slot="close" type="md-close" size="14"></Icon>
                                </i-switch>
                            </Space>
                        </div>
                        <div style="margin-bottom: 5px;">
                            <!-- <input style="margin-left:-20px;" type="file" ref="fileInput" @change="handleFileChange"> -->
                            <!-- /api/infboy/uploadDEM -->
                            <!-- http://210.26.118.100:8083/api/infboy/uploadDEM -->
                            <Upload action="/api/infboy/upload" :data="uploaddata" show-upload-list :on-success="inidata"
                                :on-progress="onProgress">
                                <Button icon="ios-cloud-upload-outline">Upload files</Button>
                            </Upload>
                        </div>
                        <Table border height="250" highlight-row :columns="columns" :data="data" :loading="tableLoading"
                            ref="table">
                            <template #action="{ row, index }">
                                <Button type="primary" size="small" style="margin-right: 5px"
                                    @click="locate(index)">View</Button>
                                <Button type="error" size="small" @click="remove(index)">Delete</Button>
                                <!-- <Button type="primary" size="small" style="margin-left: 5px"
                                    @click="edit(index)">Edit</Button> -->
                            </template>
                        </Table>
                    </div>
                </TabPane>
                <TabPane label="统计数据导出">
                    <div>
                        <Space>
                            <!-- 缓冲区半径(米)：
                            <InputNumber :min="1" v-model="radius" @on-change="radius_tableData_Change" /> -->
                            环境因子：
                            <Select v-model="typeSelect" style="width:250px" @on-change="typeSelectChange">
                                <Option v-for="item in TypeList" :value="item" :key="item">{{ item }}</Option>
                            </Select>
                            POI点：
                            <Select v-model="pointSelect" style="width:130px" @on-change="pointSelectChange">
                                <Option v-for="item in pointList" :value="item" :key="item">{{ item }}</Option>
                            </Select>
                        </Space>
                        <!-- 图表 -->
                        <div id="landuseChart" style="height: 300px;width: 500px;margin-top: 30px;"></div>

                        <div style="margin-top: 10px;">
                            <Button type="primary" :disabled="disabled" :loading="loading" @click="download">下载统计数据</Button>
                        </div>
                    </div>
                </TabPane>
            </Tabs>
        </Modal>
    </div>
</template>
  
<script>
import { request } from "@/network/request";
import * as echarts from 'echarts';
export default {
    name: 'LandUse',
    //父组件传来的变量
    props: {
        landUseShow: {
            type: Boolean
        }
    },
    watch: {
        landUseShow(newVal, oldVal) {
            console.log("landUseShow:" + newVal)
            this.landUseShowTemp = newVal
        },
        immediate: true,
        //监听table数据变化
        data(newValue) {
            console.log('myData发生了改变', newValue);
            if (newValue.length == 0) this.disabled = true;
            else {
                if(this.typeSelect == "") {
                    this.typeSelect = "Landuse";
                    this.typeSelectChange()
                }
                else {this.typeSelectChange()}
            }
            // this.$refs.table.exportCsv({
            //     filename: 'The original data'
            // });
        },
        // pointList(newValue) {
        //     if (newValue.length == 0) this.$store.commit("SET_POI_SELECT", "");
        // },
        projectNameState(newValue, oldValue) {
            // 当store中的状态变化时，你可以根据需要进行相应的处理
            this.projectName = newValue;
            this.username=sessionStorage.getItem('username');
            console.log(this.projectName)
            console.log(this.username)
            this.uploaddata['projectName'] = this.projectName
            this.uploaddata['username'] = this.username
        },

    },
    data() {
        return {
            mapCM: null,
            POILayers: null,
            selectPOISwitch: false,
            landUseShowTemp: false,
            filename: "",
            projectName: this.$store.getters.projectName,
            username: sessionStorage.getItem('username'),
            loading: false,
            tableLoading: false,
            disabled: true,
            basinType: 2,//1:流域上游，2：湖泊流域
            radius: 100,
            pointSelect: this.$store.getters.POISelect,
            typeSelect: "",
            pointList: [],
            TypeList: [
                "Landuse",
                "Soil",
                "Geological",
                "NDVI",
                "Porosity",
            ],
            modelStyle: {},
            columns: [
                {
                    type: 'index',
                    width: 60,
                    align: 'center'
                },
                {
                    title: '经度',
                    key: 'lon'
                },
                {
                    title: '纬度',
                    key: 'lat'
                },
                {
                    title: 'Action',
                    slot: 'action',
                    width: 210,
                    align: 'center',
                }
            ],
            chart: undefined,
            // data: this.$store.getters.POIList,
            data: [],
            olddata: [],
            // [
            //     // {
            //     //     lon: 111,
            //     //     lat: 18,
            //     // },
            //     // {
            //     //     lon: 111,
            //     //     lat: 18,
            //     // },
            //     // {
            //     //     lon: 111,
            //     //     lat: 18,
            //     // },
            //     // {
            //     //     lon: 111,
            //     //     lat: 18,
            //     // },
            // ],
            chartDatas: {
                "Landuse":[],
                "Soil":[],
                "Geological":[],
            },
            chartData: {
                "Landuse":[],
                "Soil":[],
                "Geological":[],
            },
                // { value: 0, name: 'Cropland' },
                // { value: 0, name: 'Forest' },
                // { value: 0, name: 'Grassland' },
                // { value: 0, name: 'Shrubland' },
                // { value: 0, name: 'Wetland' },
                // { value: 0, name: 'Water' },
                // { value: 0, name: 'Tundra' },
                // { value: 0, name: 'Impervious surface' },
                // { value: 0, name: 'Bareland' },
                // { value: 0, name: 'Snow/Ice' },
            textDatas: {
                "Porosity":[],
                "NDVI":[]
            },
            textData: {
                "Porosity":"",
                "NDVI":"",
            },
            // {
            //     mean:0.0,
            //     max:0.0,
            //     min:0.0
            // },
            uploaddata:{
                projectName:'',
                username:''
            }
        }
    },
    computed:{
        // 使用计算属性将store中的状态绑定到组件的数据属性
        projectNameState() {
            return this.$store.getters.projectName;
        }
    },
    methods: {
        selectPOISwitchOff() {
            this.selectPOISwitch = false
        },
        getTableData() {
            if (!(JSON.stringify(this.data) === JSON.stringify(this.$store.getters.POIList))) this.data = this.$store.getters.POIList.slice()
        },
        listenDraw() {
            //地图点击监听
            this.mapCM.on('click', e => {
                if (this.selectPOISwitch) {
                    var latlng = e.latlng;
                    var lon = latlng['lng'];
                    var lat = latlng['lat'];

                    let newData = {}
                    newData['lat'] = lat
                    newData['lon'] = lon

                    if(!this.data.includes(newData)) {
                        this.data.push(newData)
                        // this.$store.commit("SET_POI_LIST", this.data);
                        let marker = L.marker(new L.LatLng(lat, lon), { // 创建点
                        }).addTo(this.POILayers)//添加到图层
                    }

                    if(this.pointSelect == "") {
                        this.pointSelect = 1
                        this.$store.commit("SET_POI_SELECT", 1);
                    }
                    console.log(this.pointSelect)
                }
            });
        },
        locate(index) {
            console.log(index)
            // this.pointSelect = index + 1;
            this.$store.commit("SET_POI_SELECT", index + 1);

            // console.log(this.data[index].lat)
            var lat = this.data[index].lat;
            var lon = this.data[index].lon;

            this.pointSelectChange();
            // this.modelStyle = {right:'-450px',top:'85px'};
        },
        remove(index) {
            // let marker = L.marker(new L.LatLng(this.data[index].lat, this.data[index].lon))
            // var bool = this.POILayers.hasLayer(marker)
            // console.log(bool)//false

            this.data.splice(index, 1);
            this.POILayers.clearLayers();
            this.addPOIMarker();
        },
        initChart() {
            // $('#landuseChart').css('height', '200px')
            console.log("初始化图表")
            var chartDom = document.getElementById('landuseChart');
            var myChart = echarts.init(chartDom);
            this.chart = myChart
        },
        modalVisible(isVisible) {
            console.log(isVisible);
            this.$emit('update:landUseShow', isVisible); //实现createModelShow的双向绑定
        },
        download() {
            // const newURL2 = 'http://210.26.119.46:8083/api/infboy/downLandUseSta?radius=' + this.radius + '&filename=' + this.filename;
            // console.log(newURL2)
            // var downloadRandName2 = document.createElement('a');
            // downloadRandName2.href = newURL2;
            // //downloadRandName2.target = '_blank'; // 在新标签页中打开下载链接
            // // 模拟点击下载链接
            // downloadRandName2.click();
            var fileName = ''
            // "Landuse",
            // "Soil",
            // "Geological",
            // "NDVI",
            // "Porosity",
            if(this.typeSelect == "Landuse") fileName = 'landuseStatic.csv'
            else if(this.typeSelect == "Soil") fileName = 'soiltypeStatic.csv'
            else if(this.typeSelect == "Geological") fileName = 'GLiMStatic.csv'

            const newURL2 = '/api/infboy/downLandUseSta?filename=' + fileName + '&username=' + sessionStorage.getItem('username') + '&projectname=' + this.$store.getters.projectName;
            console.log(newURL2)
            var downloadRandName2 = document.createElement('a');
            downloadRandName2.href = newURL2;
            //downloadRandName2.target = '_blank'; // 在新标签页中打开下载链接
            // 模拟点击下载链接
            downloadRandName2.click();

        },
        onProgress() {
            this.tableLoading = true
        },
        inidata(response, file, fileList) {
            console.log(fileList)

            // this.$store.commit("SET_POI_LIST", this.data.concat(response));
            this.data = this.data.concat(response)

            console.log(this.data)
            // this.pointList = new Array(this.data.length).fill(1).map((v, i) => ++i);
            
            // this.pointSelect = 1;
            if(this.pointSelect == "") this.pointSelect = 1;


            this.filename = fileList[0].name
            this.tableLoading = false
            //初始化图表.this.data的监听中执行
            // this.radius_tableData_Change();
            //地图添加POI标记
            this.addPOIMarker();
            // this.initChart()
        },
        addPOIMarker() {
            var arr = this.data;
            for (var i = 0; i < arr.length; i++) {
                // console.log(arr[i]);
                var lat = arr[i].lat;
                var lon = arr[i].lon;
                //创建marker
                let marker = L.marker(new L.LatLng(lat, lon), { // 创建点
                }).addTo(this.POILayers)//添加到图层
            }
        },
        pointSelectChange() {
            this.chart.showLoading();
            console.log("pointSelectChange")
            // this.$store.commit("SET_POI_SELECT", this.pointSelect);
            console.log(this.pointSelect)
            if (this.typeSelect == "NDVI" ||  this.typeSelect == "Porosity") {
                // 简单插入文本
                // var myDiv = document.getElementById('landuseChart');  
                // this.textData[this.typeSelect] = this.textDatas[this.typeSelect][this.pointSelect - 1]
                // myDiv.innerHTML = JSON.stringify(this.textData[this.typeSelect])
                this.textData[this.typeSelect] = this.textDatas[this.typeSelect][this.pointSelect - 1]
                console.log(this.textData[this.typeSelect])
                var option;
                this.chart.clear();
                var max = this.textData[this.typeSelect].max
                var mean = this.textData[this.typeSelect].mean
                var min = this.textData[this.typeSelect].min

                option = {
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
                                name: this.typeSelect
                            }
                        ]
                        }
                    ]
                };
                option && this.chart.setOption(option);
                this.chart.hideLoading();
            }else {
                this.chartData[this.typeSelect] = this.chartDatas[this.typeSelect][this.pointSelect - 1]
                // var chartDom = document.getElementById('landuseChart');
                // var myChart = echarts.init(chartDom);
                var option;
                this.chart.clear();
                option = {
                    // legend: {
                    //     top: 'bottom'
                    // },
                    toolbox: {
                        show: true,
                        feature: {
                            mark: { show: true },
                            dataView: { show: true, readOnly: false },
                            restore: { show: true },
                            saveAsImage: { show: true }
                        }
                    },
                    series: [
                        {
                            type: 'pie',
                            radius: [20, 100],
                            center: ['50%', '50%'],
                            roseType: 'area',
                            itemStyle: {
                                borderRadius: 8
                            },
                            data: this.chartData[this.typeSelect]
                        }
                    ]
                };
                option && this.chart.setOption(option);
                this.chart.hideLoading();
            }

            var lat = this.data[this.pointSelect - 1].lat;
            var lon = this.data[this.pointSelect - 1].lon;
            this.mapCM.flyTo(new L.LatLng(lat, lon), 8)
        },
        typeSelectChange() {
            this.chart.showLoading();
            var type = this.typeSelect
            //JSON数组转字符串
            var dataStr = JSON.stringify(this.data);
            console.log(dataStr);
            this.loading = true;
            // 数值型
            if (type == "NDVI" ||  type == "Porosity") {
                 // 简单插入文本
                // if(this.chart) {
                //     window.removeEventListener('resize', this.chart.resize);
                //     this.chart.dispose();
                //     this.chart = undefined
                // }
                var myDiv = document.getElementById('landuseChart');  
                
                if (this.olddata && JSON.stringify(this.olddata) === JSON.stringify(this.data) && this.textDatas[type].length != 0){
                    // 简单插入文本
                    // this.textData[type] = this.textDatas[type][this.pointSelect - 1]
                    // myDiv.innerHTML = JSON.stringify(this.textData[type])
                    this.textData[this.typeSelect] = this.textDatas[this.typeSelect][this.pointSelect - 1]
                    console.log(this.textData[this.typeSelect])
                    var option;
                    this.chart.clear();
                    var max = this.textData[this.typeSelect].max
                    var mean = this.textData[this.typeSelect].mean
                    var min = this.textData[this.typeSelect].min

                    option = {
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
                    option && this.chart.setOption(option);
                    this.chart.hideLoading();
                    this.disabled = false;
                    this.loading = false;
                    
                }
                else{
                    console.log("请求后端")
                    let params = new URLSearchParams();
                    params.append("basinType", this.basinType);
                    params.append("type", type);
                    params.append("radius", this.radius);
                    params.append("pointdata", dataStr);
                    params.append("projectName", this.$store.getters.projectName);
                    params.append("username", sessionStorage.getItem('username'));
                    request
                        .post('/file/statisticsNDVI', params)
                        .then(res => {
                            if (res != null) {
                                console.log(res.data)
                                // console.log(res.data[0])
                                // var mean = res.data.mean
                                // var mean = res.data.max
                                // var mean = res.data.min 
                                this.textDatas[type] = res.data
                                this.textData[type] = res.data[this.pointSelect - 1]
                                console.log(this.textDatas)
                                console.log(this.textData)
                                console.log(this.textData[type])
                                this.pointList = new Array(this.data.length).fill(1).map((v, i) => ++i);
                                this.olddata = [...this.data]
                                // 向div中添加文字  
                                // myDiv.innerHTML = JSON.stringify(this.textData[type])
                                var option;
                                this.chart.clear();
                                this.chart.showLoading();
                                var max = this.textData[this.typeSelect].max
                                var mean = this.textData[this.typeSelect].mean
                                var min = this.textData[this.typeSelect].min

                                option = {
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
                                option && this.chart.setOption(option);
                                this.chart.hideLoading();
                                this.disabled = false;
                                this.loading = false;    
                            }
                    })
                    .catch(e => {
                        console.log(e)
                        this.$Message.error('项目创建失败，请重新创建！');
                    });
                }
            }
            //类型
            else {
                if(!this.chart) this.initChart()
                console.log("进去了")
                // var chartDom = document.getElementById('landuseChart');
                // var myChart = echarts.init(chartDom);
                
                // 若POI点数量没变且该环境因子数组中不为空
                // console.log(this.oldLength)
                // console.log(this.data.length == this.oldLength)
                console.log(this.chartDatas[type])
                console.log(this.chartData[type])
                console.log(this.olddata)
                console.log(JSON.stringify(this.olddata) === JSON.stringify(this.data)) 
                if (this.olddata && JSON.stringify(this.olddata) === JSON.stringify(this.data) && this.chartDatas[type].length != 0){
                    this.disabled = false;
                    this.chartData[type] = this.chartDatas[type][this.pointSelect - 1]
                    this.chart.clear();
                    var option;
                    option = {
                        // legend: {
                        //     top: 'bottom'
                        // },
                        tooltip: {
                            trigger: 'item',
                            formatter: '{b} : {d}%',
                            textStyle:{
                                fontSize:12 
                            }
                        },
                        toolbox: {
                            show: true,
                            feature: {
                                mark: { show: true },
                                dataView: { show: true, readOnly: false },
                                restore: { show: true },
                                saveAsImage: { show: true }
                            }
                        },
                        series: [
                            {
                                name: 'Nightingale Chart',
                                type: 'pie',
                                radius: [20, 100],
                                center: ['50%', '50%'],
                                roseType: 'radius',
                                itemStyle: {
                                    borderRadius: 8
                                },
                                data: this.chartData[type]
                            }
                        ]
                    };
                    option && this.chart.setOption(option);
                    this.chart.hideLoading();
                    this.loading = false;
                }
                else{
                    console.log("请求后端")
                    let params = new URLSearchParams();
                    params.append("basinType", this.basinType);
                    params.append("type", type);
                    params.append("radius", this.radius);
                    params.append("pointdata", dataStr);
                    params.append("projectName", this.$store.getters.projectName);
                    params.append("username", sessionStorage.getItem('username'));
                    request
                        .post('/file/statisticsLandUseSta', params)
                        .then(res => {
                            if (res != null) {
                                console.log(res.data[0])
                                this.disabled = false;
                                this.chartDatas[type] = res.data
                                this.chartData[type] = res.data[this.pointSelect - 1]
                                console.log(this.chartDatas)
                                console.log(this.chartData)
                                console.log(this.chartData[type])
                                this.pointList = new Array(this.data.length).fill(1).map((v, i) => ++i);
                                this.olddata = [...this.data]
                                this.chart.clear();
                                var option;
                                option = {
                                    // legend: {
                                    //     top: 'bottom'
                                    // },
                                    tooltip: {
                                        trigger: 'item',
                                        formatter: '{b} : {d}%',
                                        textStyle:{
                                            fontSize:12 
                                        }
                                    },
                                    toolbox: {
                                        show: true,
                                        feature: {
                                            mark: { show: true },
                                            dataView: { show: true, readOnly: false },
                                            restore: { show: true },
                                            saveAsImage: { show: true }
                                        }
                                    },
                                    series: [
                                        {
                                            name: 'Nightingale Chart',
                                            type: 'pie',
                                            radius: [20, 100],
                                            center: ['50%', '50%'],
                                            roseType: 'radius',
                                            itemStyle: {
                                                borderRadius: 8
                                            },
                                            data: this.chartData[type]
                                        }
                                    ]
                                };
                                option && this.chart.setOption(option);
                                this.chart.hideLoading();
                                this.loading = false;    
                            }
                        })
                        .catch(e => {
                            console.log(e)
                            this.$Message.error('项目创建失败，请重新创建！');
                        });
                        
                }
            }
            
        },
        radius_tableData_Change() {
            console.log("radius_tableData_Change")
            if (this.data == []) {
                this.disabled = true;
                this.pointList = []
                this.chartData = []
            }
            else {
                this.loading = true;
                var chartDom = document.getElementById('landuseChart');
                var myChart = echarts.init(chartDom);
                myChart.showLoading();

                //JSON数组转字符串
                var dataStr = JSON.stringify(this.data);
                console.log(dataStr);

                let params = new URLSearchParams();
                params.append("basinType", this.basinType);
                params.append("radius", this.radius);
                params.append("pointdata", dataStr);
                params.append("projectName", this.$store.getters.projectName);
                params.append("username", sessionStorage.getItem('username'));
                request
                    .post('/file/statisticsLandUseSta', params)
                    .then(res => {
                        if (res != null) {
                            console.log(res.data[0])
                            this.disabled = false;
                            this.chartDatas = res.data
                            this.chartData = res.data[this.pointSelect - 1]
                            this.pointList = new Array(this.data.length).fill(1).map((v, i) => ++i);

                            var chartDom = document.getElementById('landuseChart');
                            var myChart = echarts.init(chartDom);
                            var option;

                            option = {
                                // legend: {
                                //     top: 'bottom'
                                // },
                                tooltip: {
                                    trigger: 'item',
                                    formatter: '{b} : {d}%',
                                    textStyle:{
                                        fontSize:12 
                                    }
                                },
                                toolbox: {
                                    show: true,
                                    feature: {
                                        mark: { show: true },
                                        dataView: { show: true, readOnly: false },
                                        restore: { show: true },
                                        saveAsImage: { show: true }
                                    }
                                },
                                series: [
                                    {
                                        type: 'pie',
                                        radius: [20, 100],
                                        center: ['50%', '50%'],
                                        roseType: 'radius',
                                        itemStyle: {
                                            borderRadius: 8
                                        },
                                        data: this.chartData
                                    }
                                ]
                            };
                            option && myChart.setOption(option);
                            myChart.hideLoading();
                            this.loading = false;
                        }
                    })
                    .catch(e => {
                        console.log(e)
                        this.$Message.error('项目创建失败，请重新创建！');
                    });
            }
        }
    },
    mounted() {
        console.log("mounted")
        this.mapCM = this.$store.getters.storeMap;
        this.POILayers = L.layerGroup([]);
        this.mapCM.addLayer(this.POILayers);
        this.listenDraw();
        this.initChart();
    }
}
</script>
  
<style>
.finishBtn {
    display: flex;
    justify-content: center;
    margin-top: 7px;
    text-align: center;
}

.finishBtn>button {
    width: 90%;
}
</style>