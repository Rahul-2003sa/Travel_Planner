// functions/createOrder.js
const Razorpay = require("razorpay");

exports.handler = async function(event, context) {
  try {
    const { amount } = JSON.parse(event.body);

    const razorpay = new Razorpay({
      key_id: "YOUR_RAZORPAY_KEY",       // Replace with your Key ID
      key_secret: "YOUR_RAZORPAY_SECRET" // Replace with your Key Secret
    });

    const options = {
      amount: amount, // amount in paise
      currency: "INR",
      receipt: `receipt_${Math.floor(Math.random() * 10000)}`
    };

    const order = await razorpay.orders.create(options);

    return {
      statusCode: 200,
      body: JSON.stringify(order)
    };

  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
