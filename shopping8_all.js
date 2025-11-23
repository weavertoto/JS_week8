// 產品區塊
// [ V ] 瀏覽產品列表
// [ V ] 篩選產品
// [ V ] 加入購物車：將事件綁定在整個產品列表上，提升效能

// 購物車區塊
//  確認購物車列表
//   [ V ] 瀏覽購物車內容
//  編輯 / 刪除購物車
//   [ V ] 刪除單一商品
//   [ V ] 刪除所有品項

// 訂單區塊
//  驗證內容：先在前端進行驗證，通過後再送出訂單，減少資源耗費
//   [ V ] 檢查購物車有無商品
//   [ V ] 檢查表單欄位是否有填寫
//   [ V ] 送出訂單
//   [ V ] 送出後清空表單



// 請代入自己的網址路徑
const baseUrl = "https://livejs-api.hexschool.io/api/livejs/v1/customer/";
const apiPath = "tungtung";
const token = "ald01Kn2v2Scl3deW6Aff5F25jD2";

// 將 DOM query 與全域表單按鈕移到檔案上方（或至少在 renderCarts 呼叫前宣告）
const productWrap = document.querySelector(".productWrap");
const productSelect = document.querySelector(".productSelect");
const shoppingCartTableBody = document.querySelector(".shoppingCart-table tbody");
const shoppingCartTotal = document.querySelector(".total");
const discardAllBtn = document.querySelector(".discardAllBtn");

// 送單相關 DOM 也提早宣告
const orderApiUrl = `${baseUrl}${apiPath}/orders`;
const orderInfoBtn = document.querySelector(".orderInfo-btn");
const customerName = document.querySelector("#customerName");
const customerPhone = document.querySelector("#customerPhone");
const customerEmail = document.querySelector("#customerEmail");
const customerAddress = document.querySelector("#customerAddress");
const tradeWay = document.querySelector("#tradeWay");
const orderInfoForm = document.querySelector(".orderInfo-form");



// 取得產品列表
const productApiUrl = `${baseUrl}${apiPath}/products`;

function getProductList() {
  axios.get(productApiUrl)
    .then(function (response) {
      //console.log(response.data);
      products = response.data.products || []; 
      renderProducts(products);
      //console.log(products);
    })
    .catch(function(error){
      console.log(error)
      console.log("getProductList error:", error?.response?.data?.message || error?.message || error);
    })
}
  // || [] 是一個「預設值」技巧，如果 response.data.products 有正常值 → 就用它，否則 → 使用 []（空陣列）
  // 使用 optional chaining .?.（選擇性連鎖語法）是 JavaScript 在 ES2020 新增的語法。
  // 物件屬性不存在時，不要報錯，而是回傳 undefined。
  // 如果要取得深層資料：console.log(error.response.data.message);
  // 假如 response 沒回來，或 data 沒有，程式就會直接爆掉：TypeError: Cannot read properties of undefined ...
  // console.log(error?.response?.data?.message); 
  // 如果中間任何一層不存在就會乖乖回傳 undefined，不會報錯、不會中斷程式。



//篩選產品，監聽按鈕，安全綁定事件
let products = []

if (productSelect) {
productSelect.addEventListener("change",function(){
    if (productSelect.value === "全部"){
      renderProducts(products);
    } else {
        const filterProducts = [];
        products.forEach(function(product){
            if (product.category === productSelect.value){
                filterProducts.push(product);
            }
        });
        renderProducts(filterProducts);
    }
});
}

// 監聽加入購物車（事件代理），安全綁定事件
if (productWrap) {
 productWrap.addEventListener("click", function(e){
  e.preventDefault(); //先取消預設行為(連結)
  if (e.target.classList.contains("addCardBtn")){
    const productId = e.target.dataset.id;
    if (productId){
      addCartItem(productId, 1); //預設quantity = 1
    } 
  }
 });
}

//渲染產品列表
function renderProducts(data){
  if (!Array.isArray(data)) {
        productWrap.innerHTML = "";
        return;
    }
    
    let productList = "";
    data.forEach(function(product){
        productList += `<li class = "productCard">
        <h4 class="productType">新品</h4>
                <img 
                src="${product.images}" 
                alt="" 
                >
                <a href="#" class="addCardBtn" data-id="${product.id}">加入購物車</a>
                <h3>${product.title}</h3>
                <del class="origin_price">NT${product.origin_price}</del>
                <p class="nowPrice">NT${product.price}</p>
            </li>`;
    });
    productWrap.innerHTML = productList;
}

  // 陣列檢查最佳組合（Array.isArray(data) + 預設值）
  // 因為 API 很可能欄位沒回、不是陣列（物件、字串）、回 null
  // 如果傳進來的 data 不是陣列，就把畫面清空，然後直接結束函式。
  // (避免後面程式因資料格式不對而報錯）
  // Array.isArray(data) 判斷 data 是否為陣列
  // !Array.isArray(data) 代表 不是陣列（“!” 表示否定）
  // productWrap.innerHTML = "" 把網頁上顯示商品的區塊清空



