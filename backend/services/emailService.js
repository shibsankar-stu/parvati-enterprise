import nodemailer from 'nodemailer';

const money = value => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(value);
const esc = value => String(value ?? '').replace(/[&<>'"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
const shell = (title,content) => `<!doctype html><html><body style="margin:0;background:#f7f2e9;font-family:Arial,sans-serif;color:#211e1a"><table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 12px"><table width="620" style="max-width:100%;background:#fff;border-radius:18px;overflow:hidden"><tr><td style="padding:24px 30px;background:#211e1a;color:#fff"><div style="color:#d79a4b;font-size:12px;letter-spacing:2px;text-transform:uppercase">Parvati Enterprise</div><h1 style="margin:8px 0 0;font-size:25px">${esc(title)}</h1></td></tr><tr><td style="padding:30px">${content}<p style="margin:28px 0 0;color:#777;font-size:13px">Need help? Call +91 98537 47839 or reply to this email.</p></td></tr></table></td></tr></table></body></html>`;
const rows = order => order.items.map(i=>`<tr><td style="padding:10px;border-bottom:1px solid #eee">${esc(i.name)} × ${i.quantity}</td><td align="right" style="padding:10px;border-bottom:1px solid #eee">${money(i.price*i.quantity)}</td></tr>`).join('');

function transporter() {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) return null;
  return nodemailer.createTransport({ host:process.env.EMAIL_HOST || 'smtp.gmail.com', port:Number(process.env.EMAIL_PORT || 587), secure:process.env.EMAIL_SECURE === 'true', auth:{user:process.env.EMAIL_USER,pass:process.env.EMAIL_PASSWORD} });
}
export async function sendOrderEmails(order) {
  const mailer=transporter();
  if (!mailer) { console.info(`Email skipped (SMTP not configured) for ${order.orderId}`); return; }
  const address=order.shippingAddress;
  const table=`<table width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0">${rows(order)}<tr><td style="padding:12px;font-weight:bold">Total</td><td align="right" style="padding:12px;font-weight:bold">${money(order.total)}</td></tr></table>`;
  const customer=shell('Your order is confirmed',`<p>Hi ${esc(address.fullName)},</p><p>Thank you for choosing us. We received your Cash on Delivery order.</p><p><strong>Order ID:</strong> ${esc(order.orderId)}<br><strong>Status:</strong> ${esc(order.status)}</p>${table}<p><strong>Delivery address</strong><br>${esc(address.address)}, ${esc(address.city)}, ${esc(address.state)} – ${esc(address.pincode)}</p>`);
  const owner=shell('New order received',`<p><strong>Order ID:</strong> ${esc(order.orderId)}<br><strong>Date:</strong> ${new Date(order.orderDate || Date.now()).toLocaleString('en-IN')}</p><p><strong>Customer</strong><br>${esc(address.fullName)} · ${esc(address.phone)}<br>${esc(address.email)}<br>${esc(address.address)}, ${esc(address.city)}, ${esc(address.state)} – ${esc(address.pincode)}</p>${table}`);
  await Promise.allSettled([
    mailer.sendMail({from:`"Parvati Enterprise" <${process.env.EMAIL_USER}>`,to:address.email,subject:`Order ${order.orderId} confirmed`,html:customer}),
    mailer.sendMail({from:`"Parvati Enterprise Orders" <${process.env.EMAIL_USER}>`,to:process.env.ADMIN_EMAIL || process.env.EMAIL_USER,subject:`New order ${order.orderId} — ${money(order.total)}`,html:owner})
  ]);
}

export async function sendOrderStatusEmail(order) {
  const mailer=transporter();if(!mailer){console.info(`Status email skipped (SMTP not configured) for ${order.orderId}`);return;}
  const address=order.shippingAddress,status=esc(order.status);
  const guidance={Confirmed:'Your order has been confirmed and is being prepared.',Processing:'Your order is being prepared for dispatch.',Shipped:'Your order has been shipped and is on its way.',Delivered:'Your order has been marked as delivered. Thank you for shopping with us.',Cancelled:'Your order has been cancelled. Any reserved stock has been restored.'}[order.status]||`Your order status is now ${status}.`;
  const content=shell(`Order ${status}`,`<p>Hi ${esc(address.fullName)},</p><p>${guidance}</p><p><strong>Order ID:</strong> ${esc(order.orderId)}<br><strong>Current status:</strong> ${status}</p><p>You can view your order history after signing in to your account.</p>`);
  await mailer.sendMail({from:`"Parvati Enterprise" <${process.env.EMAIL_USER}>`,to:address.email,subject:`Order ${order.orderId}: ${String(order.status).replace(/[\r\n]/g,' ')}`,html:content,disableFileAccess:true,disableUrlAccess:true});
}

export async function sendContactEmail(message) {
  const mailer=transporter();
  if(!mailer){console.info(`Contact demo message from ${message.email}: ${message.subject}`);return;}
  const content=shell('New website enquiry',`<p><strong>From:</strong> ${esc(message.name)}<br><strong>Phone:</strong> ${esc(message.phone)}<br><strong>Email:</strong> ${esc(message.email)}<br><strong>Topic:</strong> ${esc(message.subject)}</p><p style="white-space:pre-wrap">${esc(message.message)}</p>`);
  const safeSubject=String(message.subject).replace(/[\r\n]/g,' ');
  await mailer.sendMail({from:`"Parvati Enterprise Website" <${process.env.EMAIL_USER}>`,replyTo:message.email,to:process.env.ADMIN_EMAIL||process.env.EMAIL_USER,subject:`Website enquiry: ${safeSubject}`,html:content,disableFileAccess:true,disableUrlAccess:true});
}
