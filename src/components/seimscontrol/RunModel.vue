<!--
 * @Author: BinjieYuan yuanbj9035@163.com
 * @Date: 2022-08-08 20:38:23
 * @LastEditors: BinjieYuan yuanbj9035@163.com
 * @LastEditTime: 2023-04-06 19:59:54
 * @FilePath: \WebBasin\front\src\components\seimscontrol\RunModel.vue
 * @Description: run SEIMS model
-->
<template>
  <div>
    <Modal v-model="runModelShowTemp" draggable scrollable footer-hide :mask="false" title="SEIMS Run Model"
      width="460px" @on-visible-change="modalVisible">
      <div>
        <Tabs type="card" :animated="false">
          <TabPane label="模型模式设置">
            <div>
              <Form :model="modeFormValue" :label-width="90" :rules="intervaRules" ref="modeFormValue" inline>
                <FormItem label="模式选择" prop="mode">
                  <Select v-model="modeFormValue.mode" style="width:100px">
                    <Option v-for="item in modeList" :value="item.value" :key="item.value">{{ item.label }}</Option>
                  </Select>
                </FormItem>
                <FormItem label="模拟步长" prop="intervalValue">
                  <Input v-if="modeFormValue.mode == 'Daily'" v-model="modeFormValue.intervalValue" style="width: 100px"
                    placeholder="单位：天"></Input>
                  <Input v-else-if="modeFormValue.mode == 'Storm'" v-model="modeFormValue.intervalValue"
                    style="width: 100px" placeholder="单位：秒"></Input>
                </FormItem>
                <FormItem label="模拟时间" prop="date">
                  <DatePicker type="datetimerange" :start-date="new Date(1994, 0, 1)" format="yyyy-MM-dd HH:mm" v-model="modeFormValue.date"
                    placeholder="Select date and time" style="width: 300px" transfer split-panels :editable='false' />
                </FormItem>
                <FormItem>
                  <Button type="primary" @click="handleModeSubmit('modeFormValue')"
                    :loading="modelModeSubmitButtonLoading">确定</Button>
                  <Button @click="handleModeReset('modeFormValue')" style="margin-left: 8px">重置</Button>
                </FormItem>
              </Form>
            </div>
          </TabPane>
          <TabPane label="模型模块选择">
            <div>
              <Form :model="moduleFormValue" :label-width="110" :rules="moduleRules" ref="moduleFormValue" inline>
                <FormItem label="模块选择" prop="module">
                  <Select v-model="moduleFormValue.module" style="width:290px" transfer>
                    <Option v-for="item in moduleList" :value="item.value" :key="item.value">{{ item.label }}</Option>
                  </Select>
                </FormItem>
                <FormItem>
                  <Button type="primary" ghost>自定义</Button>
                </FormItem>
                <FormItem>
                  <Button type="primary" @click="handleModuleSubmit('moduleFormValue')">确定</Button>
                  <Button @click="handleModuleReset('moduleFormValue')" style="margin-left: 8px">重置</Button>
                </FormItem>
              </Form>
            </div>
          </TabPane>
          <TabPane label="模型输出设置">
            <div>
              <Form :model="outputFormValue" :label-width="110" :rules="outputRules" ref="outputFormValue" inline>
                <FormItem label="模型输出选择" prop="output">
                  <Select v-model="outputFormValue.output" style="width:290px" transfer>
                    <Option v-for="item in outputList" :value="item.value" :key="item.value">{{ item.label }}</Option>
                  </Select>
                </FormItem>
                <FormItem>
                  <Button type="primary" ghost>自定义</Button>
                </FormItem>
                <FormItem>
                  <Button type="primary" @click="handleOutputSubmit('outputFormValue')">确定</Button>
                  <Button @click="handleOutputReset('outputFormValue')" style="margin-left: 8px">重置</Button>
                </FormItem>
              </Form>
              <!-- <div v-if="outputStatus" class="finishBtn" >
                <Button type="success" ghost @click="runModelButton">运行模型</Button> 
                <br>
              </div> -->
              <div class="finishBtn">
                <Button v-if="runModelStatus == 'modelSetting'" type="info" ghost @click="runModelButton">运行模型</Button>
                <div v-else-if="runModelStatus == 'modelRunning'" style="width:85%">
                  <i-progress :percent="99.99" status="active" hide-info></i-progress>
                  <span>模型运行中...</span>
                </div>
                <div v-else-if="runModelStatus == 'modelRunSuccessed'" style="width:100%">
                  <p class="finishFont">模型运行结束</p>
                  <div class="finishBtn">
                    <Button type="info" ghost @click="runModelButton">重新运行模型</Button>
                  </div>
                </div>
              </div>

            </div>
          </TabPane>
        </Tabs>
      </div>
    </Modal>
    <Modal v-model="isCheckModelShow" :mask-closable="false" width="350">
      <template #header>
        <p style="color:#2d8cf0;text-align:center;font-size:20px">
          <Icon type="gear-b" size="20"></Icon>
          <span>是否提交当前模型设置</span>
        </p>
      </template>
      <div>
        <List header="当前模型设置" border size="small">
          <ListItem>模式选择：{{ modeFormValue.mode }}</ListItem>
          <ListItem>模拟步长：{{ modeFormValue.intervalValue }}</ListItem>
          <ListItem>开始时间：{{ modeStartTime }}</ListItem>
          <ListItem>结束时间：{{ modeEndTime }}</ListItem>
          <ListItem>模块选择：{{ modeSelect }}</ListItem>
          <ListItem>模型输出：{{ outputSelect }}</ListItem>
        </List>
      </div>
      <template #footer>
        <Button type="success" size="large" :loading="submitModuleDetailStatus" @click="submitModule">提交</Button>
        <Button type="error" size="large" :loading="dropModuleDetailStatus" @click="dropModule">取消</Button>
      </template>
    </Modal>
  </div>