// 取得購物車列表
const cartApiUrl = `${baseUrl}${apiPath}/carts`;

// 如果找不到 DOM 元素，給出警告以利偵錯
if (!shoppingCartTableBody) console.warn("找不到 .shoppingCart-table tbody，請確認 HTML class 或 script 執行時機。");
if (!shoppingCartTotal) console.warn("找不到 .total，請確認 HTML class 或 script 執行時機。");
let carts = []
let finalTotal = 0

function getCartList() {
  axios.get(cartApiUrl)
    .then(function (response) {
      //console.log("Full response object:", response);
      //console.log("Response data:", response.data);
      carts = response.data.carts || [];
      finalTotal = response.data.finalTotal ?? 0;
      //console.log(carts);
      renderCarts();
    })
    .catch(function(error){
      console.log(error)
      console.log("getCrtList error:", error?.response?.data?.message || error?.message || error);
    });
}
  // Nullish Coalescing Operator（??）只有在 null 或 undefined 時才用右邊的預設值（比 || 更精準，更尊重後端的真實資料）
  // 如果後端真的給 0（免費）API 回來 0 的時候， || 會誤以為沒資料，回傳❌變成預設值 ， ?? 會保留回傳 0 



// 渲染購物車列表（安全取值，防禦性程式設計）
function renderCarts(){
  let cartList = "";
  carts.forEach(function(item){
    const prod = item.product || {};
    const imgSrc = Array.isArray(prod.images) ? (prod.images[0] || "") : (prod.images || "");
    const title = prod.title || "";
    const origin = prod.origin_price ?? 0;
    const price = prod.price ?? 0;
    const qty = item.quantity ?? 0;
    const id = item.id || "";

    cartList += `<tr>
                   <td>
                     <div class="cardItem-title">
                        <img src="${imgSrc}" alt="">
                            <p>${title}</p>
                      </div>
                   </td>
                   <td>NT$${origin}</td>
                   <td>${qty}</td>
                   <td>NT$${price}</td>
                   <td class="discardBtn">
                      <a href="#" class="material-icons" data-id="${id}">
                        clear
                      </a>
                   </td>
                 </tr>`;
  });
  if (shoppingCartTableBody) shoppingCartTableBody.innerHTML = cartList;
  if (shoppingCartTotal) shoppingCartTotal.textContent = `NT$${finalTotal}`;

  // 檢查購物車有無商品
  if (orderInfoBtn) { // 防止 orderInfoBtn 未定義
    if(!carts.length){ // 如果購物車陣列為 0=沒有訂單 條件為真
    orderInfoBtn.setAttribute("disabled", true); // 禁用按鈕：如果購物車是空的 (carts.length 為 0)
    // 則使用 setAttribute 方法將按鈕的 disabled 屬性設定為 true，禁用該按鈕。防止使用者在購物車沒有商品時結帳。
  } else { // 如果購物車非空
    orderInfoBtn.removeAttribute("disabled"); // 啟用按鈕：移除按鈕上的 disabled 屬性，啟用該按鈕，允許使用者點擊結帳。
  }
 }
}

  // 安全取值 (Defensive Programming)
  // prod = item.product || {}：使用 邏輯 OR 運算子 (||) 來提供一個 預設值。
  // 如果左邊的運算元 (例如 item.product) 是 Falsy (如 null, undefined, 0, "" 等)
  // 則會取右邊的值 {}。這可以防止在嘗試存取不存在的屬性 (如 null.title) 時發生錯誤。
  // origin = prod.origin_price ?? 0：使用 空值合併運算子 (??)。
  // 它比 || 更嚴格，只會在左邊運算元為 null 或 undefined 時 才會取右邊的值。
  // 這對於數字欄位特別有用，因為它允許數值 0 存在，而不會被誤判為需要使用預設值。
  // imgSrc = Array.isArray(prod.images) ? (prod.images[0] || "") : (prod.images || "");
  // 安全地取得商品圖片的來源 URL (imgSrc)，並考慮到圖片資料可能有多種格式（單一字串或陣列）。
  // 經典的 三元運算子 (Ternary Operator) 結構，用於根據條件選擇兩個值之一：
  // 條件 ? (左是陣列)如果為真時的值 : 如果為假時的值(右是字串)

  // if() 檢查 shoppingCartTableBody 是否已經成功取得對應的 DOM 元素（即它不是 null 或 undefined）。
  // 這樣可以防止如果網頁上沒有這個元素時，程式碼嘗試操作它而導致錯誤。



