
import {
  renderWebPayCheckout,
  renderH5PayButton,
  renderWebPayButton,
  renderH5Checkout,
} from './utils/renderPayUI';
import { isWebEnv, isMobileBrowser } from './utils/checkAgentEnv';

/**
 * @Description: 组件类
 * @return {*}
 */
class Component {
  constructor(type, options) {
    if (!type) {
      return { error: 'Type is required' };
    }
    this.type = type;
    this.options = options;
    this.element = null;
  }

  mount(selector) {
    if (!selector) {
      return { error: 'Selector is required' };
    }
    this.element = document.querySelector(selector);
    console.log('---this.type---', this.type);
    // 支付按钮
    if (this.type === 'alipay' || this.type === 'wechatpay' || this.type === 'unionpay') {
      if(isWebEnv()){
        return renderWebPayButton(this.element, this.type, this.options);
      }else{
        return renderH5PayButton(this.element, this.type, this.options);
      }
    } else if (this.type === 'checkout') {
      // 支付收银台
      if (isWebEnv()) {
        this.element.style.display = 'flex';
        this.element.style.justifyContent = 'center';
        this.element.style.alignItems = 'center';
        this.element.style.minHeight = '300px';
        this.element.style.minWidth = '400px';
        // 渲染pc支付模块
        return renderWebPayCheckout(this.element, this.options);
      } else {
        return renderH5Checkout(this.element, { ...this.options });
      }

    }
  }



  /**
   * @Description: 渲染支付按钮
   * @return {*}
   */
  renderPaymentButton() {
    // 判断是否是web环境
    if (isWebEnv()) {
      this.element.style.display = 'flex';
      this.element.style.justifyContent = 'center';
      this.element.style.alignItems = 'center';
      this.element.style.minHeight = '300px';
      this.element.style.minWidth = '400px';
      // 渲染pc支付模块
      return renderWebPayButton(this.element, this.type, this.options);
    } else {
      return renderPayButton(this.element, this.type, this.options);
    }
  }


}

/**
 * @Description: 支付sdk类
 * @return {*}
 */
class HuiFuSDK {
  
  component(type, options) {
    return new Component(type, options);
  }

}

/**
 * @Description: 初始化支付sdk
 * @return {*}
 */
async function HFPay() {
  return {
    error: null,
    hfPay: new HuiFuSDK(),
  };
}

export default HFPay;
