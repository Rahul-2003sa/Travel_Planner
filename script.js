const busBtn = document.getElementById("busBtn");
const trainBtn = document.getElementById("trainBtn");
const routesDiv = document.getElementById("routes");

let currentRoute = null;
let passengerCount = 1;
let activePaymentSection = null;

const busRoutes = [
  { name: "Abhi Bus", time: "6:30 AM", price: 500 },
  { name: "VRL Travels", time: "9:00 AM", price: 650 },
  { name: "KSRTC", time: "11:45 AM", price: 450 },
  { name: "Redbus Express", time: "10:15 PM", price: 700 }
];

const trainRoutes = [
  { name: "Rajdhani Express", time: "5:15 AM", price: 1200 },
  { name: "Shatabdi Express", time: "7:45 AM", price: 1000 },
  { name: "Duronto Express", time: "2:30 PM", price: 1500 },
  { name: "Jan Shatabdi", time: "6:00 PM", price: 800 }
];

busBtn.addEventListener("click", () => showRoutes("bus"));
trainBtn.addEventListener("click", () => showRoutes("train"));

function showRoutes(mode) {
  routesDiv.innerHTML = "";
  activePaymentSection = null;
  const routes = mode === "bus" ? busRoutes : trainRoutes;

  routes.forEach(route => {
    const div = document.createElement("div");
    div.classList.add("route");
    div.innerHTML = `
      <div>
        <strong>${route.name}</strong><br>
        Departure: ${route.time}
      </div>
      <div class="price">₹${route.price}</div>
    `;
    div.addEventListener("click", () => selectRoute(div, route));
    routesDiv.appendChild(div);
  });
}

function selectRoute(routeDiv, route) {
  if (activePaymentSection) activePaymentSection.remove();

  currentRoute = route;
  passengerCount = 1;

  const paymentBox = document.createElement("div");
  paymentBox.classList.add("payment");
  paymentBox.innerHTML = `
    <div class="counter">
      <button class="minusBtn">➖</button>
      <span class="passengerCount">1</span>
      <button class="plusBtn">➕</button>
    </div>
    <button class="payBtn">Pay Now</button>
  `;

  routeDiv.insertAdjacentElement("afterend", paymentBox);
  activePaymentSection = paymentBox;

  const passengerCountEl = paymentBox.querySelector(".passengerCount");
  const minusBtn = paymentBox.querySelector(".minusBtn");
  const plusBtn = paymentBox.querySelector(".plusBtn");
  const payBtn = paymentBox.querySelector(".payBtn");

  minusBtn.addEventListener("click", () => {
    if (passengerCount > 1) {
      passengerCount--;
      passengerCountEl.textContent = passengerCount;
    }
  });

  plusBtn.addEventListener("click", () => {
    passengerCount++;
    passengerCountEl.textContent = passengerCount;
  });

 payBtn.addEventListener("click", async () => {
  const amount = currentRoute.price * passengerCount * 100; // in paise

  // Call Netlify function to create order
  const response = await fetch("/.netlify/functions/createOrder", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount })
  });

  const order = await response.json();

  const options = {
    key: "YOUR_RAZORPAY_KEY", // Key ID
    amount: order.amount,
    currency: order.currency,
    name: "India Travel Booker",
    description: `${currentRoute.name} Ticket`,
    order_id: order.id,
    handler: function (response) {
      alert(
        `Payment Successful!\nPayment ID: ${response.razorpay_payment_id}\nRoute: ${currentRoute.name}\nPassengers: ${passengerCount}\nTotal Paid: ₹${currentRoute.price * passengerCount}`
      );
    },
    prefill: {
      name: "Rahul Satla",
      email: "rahulsatla5656@gmail.com",
      contact: "7731071239"
    },
    theme: { color: "#3399cc" }
  };

  const rzp1 = new Razorpay(options);
  rzp1.open();
});

}