// 初始化動作集合管理
function init(){
  getProductList();
  getCartList(); 
}

init();



// 加入購物車
function addCartItem(id) {
  const data = {
    data: {
      productId: id,
      quantity: 1,
    },
  };
  axios.post(cartApiUrl, data)
  .then(function (response) {
    carts = response.data.carts || [];
    finalTotal = response.data.finalTotal ?? 0;
    renderCarts(); //更新購物車內容並渲染
    //console.log(response.data);
    })
    .catch(function(error){
      console.log(error)
    console.log("addCartItem error:", error?.response?.data?.message || error?.message || error);
  });
}


// 清除購物車內全部產品
// 監聽全部刪除點選動作，安全綁定事件
if (discardAllBtn) {
 discardAllBtn.addEventListener("click",function(e){
  e.preventDefault();
  deleteAllCartList();
 });
}

function deleteAllCartList() {
  axios.delete(cartApiUrl).
    then(function (response) {
      carts = response.data.carts || [];
      finalTotal = response.data.finalTotal ?? 0;
      renderCarts();
    })
    .catch(function(error){
      console.log(error)
    console.log("deleteAllCartList error:", error?.response?.data?.message || error?.message || error);
  });
}

// 刪除購物車內特定產品
// 監聽特定刪除點選動作
shoppingCartTableBody.addEventListener("click",function(e){
  e.preventDefault();
  const cartId = e.target.dataset.id;
  if (cartId) {
    deleteCartItem(cartId);
  }
})
function deleteCartItem(cartId) {
  axios.delete(`${cartApiUrl}/${cartId}`)
  .then(function (response) {
      carts = response.data.carts || [];
      finalTotal = response.data.finalTotal ?? 0;
      renderCarts();
    })
    .catch(function(error){
      console.log(error)
    console.log("deleteCartItem error:", error?.response?.data?.message || error?.message || error);
  });
}


//送出訂單：修正為回傳 Promise，並且呼叫正確的 getCartList()
function submitOrder(formData) {
  return axios.post(orderApiUrl, formData)
  .then(function(response){
    orderInfoForm?.reset();
    // 表單重設：使用 Optional Chaining (?.) 檢查 orderInfoForm (訂單資訊表單) 是否存在
    // 如果存在，則呼叫它的 reset() 方法，清除表單欄位內容。
    // 重新整理購物車：檢查全域變數 getCartList 是否是一個函式。
    // 如果是，則呼叫它，用來刷新購物車列表，因為訂單送出後購物車應該被清空。
    if (typeof getCartList === "function") getCartList();
    return response;
    // 將後端的回應 (包含訂單建立成功的資訊) 傳回 給外部的 .then() 處理。
  })
  .catch(function(error){ // 如果 API 請求失敗 (網路錯誤或狀態碼 4xx/5xx)。
      console.log("submitOrder error:", error?.response?.data?.message || error?.message || error);
      return Promise.reject(error); // 回傳拒絕的 Promise：
      // 將失敗的錯誤物件包裝成一個被拒絕的 Promise 傳回
      // 這樣外部呼叫者才能在他們的 .catch() 中接收到這個錯誤。
  });
}


