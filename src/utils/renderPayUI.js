import { isAliPayJS, isWXJS, isUnionPayJS, isMobileBrowser } from './checkAgentEnv';
import { pxToVw, queryOrderStatus } from './index';
import { payTypeDescEnum, miniProgramEnum, payBase64Img } from './enum';


/**
 * 渲染H5支付checkout
 * @param {*} element 
 * @param {*} options 
 * @returns 
 */
export const renderH5Checkout = (element, options) => {
  console.log('renderH5Checkout' + options);
  // options 检查
  const userCreatePreOrder = options.createPreOrder;
  const callback = options.callback;

  // 進行一個基本的檢查，確保傳入的是一個函式
  if (typeof userCreatePreOrder !== 'function') {
    console.error('SDK Error: createPreOrder 必須是一個函式。');
    // 可以返回一個錯誤提示的元素，或直接返回 null
    const errorElement = document.createElement('div');
    errorElement.textContent = 'SDK 初始化失敗：缺少 createPreOrder 方法。';
    return errorElement;
  }

  const checkoutContainer = document.createElement('div');
  checkoutContainer.className = 'checkout-container';
  checkoutContainer.style.color = '#000';
  checkoutContainer.style.fontSize = pxToVw(28);
  checkoutContainer.style.margin = `0 ${pxToVw(22)}`;
  checkoutContainer.style.padding = `${pxToVw(32)} 0`;
  checkoutContainer.style.borderBottom = '1px solid #ddd';

  const optionsContainer = document.createElement('div');
  optionsContainer.className = 'payment-options';
  let paymentMethods = ['wechatpay', 'alipay', 'unionpay'];
  if (isAliPayJS()) {
    paymentMethods = ['alipay'];
    checkoutContainer.dataset.selectedMethod = 'alipay';
  } else if (isWXJS()) {
    paymentMethods = ['wechatpay'];
    checkoutContainer.dataset.selectedMethod = 'wechatpay';
  } else if (isUnionPayJS()) {
    paymentMethods = ['unionpay'];
    checkoutContainer.dataset.selectedMethod = 'unionpay';
  } else {
    paymentMethods = ['wechatpay', 'alipay'];
    checkoutContainer.dataset.selectedMethod = 'wechatpay';
  }

  paymentMethods.forEach((method) => {
    const btn = renderOpionPayBtn(method, paymentMethods[0] == method);
    optionsContainer.appendChild(btn);
  });
  checkoutContainer.appendChild(optionsContainer);
  const confirmBtn = document.createElement('button');
  confirmBtn.className = 'confirm-payment-btn';
  confirmBtn.textContent = '支付';
  confirmBtn.style.marginTop = '20px';
  confirmBtn.style.width = '100%';
  checkoutContainer.appendChild(confirmBtn);
  optionsContainer.addEventListener('click', (event) => {
    const clickedOption = event.target.closest('.payment-option');
    if (!clickedOption) return;
    checkoutContainer.dataset.selectedMethod = clickedOption.dataset.method;
    confirmBtn.disabled = false;
  });
  confirmBtn.addEventListener('click', async () => {

    const method = checkoutContainer.dataset.selectedMethod;
    let {pre_order_id, huifu_id, req_seq_id, req_date} = await userCreatePreOrder(method);
    console.log('返回预下单id：' + pre_order_id);
    if (!pre_order_id) {
      callback({
        code: '0001',
        msg: 'pre_order_id 获取失败',
      });
      return;
    }
    let url = combileUrl(method, pre_order_id, callback);
    console.log(url);
    window.location.href = url;
    handlePayResult(callback, huifu_id, req_seq_id, req_date);

  });
  element.appendChild(checkoutContainer);
};

//处理支付结果
const handlePayResult = async (callback, huifu_id, req_seq_id, req_date) => {
 
    
    // 轮询查询订单状态，两秒查一次
    let intervalId = setInterval(async () => {
    let result = await queryOrderStatus(req_seq_id, huifu_id, req_date);
    // console.log('查询订单状态结果:', result);
    // 判断支付状态
    if(result?.data?.trans_stat === '1') {
      // 订单支付成功
      callback({
        code: '00000000',
        msg: '支付成功',
        data: result,
      });
      clearInterval(intervalId);
    }
  }, 2000);
  // 轮询最多五分钟
  setTimeout(() => {
    clearInterval(intervalId);
    callback({
      code: '00000002',
      msg: '支付超时',
    });
  }, 300000);
}


/**
 * @Description: 渲染web checkout模块
 * @param {*} element
 * @param {*} options
 * @return {*}
 */
export const renderWebPayCheckout = async (element, options) => {
  const {
    createPreOrder,
    callback,
    paymentMethods = ['alipay', 'wechatpay', 'unionpay', 'quickpay'],
    appearance = {},
  } = options;

  // 進行一個基本的檢查，確保傳入的是一個函式
  if (typeof createPreOrder !== 'function') {
    console.error('SDK Error: createPreOrder 必须是一个函数');
    // 可以返回一個錯誤提示的元素，或直接返回 null
    const errorElement = document.createElement('div');
    errorElement.textContent = 'SDK 初始化失败：缺少 createPreOrder 方法。';
    return errorElement;
  }
  const { pre_order_id, huifu_id, req_seq_id, req_date } = await createPreOrder();
  console.log('-- ~ renderWebPayModule ~ pre_order_id:', pre_order_id);

  // 创建iframe
  const iframe = document.createElement('iframe');
  iframe.style.width = '100%';
  iframe.style.height = '300px';
  iframe.style.border = 'none';
  iframe.src = `https://api.huifu.com/hostingh5/pay/pages/cashier/pcPay?jump_id=${pre_order_id}&huifu_id=${huifu_id}&bank_switch=Y&paymentMethods=${paymentMethods.join(
    ',',
  )}`;

  // Append iframe to container
  element.appendChild(iframe);

  // Send payment methods to iframe when it's ready
  iframe.onload = function () {
    iframe.contentWindow.postMessage({ paymentMethods, appearance }, '*');
  };

  // Listen for selection from iframe
  window.addEventListener('message', function (event) {
    if (event.data.type === 'payment_data') {
      console.log('Selected payment method:', event.data);
      // Handle the selected payment method
      if(callback && typeof callback === 'function') {
        callback(event.data.data);
      }
    }
  });
  // 处理支付结果
  return { error: null };
};



