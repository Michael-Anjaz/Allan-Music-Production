import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
})

export interface OrderEmailData {
  orderId: string
  customerEmail: string
  customerName: string
  totalPrice: number
  paymentMethod: string
  proofUrl: string
  items: {
    productName: string
    licenseName: string
    price: number
  }[]
}

export async function sendOrderNotificationToOwner(data: OrderEmailData) {
  const itemsList = data.items
    .map(
      (item) => `
      <tr>
        <td style="padding: 8px; border: 1px solid #ddd;">${item.productName}</td>
        <td style="padding: 8px; border: 1px solid #ddd;">${item.licenseName}</td>
        <td style="padding: 8px; border: 1px solid #ddd;">Rp ${item.price.toLocaleString('id-ID')}</td>
      </tr>
    `
    )
    .join('')

  const mailOptions = {
    from: `"Allan Music Production" <${process.env.GMAIL_USER}>`,
    to: process.env.OWNER_EMAIL,
    subject: `🔔 Pesanan Baru - #${data.orderId.slice(0, 8)}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Pesanan Baru Masuk! 🎵</h2>
        <div style="background: #f5f5f5; padding: 16px; border-radius: 8px; margin: 16px 0;">
          <p><strong>Order ID:</strong> ${data.orderId}</p>
          <p><strong>Customer:</strong> ${data.customerName}</p>
          <p><strong>Email Customer:</strong> ${data.customerEmail}</p>
          <p><strong>Metode Pembayaran:</strong> ${data.paymentMethod}</p>
          <p><strong>Total:</strong> <span style="color: #22c55e; font-size: 18px;">Rp ${data.totalPrice.toLocaleString('id-ID')}</span></p>
        </div>
        <h3>Detail Produk:</h3>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
          <thead>
            <tr style="background: #333; color: white;">
              <th style="padding: 8px; border: 1px solid #ddd;">Produk</th>
              <th style="padding: 8px; border: 1px solid #ddd;">Lisensi</th>
              <th style="padding: 8px; border: 1px solid #ddd;">Harga</th>
            </tr>
          </thead>
          <tbody>${itemsList}</tbody>
        </table>
        <div style="margin: 24px 0;">
          <p><strong>Bukti Pembayaran:</strong></p>
          <a href="${data.proofUrl}" style="display: inline-block; padding: 12px 24px; background: #3b82f6; color: white; text-decoration: none; border-radius: 6px; margin-top: 8px;">📎 Lihat Bukti Pembayaran</a>
        </div>
        <hr style="border: none; border-top: 1px solid #ddd; margin: 24px 0;">
        <p style="color: #666; font-size: 12px;">Pesan ini dikirim otomatis dari sistem Allan Music Production.<br>Silakan login ke admin panel untuk mengkonfirmasi pesanan.</p>
      </div>
    `,
  }

  try {
    const info = await transporter.sendMail(mailOptions)
    console.log('Email sent:', info.messageId)
    return { success: true, messageId: info.messageId }
  } catch (error) {
    console.error('Failed to send email:', error)
    return { success: false, error }
  }
}