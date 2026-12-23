<template>
<div class="login-div">
  <div class="login-box">
    <div class="login-title">
      <h1>Welcome</h1>
    </div>
    <div class="login-form">
      <Form ref="formLogin" :model="formLogin" :rules="formLoginRules" :label-width="90" label-position="left">
        <FormItem prop="username" label="Username">
          <Input  v-model="formLogin.username" placeholder="Enter username">
            <Icon type="ios-person-outline" slot="prepend"></Icon>
          </Input>
        </FormItem>
        <FormItem prop="password" label="Password">
          <Input type="password" v-model="formLogin.password" placeholder="Enter password">
            <Icon type="ios-lock-outline" slot="prepend"></Icon>
          </Input>
        </FormItem>
        <div class="login-button">
          <Button type="primary" ghost @click="handleSubmitLogin('formLogin')">Log in</Button>
        </div>
        <div class="register">
          <router-link to="/signup">Sign up</router-link>
          <router-link to="">Forgot password</router-link>
        </div>
      </Form>
    </div>
  </div>
</div>
</template>

<script>
import {request} from "@/network/request";
// [修改说明] 引入 MD5：登录提交前对密码做摘要，避免明文传输（需与注册端一致）
import md5 from "@/utils/md5";
import { englishMessage } from "@/utils/englishMessage";
export default {
  name:"Login",
  data() {
    return {
      formLogin:{
        username:"",
        password:"",
      },
      formLoginRules: {
        username: [
          { required: true, message: 'Please enter the username', trigger: 'blur' }
        ],
        password: [
          { required: true, message: 'Please enter the password', trigger: 'blur' },
        ]
      }
    }
  },
  methods: {
    handleSubmitLogin(name) {
      sessionStorage.setItem('username', this.formLogin.username);
      this.$refs[name].validate((valid) => {
        this.$Spin.show();
        let params = new URLSearchParams();
        // 参数的名称不能是username ！！！！！！！！！！！
        params.append("username1", this.formLogin.username);
        // [修改说明] 原：params.append("password1", this.formLogin.password); // 明文
        // 现：提交 MD5 摘要，与注册/改密一致
        // params.append("password1", this.formLogin.password);
        params.append("password1", md5(this.formLogin.password));

        // let params = new URLSearchParams();
        // params.append("newProjectName", "1014");
        // params.append("userName", "xjs1");
        // request
        //   .post('/project/create', params)
        //   .then(res => {
        //     if (res.data.errCode == 200) {
        //       this.$Message.success({
        //         content: '项目创建成功！',
        //         duration: 5
        //       });
        //       this.createProjectStatus = 'modelRunSuccessed';
        //       // this.$store.commit("SET_PROJECT_NAME", this.formProjectItem.projectName);
        //     } else {
        //       this.$Message.error({
        //         content: '项目已存在，请重新创建！',
        //         duration: 5,
        //       });
        //       this.formProjectItem.projectName = '';
        //       this.createProjectStatus = 'modelSetting';
        //       this.isProjectNameVaild = false;
        //     }
        //   })
        //   .catch(e => {
        //     console.log(e)
        //     this.$Message.error('项目创建失败，请重新创建！');
        //     this.createProjectStatus = 'modelSetting';
        //   });

        // request.post('/project/login1',params)
        //     .then(res=>{
        //       if (res.data.errCode === 200) {
        //         this.$Message.success({
        //           content: '登录成功',
        //           duration: 5
        //         })
        //       }else {
        //         this.$Notice.error({
        //           title: '登录失败',
        //           desc: '失败原因： ' + res.data.errMsg,
        //           duration: 5
        //         });
        //         sessionStorage.removeItem('username');
        //       }
        //     }).catch(e => {
        //       console.log(e)
        //         this.$Notice.error({
        //           title: '登录失败',
        //         });
        //     })


        if (valid) {
          // var paramObj = {
          //   username: this.formLogin.username,
          //   password: this.formLogin.password
          // };

          
          // var options = {
          //   headers: {
          //     "content-type": "application/json"
          //   },
          //   method: "POST",
          //   data: JSON.stringify(paramObj)
          // };
          // request('/user/login',options)
          request.post('/user/login1',params)
            .then(res=>{
              if (res.data.errCode === 200) {
                this.$Message.success({
                  content: 'Login succeeded',
                  duration: 5
                })
                // console.log(res);
                if (localStorage.getItem('mytoken') !== res.headers.authorization) {
                  localStorage.setItem('mytoken', res.headers.authorization)
                }
                this.$router.push({name:'Home'})
                this.$store.commit("SET_USERNAME_STATUS", this.formLogin.username);
                sessionStorage.setItem('username', this.formLogin.username);
                // this.$router.replace({name:'Home'})
                // this.$router.go(-1)
                
              }else {
                this.$Notice.error({
                  title: 'Login failed',
                  desc: 'Reason: ' + englishMessage(res.data.errMsg),
                  duration: 5
                });
                sessionStorage.removeItem('username');
              }
            }).catch(e => {
              console.log(e)
                this.$Notice.error({
                  title: 'Login failed',
                });
            })
        } else {
            this.$Message.error('Username or password is invalid!');
        }
      })
    }
  },
}
</script>

<style>
  @import '../../assets/css/login.css';
</style>