/**
 * @Description: H5 单支付按钮
 * @param {*} bindElement
 * @param {*} type
 * @param {*} options
 * @return {*}
 */
export const renderH5PayButton = (bindElement, type, options) => {
  const userCreatePreOrder = options.createPreOrder;
  const callback = options.callback;

  // 進行一個基本的檢查，確保傳入的是一個函式
  if (typeof userCreatePreOrder !== 'function') {
    console.error('SDK Error: createPreOrder 必須是一個函式。');
    // 可以返回一個錯誤提示的元素，或直接返回 null
    const errorElement = document.createElement('div');
    errorElement.textContent = 'SDK 初始化失敗：缺少 createPreOrder 方法。';
    return errorElement;
  }

  const element = document.createElement('div');
  element.className = `pay-button-${type}`;
  element.innerHTML = `${payTypeDescEnum[type]}`;
  element.style.width = '90%';
  element.style.height = pxToVw(100);
  element.style.border = 'none';
  element.style.display = 'flex';
  element.style.justifyContent = 'center';
  element.style.alignItems = 'center';
  element.style.backgroundColor = miniProgramEnum[type]['backgroundColor'];
  element.style.color = '#fff';
  element.style.fontSize = pxToVw(34);
  element.style.fontWeight = 'bold';
  element.style.cursor = 'pointer';
  element.style.borderRadius = '8px';
  element.style.outline = 'none';
  element.style.margin = '10px auto';
  element.addEventListener('click', async () => {

    let {pre_order_id, huifu_id, req_seq_id, req_date} = await userCreatePreOrder(type);
    let url = combileUrl(type, pre_order_id, callback);
    handlePayResult(callback, huifu_id, req_seq_id, req_date);
    
    window.location.href = url;
  });
  bindElement.appendChild(element);
};



export const renderWebPayButton = (element,type, options) => {
  console.log('-- ~renderWebPayButton options:', options);
  options.paymentMethods = [type];
  renderWebPayCheckout(element, options);
  return { error: null };
};

function combileUrl(method, pre_order_id, callback) {
  
    const query = encodeURIComponent(`p=${pre_order_id}`);

    let url = '';
    if (method === 'alipay') {
      if(isAliPayJS()){
        url = `https://api.huifu.com/hostingh5/pay/pages/cashier/index?preOrderId=${pre_order_id}&paymentMethods=alipay`;
      }else{
        const alipayAppId = miniProgramEnum['alipay']['appId'];
        url = `alipays://platformapi/startapp?appId=${alipayAppId}&page=pages/cashier/cashier?${query}%26s%3Dapp&bank_switch=Y`;
      }
    } else if (method === 'wechatpay') {
      // 跳转至微信链接
      if (isWXJS()) {
        url = `https://api.huifu.com/hostingh5/pay/pages/cashier/index?preOrderId=${pre_order_id}&paymentMethods=wechatpay`;
      } else {
        const wxAppId =  miniProgramEnum['wechatpay']['appId'];
        url = `weixin://dl/business/?appid=${wxAppId}&version=release&path=pages/cashier/cashier&query=${query}`;
      }
    } else if (method === 'unionpay') {

      // 跳转至云闪付链接
      if(isUnionPayJS()){
        url = `https://api.huifu.com/hostingh5/pay/pages/cashier/index?preOrderId=${pre_order_id}&paymentMethods=unionpay`;
      }else{
        callback(
          {
            code: '0003',
            msg: '非云闪付App 环境，暂不支持',
          })
          return
      }
    }
    console.log(url);
    return url;
}


function renderOpionPayBtn(method, checked) {
  const option = document.createElement('div');
  option.className = 'payment-option';
  option.dataset.method = method;
  option.style.display = 'flex';
  option.style.alignItems = 'center';
  option.style.justifyContent = 'space-between';
  // 创建label元素
  const label = document.createElement('label');
  label.htmlFor = method;
  label.style.width = '100%';
  label.style.display = 'flex';
  label.style.alignItems = 'center';
  label.style.height = '40px';

  // 创建图片元素
  const img = document.createElement('img');
  img.src = payBase64Img[method];
  img.style.width = '20px';
  img.style.height = '20px';
  img.style.marginRight = '10px';

  // 创建文本span
  const span = document.createElement('span');
  span.textContent = `${payTypeDescEnum[method]}`;
  span.style.color = '#000';
  span.style.fontSize = '14px';
  span.style.margin = `0 ${pxToVw(10)}`;

  // 创建隐藏的单选按钮
  const radioInput = document.createElement('input');
  radioInput.type = 'radio';
  radioInput.id = method;
  radioInput.style.height = '20px';
  radioInput.style.width = '20px';
  radioInput.style.position = 'relative';
  radioInput.style.right = '0px';

  radioInput.name = 'paymentMethod';
  radioInput.value = method;
  radioInput.checked = checked;

  // 组装元素
  label.appendChild(img);
  label.appendChild(span);

  option.appendChild(label);
  option.appendChild(radioInput);

  return option;
}
