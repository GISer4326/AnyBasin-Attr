const BACKEND_MESSAGES = {
  '查询范围错误': 'Query range is invalid',
  '纬度范围错误': 'Latitude range is invalid',
  '经度范围错误': 'Longitude range is invalid',
  '子流域查询范围错误': 'Subbasin query range is invalid',
  '文件名为空': 'File name is empty',
  '文件大小超出最大值': 'File size exceeds the maximum',
  '文件为空': 'File is empty',
  '该项目名称已存在,请重新命名': 'This project name already exists. Please choose another name',
  '项目名称为空': 'Project name is empty',
  '保存流域geojson失败': 'Failed to save watershed GeoJSON',
  '流域范围geojson转shp失败': 'Failed to convert watershed GeoJSON to shapefile',
  '文件复制失败': 'Failed to copy the file',
  'config文件修改失败': 'Failed to update the config file',
  '修改config文件失败': 'Failed to update the config file',
  'point点坐标生成shp文件失败': 'Failed to create a shapefile from the point coordinates',
  'SimulationUnit生成失败': 'Failed to create simulation units',
  '文件不存在': 'File does not exist',
  '数据已发布过，不能重复发布，请修改 dateset name': 'This dataset has already been published. Please change the dataset name',
  '图层已存在，不能重复发布，请修改 layer name': 'This layer already exists. Please change the layer name',
  'shp 源文件必须为 zip 压缩包文件': 'The shapefile source must be a zip archive',
  '前端传入数据不能为空': 'The submitted data cannot be empty',
  '图层组已存在，不能重复发布': 'This layer group already exists and cannot be published again',
  '图层不存在': 'Layer does not exist',
  '生成气象数据泰森多边形性失败': 'Failed to generate climate Thiessen polygons',
  '生成降雨数据泰森多边形性失败': 'Failed to generate rainfall Thiessen polygons',
  '敏感性分析参数设置出错': 'Sensitivity analysis parameters are invalid',
  '参数率定设置出错': 'Calibration parameters are invalid',
  '获取参数率定结果错误': 'Failed to get calibration results',
  '参数率定结果不存在': 'Calibration results do not exist',
  '用户名或密码不合法': 'Username or password is invalid',
  '用户不存在': 'User does not exist',
  '密码错误': 'Incorrect password',
  '用户名或密码错误': 'Username or password is incorrect',
  '未登陆': 'Not logged in',
  '用户已经登陆': 'This account is already logged in',
  '请求参数不完整': 'Request parameters are incomplete',
  '用户名已经被注册': 'This username is already registered',
  '未发送验证码': 'Verification code has not been sent',
  '注册成功': 'Sign-up succeeded',
  '注册失败': 'Sign-up failed',
  '退出成功': 'Logged out',
  '修改密码成功': 'Password updated',
  '项目已存在': 'Project already exists',
  '项目保存成功': 'Project saved',
  '项目保存失败': 'Failed to save the project',
  '****出错，请检查****': 'Query failed. Please check the input',
  '子流域查询出错': 'Subbasin query failed',
  '结果文件尚未可读': 'Result file is not readable yet',
  '未找到接口': 'Endpoint not found',
  '运行未结束': 'Run has not finished',
  '下载附件成功': 'Download succeeded',
  '下载附件失败': 'Download failed',
  '文件路径为空': 'File path is empty',
  '文件下载完成': 'File download completed'
}

export function englishMessage(text) {
  if (text == null) {
    return text
  }
  const value = String(text)
  if (BACKEND_MESSAGES[value]) {
    return BACKEND_MESSAGES[value]
  }
  if (value.indexOf('数据库连接失败：') === 0) {
    return 'Database connection failed: ' + value.slice('数据库连接失败：'.length)
  }
  if (value.indexOf('下载附件失败,error:') === 0) {
    return 'Download failed, error:' + value.slice('下载附件失败,error:'.length)
  }
  if (value.indexOf('下载文件失败,error:') === 0) {
    return 'Failed to download the file, error:' + value.slice('下载文件失败,error:'.length)
  }
  return value
}
