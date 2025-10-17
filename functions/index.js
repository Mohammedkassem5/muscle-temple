const functions = require("firebase-functions");
const admin = require("firebase-admin");
const sgMail = require("@sendgrid/mail");

admin.initializeApp();
sgMail.setApiKey(functions.config().sendgrid.key);

exports.sendOrderEmail = functions.firestore
  .document("orders/{orderId}")
  .onCreate(async (snap, context) => {
    const order = snap.data();
    if (!order || !order.userEmail) return null;

    const itemsHtml = (order.items || [])
      .map(
        (it) =>
          `<tr>
             <td>${it.name} ${it.flavor ? `(${it.flavor})` : ""}</td>
             <td>x${it.quantity}</td>
             <td>EGP${Number(it.price).toFixed(2)}</td>
           </tr>`
      )
      .join("");

    const msg = {
      to: order.userEmail,
      from: {
        email: functions.config().sendgrid.from,
        name: functions.config().sendgrid.name,
      },
      subject: "Your Order Confirmation",
      html: `
        <h2>Order Confirmation</h2>
        <p>Hi ${order.userName || "Customer"}, thanks for your order!</p>
        <h3>Order Details</h3>
        <table>${itemsHtml}</table>
        <p><strong>Total:</strong> EGP${Number(order.total).toFixed(2)}</p>
        <p><strong>Delivery:</strong> ${order.deliveryMethod?.label || ""}</p>
      `,
    };

    try {
      await sgMail.send(msg);
      console.log("✅ Email sent to", order.userEmail);
    } catch (err) {
      console.error("❌ Failed to send email:", err);
    }
    return null;
  });
