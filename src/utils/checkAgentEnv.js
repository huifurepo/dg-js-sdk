/**
 * @Description: 判断是否是微信浏览器
 * @return {*}
 */
function isWXJS() {
  return navigator && navigator.userAgent.toLowerCase().indexOf('micromessenger') > 0;
}

/**
 * @Description: 判断是否是支付宝浏览器
 * @return {*}
 */
function isAliPayJS() {
  return navigator && navigator.userAgent.toLowerCase().indexOf('alipayclient') > 0;
}

/**
 * @Description: 判断是否是银联浏览器
 * @return {*}
 */
function isUnionPayJS() {
  return navigator && navigator.userAgent.toLowerCase().indexOf('unionpay') > 0;
}

/**
 * @Description: 判断是否是web环境
 * @return {*}
 */
function isWebEnv() {
  return window.innerWidth>1000 ||(navigator && !navigator.userAgent.match(/Android|webOS|iPhone|iPod|Phone|Mobile|OpenHarmony|BlackBerry/)) 
}

/**
 * @Description: 系统浏览器
 * @return {*}
 */
function isMobileBrowser() {
  return !isAliPayJS() && !isWXJS() && !isUnionPayJS();
}

export { isWXJS, isAliPayJS, isUnionPayJS, isWebEnv, isMobileBrowser };
