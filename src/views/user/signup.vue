<template>
  <div class="login-div">
    <div class="login-box">
      <div class="login-title">
        <h1>Sign up</h1>
      </div>
      <div class="login-form">
        <Form class="signup-form" ref="formSignup" :model="formSignup" :rules="formSignupRules" label-position="top">
          <FormItem prop="username" label="Username">
            <Input type="text" v-model="formSignup.username" placeholder="4–16 letters, digits, _ or -">
              <Icon type="ios-person-outline" slot="prepend"></Icon>
            </Input>
          </FormItem>
          <FormItem prop="password" label="Password">
            <Input type="password" v-model="formSignup.password" placeholder="At least 8 characters">
              <Icon type="ios-lock-outline" slot="prepend"></Icon>
            </Input>
            <div class="field-hint">Use at least 3 of uppercase, lowercase, digit, and symbol.</div>
          </FormItem>
          <FormItem prop="confirmPwd" label="Confirm password">
            <Input type="password" v-model="formSignup.confirmPwd" placeholder="Re-enter password">
              <Icon type="ios-lock-outline" slot="prepend"></Icon>
            </Input>
          </FormItem>
          <div class="login-button">
            <Button type="primary" ghost @click="handleSubmitSignup('formSignup')">Sign up</Button>
          </div>
          <div class="register">
            <router-link to="/login">Already have an account? Log in</router-link>
          </div>
        </Form>
      </div>
    </div>
  </div>

</template>

<script>
import {request} from "@/network/request";
// [修改说明] 引入 MD5：注册提交前对密码做摘要，避免明文传输
import md5 from "@/utils/md5";
import { englishMessage } from "@/utils/englishMessage";
export default {
  name:"Signup",
  data() {
    const validateUsername = (rule, value, callback) =>{
      if (value) {
        if (value.length<4){
          callback(new Error('Username must be longer than 4 characters'));
        } else if(value.length>16){
          callback(new Error('Username must be shorter than 16 characters'));
        } else if(!value.match(/^[a-zA-Z0-9_-]{4,16}$/)) {
          callback(new Error('Username may contain only letters, digits, underscores, and hyphens'));
        } else{
            callback();
        }
      }
    };
    // [修改说明] 密码强度规则调整：
    // 原规则：长度6-20，字母/数字/标点至少两种
    // 新规则：长度8-20；大写、小写、数字、特殊字符中至少三种；禁止空格与中文
    // const validatePassword = (rule, value, callback) =>{
    //   if (value) {
    //     if (value.length<6){
    //       callback(new Error('密码长度应多于6位'))
    //     } else if(value.length>16){
    //       callback(new Error('密码长度应少于20位'))
    //     } else if (!value.match(/^(?![\d]+$)(?![a-zA-Z]+$)(?![^\da-zA-Z]+$)([^\u4e00-\u9fa5\s]){6,20}$/)) {
    //       callback(new Error('字母、数字和标点符号（除空格）至少包含两种'))
    //     } else{
    //         callback()
    //     }
    //   }
    // };
    const validatePassword = (rule, value, callback) =>{
      if (value) {
        if (value.length < 8) {
          callback(new Error('Password must be at least 8 characters'))
        } else if (value.length > 20) {
          callback(new Error('Password must be no more than 20 characters'))
        } else if (/\s/.test(value) || /[\u4e00-\u9fa5]/.test(value)) {
          callback(new Error('Password cannot contain spaces or Chinese characters'))
        } else {
          let types = 0;
          if (/[A-Z]/.test(value)) types++;
          if (/[a-z]/.test(value)) types++;
          if (/\d/.test(value)) types++;
          if (/[^A-Za-z0-9]/.test(value)) types++;
          if (types < 3) {
            callback(new Error('Use at least three of: uppercase, lowercase, digit, symbol'))
          } else {
            callback()
          }
        }
      }
    };
    const validateConfirmPassword = (rule, value, callback) =>{
      if (value) {
        if (value !== this.formSignup.password){
          callback(new Error('The two passwords do not match'))
        } else{
            callback()
        }
      }
    };
    return {
      formSignup:{
        username:"",
        password:"",
        confirmPwd:"",
      },
      formSignupRules: {
        username: [
          { required: true, message: 'Please enter the username', trigger: 'blur' },
          {type:'string', validator: validateUsername, trigger: 'blur'}
        ],
        password: [
          { required: true, message: 'Please enter the password', trigger: 'blur' },
          { type: 'string', validator: validatePassword, trigger: 'blur', }
        ],
        confirmPwd: [
          { required: true, message: 'Please enter the password again', trigger: 'blur' },
          { type: 'string', validator: validateConfirmPassword, trigger: 'blur', }
        ],
      }
    }
  },
   methods: {
    handleSubmitSignup(name) {
      this.$refs[name].validate((valid) => {
        if (valid) {
          // [修改说明] 原：password 明文 + request('/user/signup', options)
          // 现：password 先 MD5；用 request.post 提交对象（自动 JSON）
          var paramObj = {
              username: this.formSignup.username,
              // password: this.formSignup.password
              password: md5(this.formSignup.password)
            };
          request.post('/user/signup', paramObj)
          .then(res=>{
            if (res.data.errCode === 200) {
              this.$Message.success({
                content: 'Sign-up succeeded',
                duration: 5
              })
              this.$router.push({name:'Login'})
            }else {
              this.$Notice.error({
                title: 'Sign-up failed',
                desc: 'Reason: ' + englishMessage(res.data.errMsg || res.data.message || JSON.stringify(res.data)),
                duration: 5
              });
            }
          }).catch(e => {
              console.error('signup error', e);
              // [修改说明] Spring 未捕获异常时常返回 message:"No message available"，优先读 errMsg / error
              const d = e.response && e.response.data;
              let desc = englishMessage((d && (d.errMsg || (d.message && d.message !== 'No message available' && d.message) || d.error))
                || e.message
                || 'Network or service error');
              if (d && d.status) {
                desc = '[' + d.status + '] ' + desc;
              }
              this.$Notice.error({
                title: 'Sign-up failed',
                desc: desc,
                duration: 5
              });
          })
        } else {
          this.$Message.error('Username or password is invalid. Username: 4-16 characters. Password: at least 8 characters and 3 of uppercase, lowercase, digit, symbol.');
        }
      })
    }
  },
}
</script>

<style>
  @import '../../assets/css/login.css';
</style>