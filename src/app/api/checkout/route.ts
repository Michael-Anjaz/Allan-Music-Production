import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { sendOrderNotificationToOwner } from '@/lib/email'

export async function POST(request: Request) {
  const supabase = await createClient()

  try {
    const body = await request.json()
    const { items, paymentMethod, proofUrl } = body

    // 1. Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // 2. Get user profile
    const { data: userData } = await supabase
      .from('user')
      .select('nama, email')
      .eq('id_user', user.id)
      .single()

    // 3. Calculate total & prepare order items
    let totalPrice = 0
    const orderItemsData = []

        for (const item of items) {
      const { data: productLicense } = await supabase
        .from('product_licenses')
        .select('price, products(name), licenses(name)')
        .eq('id', item.productLicenseId)
        .single()

      if (!productLicense) {
        return NextResponse.json(
          { error: `Product license not found: ${item.productLicenseId}` },
          { status: 400 }
        )
      }

      totalPrice += productLicense.price
      orderItemsData.push({
        product_id: item.productId,
        license_id: item.licenseId,
        product_name: productLicense.products?.[0]?.name || 'Unknown',
        license_name: productLicense.licenses?.[0]?.name || 'Unknown',
        price: productLicense.price,
      })
    }

    // 4. Create order
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        total_amount: totalPrice,  // ⬅️ sesuai schema kamu: total_amount
        status: 'pending',          // ⬅️ sesuai schema kamu: pending
        payment_method: paymentMethod,
        payment_proof_url: proofUrl, // ⬅️ sesuai schema kamu: payment_proof_url
      })
      .select()
      .single()

    if (orderError || !order) {
      throw new Error('Failed to create order: ' + orderError?.message)
    }

    // 5. Create order items
    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(
        orderItemsData.map(item => ({
          ...item,
          order_id: order.id,
        }))
      )

    if (itemsError) {
      throw new Error('Failed to create order items: ' + itemsError.message)
    }

    // 6. SEND EMAIL NOTIFICATION TO OWNER 🔔
    const emailResult = await sendOrderNotificationToOwner({
      orderId: order.id,
      customerEmail: userData?.email || user.email || 'unknown@email.com',
      customerName: userData?.nama || 'Customer',
      totalPrice,
      paymentMethod,
      proofUrl,
      items: orderItemsData.map(item => ({
        productName: item.product_name,
        licenseName: item.license_name,
        price: item.price,
      })),
    })

    if (!emailResult.success) {
      console.error('Failed to send owner notification:', emailResult.error)
    }

    return NextResponse.json({
      success: true,
      orderId: order.id,
      message: 'Order created successfully',
      emailSent: emailResult.success,
    })

  } catch (error) {
    console.error('Checkout error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Checkout failed' },
      { status: 500 }
    )
  }
}