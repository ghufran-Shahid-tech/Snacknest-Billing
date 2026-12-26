
"use strict";

// ELEMENTS

const $ = id => document.getElementById(id);

const custName = $("custName");
const custPhone = $("custPhone");
const custAddress = $("custAddress");

const orderType = $("orderType");
const paymentMethod = $("paymentMethod");

const customName = $("customName");
const customPrice = $("customPrice");

const customDelivery = $("customDelivery");
const customToken = $("customToken");

const billDate = $("billDate");
const billItems = $("billItems");

const sub = $("sub");
const discountPercentLabel = $("discountPercentLabel");
const discountAmountCell = $("discountAmount");

const delivery = $("delivery");
const total = $("total");

const tokenNo = $("tokenNo");

const menu = $("menu");
const categories = $("categories");

// MENU DATA

const menuData = {
  "Items": [
    ["Fried Rice Veg",300],
    ["Fried Rice Chicken",350],
    ["Chilli Chicken",400],
    ["Chow Mein",600],
    ["Zinger",500],
    ["Zinger with Cheese",550],
    ["Plain Fries",100],
    ["Mayo Fries",150],
    ["Masala Fries",150],
    ["Shawarma",250],
    ["Momos",300]
  ],

  "Combo Deals": [
    ["[ Combo 1 ] Chilli Chicken + Fried Rice + 1 Cold Drink",650],
    ["[ Combo 2 ] 2 Zinger Burgers + Saucy Fries + 2 Cold Drinks",1150],
    ["[ Combo 3 ] Cheese Zinger Burger + 1 Cold Drink",550],
    ["[ Combo 4 ] Half Momos + Half Chow Mein + 1 Cold Drink",450],
    ["[ Combo 5 ] Shawarma + Pasta + 2 Cold Drinks",850],
    ["[ Combo 6 ] Momos + Saucy Fries + 1 Cold Drink",450],
    ["[ Combo 7 ] Taste Trial Deal - Half Momos + Half Chowmein + Half Fried Rice + Half Chilli Chicken + 1 Saucy Fries + 2 Cold Drinks",999]
  ]
};

// VARIABLES

let currentCategory = "Items";

let token = Number(localStorage.getItem("token")) || 1;

let cart = {};

let deliveryCharge = 0;
let discountPercent = 0;

// INITIALIZE

document.addEventListener("DOMContentLoaded", () => {
  renderCategories();
  renderMenu();
  updateDateTime();
  renderBill();

  // Automatically update customer information on bill
  [
    custName,
    custPhone,
    custAddress,
    orderType,
    paymentMethod
  ].forEach(element => {
    element.addEventListener("input", renderBill);
    element.addEventListener("change", renderBill);
  });
});

setInterval(updateDateTime,1000);

// DATE AND TIME

function updateDateTime() {
  billDate.innerText = new Date().toLocaleString();
}

// DARK MODE

function toggleTheme() {
  document.body.classList.toggle("dark");
}

// CATEGORIES

function renderCategories() {
  categories.innerHTML = "";

  Object.keys(menuData).forEach(category => {
    const button = document.createElement("button");

    button.innerText = category;

    if(category === currentCategory) {
      button.classList.add("active");
    }

    button.onclick = () => {
      currentCategory = category;
      renderCategories();
      renderMenu();
    };

    categories.appendChild(button);
  });
}

// MENU

function renderMenu() {
  menu.innerHTML = "";

  menuData[currentCategory].forEach(item => {
    const name = item[0];
    const price = item[1];

    const quantity = cart[name]?.qty || 0;

    const itemDiv = document.createElement("div");
    itemDiv.className = "menu-item";

    const itemName = document.createElement("span");
    itemName.textContent = name + " - PKR " + price;

    const addButton = document.createElement("button");

    addButton.textContent = quantity
      ? "Add (" + quantity + ")"
      : "Add";

    addButton.onclick = () => addItem(name,price);

    itemDiv.append(itemName,addButton);
    menu.appendChild(itemDiv);
  });
}

// ADD ITEM

function addItem(name,price) {
  if(!cart[name]) {
    cart[name] = {
      qty:0,
      price:price
    };
  }

  cart[name].qty++;

  renderBill();
  renderMenu();
}

// CUSTOM ITEM

function addCustomItem() {
  const name = customName.value.trim();
  const price = Number(customPrice.value);

  if(!name || !Number.isFinite(price) || price <= 0) {
    alert("Enter valid item name and price!");
    return;
  }

  addItem(name,price);

  customName.value = "";
  customPrice.value = "";
}

// RENDER BILL

function renderBill() {
  billItems.innerHTML = "";

  let subtotal = 0;

  for(const name in cart) {
    const item = cart[name];
    const amount = item.qty * item.price;

    subtotal += amount;

    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    nameCell.className = "item";
    nameCell.textContent = name;

    const qtyCell = document.createElement("td");

    const minusButton = document.createElement("button");
    minusButton.className = "bill-qty-btn";
    minusButton.textContent = "-";
    minusButton.onclick = () => updateQty(name,-1);

    const plusButton = document.createElement("button");
    plusButton.className = "bill-qty-btn";
    plusButton.textContent = "+";
    plusButton.onclick = () => updateQty(name,1);

    qtyCell.append(minusButton);
    qtyCell.append(document.createTextNode(" " + item.qty + " "));
    qtyCell.append(plusButton);

    const amountCell = document.createElement("td");
    amountCell.textContent = amount;

    row.append(nameCell,qtyCell,amountCell);
    billItems.appendChild(row);
  }

  const discountAmount = Math.round(
    subtotal * discountPercent / 100
  );

  const finalTotal = subtotal - discountAmount + deliveryCharge;

  sub.innerText = subtotal;
  discountPercentLabel.innerText = discountPercent;

  discountAmountCell.innerText =
    discountAmount > 0 ? "-" + discountAmount : "0";

  delivery.innerText = deliveryCharge;
  total.innerText = finalTotal;

  $("billCustName").innerText = custName.value || "-";
  $("billCustPhone").innerText = custPhone.value || "-";
  $("billCustAddress").innerText = custAddress.value || "-";

  $("billOrderType").innerText = orderType.value || "-";
  $("billPayment").innerText = paymentMethod.value || "-";

  tokenNo.innerText = token;
}

