

/**
 * @Description: 将px转换为vw
 * @param {*} value
 * @return {*}
 */
export const pxToVw = (value) => {
  return (value / 750) * 100 + 'vw';
};


// 发送网络请求，查询pre_order_id，对应的状态
const queryPreOrderStatus = async (pre_order_id) => {
  try {
    const response = await fetch(`https://api.huifu.com/trade/queryorder`, {
      method: 'POST',
      body: JSON.stringify({
        pre_order_id:pre_order_id,
      }),
      headers: {
        'Content-Type': 'application/json', 
      },
    });

    const data = await response.json();
    console.log('查詢預下单結果:', data);
    return data;
  } catch (err) {
    console.error('查詢預下單失敗:', err);
    // 將錯誤向上拋出，讓調用者也能處理
    throw err;
  }
}

// 查询订单交易状态
const queryOrderStatus = async (req_seq_id,huifu_id, req_date) => {
  try {
    const response = await fetch(`https://api.huifu.com/trade/hostingpay/hosting/queryorder`, {
      method: 'POST',
      body: JSON.stringify({
        data: {
              req_seq_id: req_seq_id,
              huifu_id: huifu_id,
              req_date: req_date,
            },
      }),
      headers: {
        'Content-Type': 'application/json', 
      },
    });

    const data = await response.json();
    return data;
  } catch (err) {
    throw err;
  }
}
export { queryPreOrderStatus, queryOrderStatus };
