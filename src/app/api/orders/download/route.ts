import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const supabase = await createClient()

  try {
    const body = await request.json()
    const { orderId } = body

    if (!orderId) {
      return NextResponse.json({ error: 'Order ID required' }, { status: 400 })
    }

    // 1. Cek user yang login
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized', detail: authError?.message }, { status: 401 })
    }

    // 2. Cek apakah user adalah admin
    const { data: userData } = await supabase
      .from('user')
      .select('peran')
      .eq('id_user', user.id)
      .single()

    const isAdmin = userData?.peran === 'admin'

    // 3. Ambil data order - TANPA JOIN dulu buat test
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('id, status, user_id')
      .eq('id', orderId)
      .single()

    if (orderError || !order) {
      return NextResponse.json({ 
        error: 'Order not found', 
        detail: orderError?.message,
        code: orderError?.code,
        hint: orderError?.hint,
        orderId: orderId
      }, { status: 404 })
    }

    // 4. Validasi: hanya owner atau admin
    if (order.user_id !== user.id && !isAdmin) {
      return NextResponse.json({ 
        error: 'Forbidden',
        yourUserId: user.id,
        orderUserId: order.user_id,
        isAdmin
      }, { status: 403 })
    }

    // 5. Validasi: status harus "completed"
    if (order.status !== 'completed') {
      return NextResponse.json(
        { error: 'Order not completed yet', status: order.status },
        { status: 400 }
      )
    }

    // 6. Ambil order_items + products
    const { data: orderItems, error: itemsError } = await supabase
      .from('order_items')
      .select('product_id')
      .eq('order_id', orderId)

    if (itemsError || !orderItems || orderItems.length === 0) {
      return NextResponse.json(
        { error: 'No order items found', detail: itemsError?.message },
        { status: 404 }
      )
    }

    const productId = orderItems[0].product_id

    const { data: product, error: productError } = await supabase
      .from('products')
      .select('master_url')
      .eq('id', productId)
      .single()

    if (productError || !product || !product.master_url) {
      return NextResponse.json(
        { error: 'Master file not available', detail: productError?.message },
        { status: 404 }
      )
    }

    // 7. Generate signed URL
    const { data: signedUrl, error: signedError } = await supabase
      .storage
      .from('master-files')
      .createSignedUrl(product.master_url, 300)

    if (signedError || !signedUrl) {
      return NextResponse.json(
        { error: 'Failed to generate download link', detail: signedError?.message },
        { status: 500 }
      )
    }

    // ⬇️ TAMBAH INI: tambah parameter download ke URL
    const downloadUrl = new URL(signedUrl.signedUrl)
    downloadUrl.searchParams.set('download', 'true')

    return NextResponse.json({ 
      downloadUrl: downloadUrl.toString(),
      expiresIn: 300 
    })

  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error', detail: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}