// QUANTITY

function updateQty(name,change) {
  if(!cart[name]) return;

  cart[name].qty += change;

  if(cart[name].qty <= 0) {
    delete cart[name];
  }

  renderBill();
  renderMenu();
}

// DISCOUNT

function setDiscount(percent,button) {
  discountPercent = percent;

  document.querySelectorAll(".discount-btns button")
    .forEach(btn => btn.classList.remove("active"));

  button.classList.add("active");

  renderBill();
}

function removeDiscount() {
  discountPercent = 0;

  document.querySelectorAll(".discount-btns button")
    .forEach(btn => btn.classList.remove("active"));

  renderBill();
}

// DELIVERY

function setDelivery(value,button) {
  deliveryCharge = value;

  document.querySelectorAll(".delivery-btns button")
    .forEach(btn => btn.classList.remove("active"));

  button.classList.add("active");

  customDelivery.value = "";

  renderBill();
}

function applyCustomDelivery() {
  const value = Number(customDelivery.value);

  if(
    customDelivery.value === "" ||
    !Number.isFinite(value) ||
    value < 0
  ) {
    alert("Enter a valid delivery charge!");
    return;
  }

  deliveryCharge = value;

  document.querySelectorAll(".delivery-btns button")
    .forEach(btn => btn.classList.remove("active"));

  renderBill();
}

// TOKEN

function applyCustomToken() {
  const value = Number(customToken.value);

  if(
    Number.isInteger(value) &&
    value >= 0 &&
    customToken.value !== ""
  ) {
    token = value;

    localStorage.setItem("token",token);

    renderBill();
    alert("Token number updated!");
  } else {
    alert("Enter a valid token number!");
  }
}

// PRINT BILL

function printBill() {
  if(Object.keys(cart).length === 0) {
    alert("Please add items before printing!");
    return;
  }

  renderBill();
  window.print();

  // Increment token after printing
  token++;
  localStorage.setItem("token",token);

  cart = {};
  deliveryCharge = 0;
  discountPercent = 0;

  customToken.value = "";
  customDelivery.value = "";

  document.querySelectorAll(".discount-btns button")
    .forEach(btn => btn.classList.remove("active"));

  document.querySelectorAll(".delivery-btns button")
    .forEach(btn => btn.classList.remove("active"));

  renderBill();
  renderMenu();
}

// WHATSAPP

function shareWhatsApp() {
  if(Object.keys(cart).length === 0) {
    alert("Please add items first!");
    return;
  }

  let subtotal = 0;
  let message = "*SNACKNEST KITCHEN*%0A";
  
  message += "Token: " + token + "%0A";
  message += "Customer: " + (custName.value || "-") + "%0A";
  message += "Phone: " + (custPhone.value || "-") + "%0A";
  message += "Order: " + orderType.value + "%0A";
  message += "--------------------%0A";

  for(const name in cart) {
    const item = cart[name];
    const amount = item.qty * item.price;

    subtotal += amount;

    message += encodeURIComponent(
      name + " x " + item.qty + " = PKR " + amount
    ) + "%0A";
  }

  const discount = Math.round(
    subtotal * discountPercent / 100
  );

  const finalTotal = subtotal - discount + deliveryCharge;

  message += "--------------------%0A";
  message += "Subtotal: PKR " + subtotal + "%0A";
  message += "Discount: PKR " + discount + "%0A";
  message += "Delivery: PKR " + deliveryCharge + "%0A";
  message += "*TOTAL: PKR " + finalTotal + "*%0A";
  message += "Payment: " + paymentMethod.value + "%0A";
  message += "Thank you for ordering!";

  const url = "https://wa.me/?text=" + message;

  window.open(url,"_blank");
}

// CLEAR BILL

function clearBill() {
  if(!confirm("Are you sure you want to clear this bill?")) {
    return;
  }

  cart = {};
  deliveryCharge = 0;
  discountPercent = 0;

  custName.value = "";
  custPhone.value = "";
  custAddress.value = "";

  orderType.selectedIndex = 0;
  paymentMethod.selectedIndex = 0;

  customName.value = "";
  customPrice.value = "";
  customDelivery.value = "";
  customToken.value = "";

  document.querySelectorAll(".discount-btns button")
    .forEach(btn => btn.classList.remove("active"));

  document.querySelectorAll(".delivery-btns button")
    .forEach(btn => btn.classList.remove("active"));

  renderBill();
  renderMenu();
}

// OFFLINE SERVICE WORKER

if("serviceWorker" in navigator) {
  window.addEventListener("load",() => {
    navigator.serviceWorker.register("./sw.js",{
      scope:"./"
    }).then(() => {
      console.log("Snacknest Offline Ready");
    }).catch(error => {
      console.error("Service Worker Error:",error);
    });
  });
}


