// functions/createOrder.js
const Razorpay = require("razorpay");

exports.handler = async function (event, context) {
  try {
    const { amount } = JSON.parse(event.body);

    if (!amount || typeof amount !== "number") {
      return {
        statusCode: 400,
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
        body: JSON.stringify({ error: "Invalid amount" })
      };
    }

    const razorpay = new Razorpay({
      key_id: "rzp_test_RAQukVIhGD1KfY",      // Replace with your Key ID
      key_secret: "tbr6PJLeCn14KU60GiFMnXr5"  // Replace with your Key Secret
    });

    const options = {
      amount: amount, // in paise
      currency: "INR",
      receipt: `receipt_${Math.floor(Math.random() * 10000)}`,
      payment_capture: 1
    };

    const order = await razorpay.orders.create(options);

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*"
      },
      body: JSON.stringify(order)
    };

  } catch (error) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
      body: JSON.stringify({ error: error.message })
    };
  }
};