</template>

<script>
import { request } from "@/network/request";
export default {
  name: 'RunModel',
  props: {
    runModelShow: {
      type: Boolean
    }
  },
  watch: {
    runModelShow(newVal, oldVal) {
      this.runModelShowTemp = newVal
    },
    immediate: true
  },
  data() {
    const validateValue = (rule, value, callback) => {
      if (!value.match(/^\+?[1-9][0-9]*$/)) {
        callback(new Error('应输入非零正整数'))
      } else {
        callback()
      }
    };
    return {
      runModelShowTemp: false,
      projectName: '',
      modeList: [
        {
          value: 'Daily',
          label: 'Daily'
        },
        {
          value: 'Storm',
          label: 'Storm'
        }
      ],
      modeFormValue: {
        mode: 'Daily',
        intervalValue: '',
        date: null,
      },
      modeStartTime: '',
      modeEndTime: '',
      modeStatus: false,
      intervaRules: {
        mode: [
          { required: true, message: '请选择模式', trigger: 'blur' },
        ],
        intervalValue: [
          { required: true, message: '模拟步长不能为空', trigger: 'blur' },
          { type: 'number', validator: validateValue, trigger: 'blur', }
        ],
        date: [
          { type: 'array', required: true, message: '模拟时间不能为空', trigger: 'blur' },
        ]
      },
      modelModeSubmitButtonLoading: false,
      moduleList: [
        {
          value: 'baseModule',
          label: '基础水文模块'
        },
        {
          value: 'module1',
          label: '水文水动力耦合模型'
        },
      ],
      moduleFormValue: {
        module: '',
      },
      moduleRules: {
        module: [
          { required: true, message: '模型选择不能为空', trigger: 'blur' }
        ],
      },
      moduleStatus: false,
      outputFormValue: {
        output: '',
      },
      outputList: [
        {
          value: 'demoOutput',
          label: '示例输出'
        },
        {
          value: 'timeSeries',
          label: '时间序列输出数据'
        },
        {
          value: 'raster',
          label: '栅格输出数据'
        },
        {
          value: 'timeSeriesRaster',
          label: '时间序列栅格数据'
        },
      ],
      outputRules: {
        output: [
          { required: true, message: '模型输出不能为空', trigger: 'blur' }
        ],
      },
      isCheckModelShow: false,
      outputStatus: false,
      submitModuleDetailStatus: false,
      dropModuleDetailStatus: false,
      modeSelect: '',
      outputSelect: '',
      runModelStatus: '',
    }
  },
  methods: {
    modalVisible(isVisible) {
      // console.log(isVisible);
      this.$emit('update:runModelShow', isVisible); //实现createModelShow的双向绑定
    },
    handleReset(name) {
      this.$refs[name].resetFields();
    },
    handleModeSubmit(name) {
      console.log("确定")
      this.projectName = this.$store.getters.projectName;
      var username = sessionStorage.getItem('username');
      this.$refs[name].validate((valid) => {
        if (valid) {
          this.modelModeSubmitButtonLoading = true;
          this.modeDateFormat();
          //提交请求
          let params = new URLSearchParams();
          params.append("projectName", this.projectName);
          params.append("username", username);
          params.append("startTime", this.modeStartTime);
          params.append("endTime", this.modeEndTime);
          params.append("mode", this.modeFormValue.mode);
          params.append("interval", this.modeFormValue.intervalValue);
          request.post('/basins/modelModeConfig', params)
            .then(res => {
              if (res.data.errCode == 200) {
                this.$Notice.success({
                  title: '模型模式设置成功',
                  duration: 5
                })
                this.modeStatus = true;
              } else {
                this.$Notice.warning({
                  title: '模型模式设置失败，请重新设置！',
                  desc: '失败原因： ' + res.data.msg,
                  duration: 5
                });
              }
            }).catch(e => {
              this.$Notice.error({
                title: '模型模式设置失败，请重新设置！',
              });
            })
        } else {
          this.$Notice.error({
            title: '模型模式设置失败，请重新设置！',
          });
        }
        this.modelModeSubmitButtonLoading = false;
      })
    },
    modeDateFormatT() {
      var beginDate = new Date(this.modeFormValue.date[0]);
      var endDate = new Date(this.modeFormValue.date[1]);
      this.modeStartTime = this.dateFormat("YYYY-mm-ddTHH:MM:SS", beginDate)
      this.modeEndTime = this.dateFormat("YYYY-mm-ddTHH:MM:SS", endDate)
    },
    modeDateFormat() {
      var beginDate = new Date(this.modeFormValue.date[0]);
      var endDate = new Date(this.modeFormValue.date[1]);
      this.modeStartTime = this.dateFormat("YYYY-mm-dd HH:MM:SS", beginDate)
      this.modeEndTime = this.dateFormat("YYYY-mm-dd HH:MM:SS", endDate)
    },
    handleModeReset(name) {
      this.modeStatus = false;
      this.handleReset(name);
    },
    handleModuleSubmit(name) {
      this.$refs[name].validate((valid) => {
        if (valid) {
          this.$Message.success('Success!');
          this.moduleStatus = true;
        } else {
          this.$Message.error('Fail!');
        }
      })
    },
    handleModuleReset(name) {
      this.moduleStatus = false;
      this.handleReset(name);
    },
    handleOutputSubmit(name) {
      this.$refs[name].validate((valid) => {
        if (valid) {
          this.$Message.success('Success!');
          this.outputStatus = true;
          if (this.modeStatus == true && this.moduleStatus == true && this.outputStatus == true) {
            this.runModelStatus = 'modelSetting';
          } else {
            this.$Notice.warning({
              title: '模型设置未完成，请重新设置！',
              duration: 5
            });
          }
        } else {
          this.$Message.error('Fail!');
        }
      })
    },
    handleOutputReset(name) {
      this.outputStatus = false;
      this.handleReset(name);
    },
    checkModel() {
      console.log(this.modeStatus)
      console.log(this.moduleStatus)
      console.log(this.outputStatus)
      if (this.modeStatus == true && this.moduleStatus == true && this.outputStatus == true) {
        this.isCheckModelShow = true;
        this.modeSelect = this.getDictValue(this.moduleList, this.moduleFormValue.module)
        this.outputSelect = this.getDictValue(this.outputList, this.outputFormValue.output)
      } else {
        this.$Notice.warning({
          title: '模型设置未完成，请重新设置！',
          duration: 5
        });
      }
    },
    runModelButton() {
      this.checkModel();
    },
    submitModule() {
      this.submitModuleDetailStatus = true;
      setTimeout(() => {
        this.submitModuleDetailStatus = false;
        this.isCheckModelShow = false;
        this.runModelApi();
      }, 500);
    },
    runModelApi() {
      this.runModelStatus = 'modelRunning';
      let params = new URLSearchParams();
      var username = sessionStorage.getItem('username');
      params.append("projectName", this.projectName);
      params.append("username", username);
      request.post('/SEIMSServices/runModel', params)
        .then(res => {
          // console.log("流域划分",res);
          if (res) {
            this.$Notice.success({
              title: '模型运行结束',
              duration: 5
            })
            console.log(res)
            this.runModelStatus = 'modelRunSuccessed';

            //下载模拟结果图
            // var href = 'http://localhost:8083/SEIMSServices/downLandResultPNG?username=' + username + '&projectName=' + this.projectName;
            // var downloadRandName2 = document.createElement('a');
            // downloadRandName2.href = href;
            // downloadRandName2.click();

            // this.geoserverPublih();
            //获取模拟结果数据
            var _this = this
            var params = new URLSearchParams();
            var username = sessionStorage.getItem('username');
            params.append("projectName", this.projectName);
            params.append("username", username);
            request.post('/SEIMSServices/getSimulationResultSequence', params)
              .then(res => {
                console.log(res.data)
                console.log(res.data[0].split(","))
                _this.$store.commit("SET_RAINFALL_LIST", res.data[0].split(","));
                _this.$store.commit("SET_Q_LIST", res.data[1].split(","));
                _this.$store.commit("SET_DATE_LIST", res.data[2].split(","));
                _this.$store.commit("SET_DOC_LIST", res.data[3].split(","));
              }).catch(e => {
                this.$Notice.error({
                  title: '模型运行失败，请重新检查设置！',
                });
                this.runModelStatus = 'modelSetting';
              })

          } else {
            this.$Notice.warning({
              title: '模型运行失败，请重新检查设置！',
              duration: 5
            });
            this.runModelStatus = 'modelSetting';
          }
        }).catch(e => {
          this.$Notice.error({
            title: '模型运行失败，请重新检查设置！',
          });
          this.runModelStatus = 'modelSetting';
        })


    },
    dropModule() {
      this.isCheckModelShow = false;
    },

    getDictValue(jsObjects, selectValue) {
      var result = jsObjects.filter(x => x.value === selectValue);
      return result[0].label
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