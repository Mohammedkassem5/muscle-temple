export async function sendOrderEmail(order) {
  const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.REACT_APP_SENDGRID_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      personalizations: [
        {
          to: [{ email: order.userEmail }],
          subject: "Your Order Confirmation",
        },
      ],
      from: { email: "mkassem0899@gmail.com", name: "Muscle Temple" },
      content: [
        {
          type: "text/html",
          value: `
            <h2>Order Confirmation</h2>
            <p>Hi ${order.userName},</p>
            <p>Thanks for your order! Here are the details:</p>
            <ul>
              ${order.items.map(it => `<li>${it.name} x${it.quantity} - EGP${it.price}</li>`).join("")}
            </ul>
            <p><strong>Total:</strong> EGP${order.total}</p>
          `,
        },
      ],
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error("Failed to send email: " + err);
  }

  return true;
}