// 綁定送單按鈕（先檢查存在)
if (orderInfoBtn) {
orderInfoBtn.addEventListener("click",function(e){
  e.preventDefault();
  // 隱藏驗證錯誤提示（若存在）
  customerName?.nextElementSibling && (customerName.nextElementSibling.style.display = "none");
  customerPhone?.nextElementSibling && (customerPhone.nextElementSibling.style.display = "none");
  customerEmail?.nextElementSibling && (customerEmail.nextElementSibling.style.display = "none");
  customerAddress?.nextElementSibling && (customerAddress.nextElementSibling.style.display = "none");
  // 在每次點擊送單時，先使用 Optional Chaining 取得表單欄位的 DOM 元素 (customerName 等)
  // 並透過 nextElementSibling 取得緊跟在欄位之後的元素（通常是錯誤提示文字）
  // 然後將其樣式 display 設定為 "none"，清除 上一次的錯誤提示。

 // 送出購買訂單
  const name = customerName.value.trim() ||"";
  const tel = customerPhone.value.trim() ||"";
  const email = customerEmail.value.trim() ||"";
  const address = customerAddress.value.trim() ||"";
  const payment = tradeWay.value ||"";

  //檢查有無填寫姓名電話地址欄位
  let isError = false;
  if(!name){
    customerName?.nextElementSibling && (customerName.nextElementSibling.style.display = "block");
    isError = true;
  }
  if(!tel){
    customerPhone?.nextElementSibling && (customerPhone.nextElementSibling.style.display = "block");
    isError = true;
  }
  if(!email){
    customerEmail?.nextElementSibling && (customerEmail.nextElementSibling.style.display = "block");
    isError = true;
  }
  if(!address){
    customerAddress?.nextElementSibling && (customerAddress.nextElementSibling.style.display = "block");
    isError = true;
  }

  // 檢查購物車是否有商品
  if (!carts.length) {
  console.warn("購物車為空，請先加入商品再下單");
  isError = true;
  }

  if (!isError) { // 所有驗證通過：如果 isError 仍為 false，表示所有欄位檢查都通過。
    const formData = {
    data: {
      user: {
        name, //物件的屬性名稱=值的名稱時可用縮寫
        tel,
        email,
        address,
        payment,
      },
      },
    };
    // 防止重複送出
    orderInfoBtn.setAttribute("disabled", true); 
    // 在發送請求前，先將送出按鈕禁用 (disabled)，避免使用者在等待伺服器回覆期間多次點擊。
    submitOrder(formData)
      .then(function(response){
        console.log("送出訂單成功:", response.data);
        // 請求成功後處理：在主控台輸出訂單成功的訊息。
       })
      .catch(function(error){
        console.log(error);
        console.log("submitOrder error:", error?.response?.data?.message || error?.message || error);
        // 請求失敗後處理：由於 submitOrder 已經處理了錯誤訊息輸出
        // 這裡的 .catch 主要是用於在 UI 上顯示錯誤訊息給使用者
        // （雖然此處沒有具體 UI 邏輯，但結構上是完整的）。
      })
     .finally(function(){
        orderInfoBtn.removeAttribute("disabled");
        // 最終處理：無論請求成功或失敗，都會執行此區塊。
        // 重新啟用按鈕：移除 disabled 屬性，允許按鈕再次被點擊。
     });
  } //結束 if (!isError) 區塊。
}); //結束 click 事件監聽器。
} //結束 if (orderInfoBtn) 區塊。





// function createOrder() {
//   axios.post(orderApiUrl,
//     {
//       "data": {
//         "user": {
//           "name": "六角學院",
//           "tel": "07-5313506",
//           "email": "hexschool@hexschool.com",
//           "address": "高雄市六角學院路",
//           "payment": "Apple Pay"
//         }
//       }
//     }
//   ).
//     then(function (response) {
//       console.log(response.data);
//     })
//     .catch(function(error){
//       console.log(error.response.data);
//     })
// }

// const adminOrderApiUrl = `${baseUrl}admin/${apiPath}/orders`;
// // 取得訂單列表
// function getOrderList() {
//   axios.get(adminOrderApiUrl,
//     {
//       headers: {
//         'Authorization': token
//       }
//     })
//     .then(function (response) {
//       console.log(response.data);
//     })
//     .catch(function(error){
//     console.log(error.response.data.message);
//     });
// }

// // 修改訂單狀態

// function editOrderList(orderId) {
//   axios.put(adminOrderApiUrl,
//     {
//       "data": {
//         "id": orderId,
//         "paid": true
//       }
//     },
//     {
//       headers: {
//         'Authorization': token
//       }
//     })
//     .then(function (response) {
//       console.log(response.data);
//     })
//     .catch(function(error){
//     console.log(error.response.data.message);
//   });
// }

// // 刪除全部訂單
// function deleteAllOrder() {
//   axios.delete(adminOrderApiUrl,
//     {
//       headers: {
//         'Authorization': token
//       }
//     })
//     .then(function (response) {
//       console.log(response.data);
//     })
//     .catch(function(error){
//     console.log(error.response.data.message);
//   });
// }

// // 刪除特定訂單
// function deleteOrderItem(orderId) {
//   axios.delete(adminOrderApiUrl,
//     {
//       headers: {
//         'Authorization': token
//       }
//     })
//     .then(function (response) {
//       console.log(response.data);
//     })
//     .catch(function(error){
//     console.log(error.response.data.message);
//   });

// }
