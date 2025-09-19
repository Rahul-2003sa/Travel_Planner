const busBtn = document.getElementById("busBtn");
const trainBtn = document.getElementById("trainBtn");
const routesDiv = document.getElementById("routes");

let currentRoute = null;
let passengerCount = 1;
let activePaymentSection = null;

const busRoutes = [
  { name: "IntrCity SmartBus", time: "18:30", price: 499 },
  { name: "Vikram Travels", time: "19:30", price: 650 },
  { name: "V Kaveri Travels", time: "21:15", price: 1170 },
  { name: "Kaveri Travels", time: "19:00", price: 1100 },
  { name: "FlixBus", time: "16:45", price: 928 },
  { name: "zingbus Maxx", time: "19:55", price: 950 },
  { name: "Orange Tours & Travels", time: "20:00", price: 1200 },
  { name: "Kesineni Tours & Travels", time: "21:30", price: 1300 },
  { name: "KPN Travels", time: "22:00", price: 1250 },
  { name: "Sri Krishna Travels", time: "19:30", price: 1150 },
  { name: "VKV Travels", time: "21:00", price: 1400 },
  { name: "Bharathi Travels", time: "20:30", price: 1350 },
  { name: "Yolo Bus", time: "19:45", price: 1050 },
  { name: "LIMOLINER", time: "20:15", price: 1450 },
  { name: "Shyamoli Paribahan Pvt Ltd", time: "19:00", price: 1100 }
];

const trainRoutes = [
  { name: "MAS NSL EXPRESS", time: "09:15", price: 415 },
  { name: "CHARMINAR SF EXP", time: "17:30", price: 800 },
  { name: "MAS CHZ SF EXP", time: "16:45", price: 750 },
  { name: "KACHEGUDA EXP", time: "16:05", price: 700 },
  { name: "MAS KCVL AC SPL", time: "18:00", price: 850 },
  { name: "CBE BJU SPL", time: "15:00", price: 900 },
  { name: "TPTY FESTVL SPECIAL", time: "15:00", price: 950 },
  { name: "NARASAPUR HYDERABAD DECAN SPECIAL", time: "18:00", price: 1000 },
  { name: "RAMESWARAM - SECUNDERABAD SPECIAL", time: "05:00", price: 1100 },
  { name: "PUDUCHERRY - KACHEGUDA EXPRESS", time: "16:40", price: 1200 },
  { name: "HYDERABAD EXPRESS", time: "18:20", price: 1250 },
  { name: "CHARLAPALLI - MGR CHENNAI CENTRAL SF EXP", time: "17:00", price: 1300 },
  { name: "MADURAI - SECUNDERABAD SF EXP", time: "10:00", price: 1350 },
  { name: "TIRUNELVELI - SECUNDERABAD SF EXP", time: "12:00", price: 1400 },
  { name: "TRICHY - SECUNDERABAD SF EXP", time: "14:00", price: 1450 }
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

    try {
      // Use relative URL for Netlify dev
      const response = await fetch("/.netlify/functions/createOrder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount })
      });

      if (!response.ok) throw new Error("Failed to create order");

      const order = await response.json();

      const options = {
        key: "rzp_test_RAQukVIhGD1KfY",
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

    } catch (err) {
      console.error(err);
      alert("Error creating payment order. Check console.");
    }
  });
}
