import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const supabase = await createClient()

  try {
    const body = await request.json()
    const { orderId } = body

    console.log('=== DOWNLOAD API START ===')
    console.log('orderId:', orderId)

    if (!orderId) {
      return NextResponse.json({ error: 'Order ID required' }, { status: 400 })
    }

    // 1. Cek user yang login
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    console.log('Auth result:', { userId: user?.id, authError: authError?.message })

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // 2. Cek apakah user adalah admin
    const { data: userData } = await supabase
      .from('user')
      .select('peran')
      .eq('id_user', user.id)
      .single()

    const isAdmin = userData?.peran === 'admin'
    console.log('User check:', { userId: user.id, isAdmin, peran: userData?.peran })

    // 3. Ambil data order
    console.log('Querying order with ID:', orderId)
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select(`
        id,
        status,
        user_id,
        order_items (
          product_id,
          products:product_id (
            master_url
          )
        )
      `)
      .eq('id', orderId)
      .single()

    console.log('Order query result:', { 
      orderFound: !!order, 
      orderError: orderError?.message,
      orderErrorCode: orderError?.code,
      orderData: order 
    })

    if (orderError || !order) {
      console.error('Order not found. Error:', orderError)
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    // 4. Validasi: hanya owner atau admin
    if (order.user_id !== user.id && !isAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // 5. Validasi: status harus "completed"
    if (order.status !== 'completed') {
      return NextResponse.json(
        { error: 'Order not completed yet' },
        { status: 400 }
      )
    }

    // 6. Ambil master_url dari produk
    const masterUrl = order.order_items?.[0]?.products?.[0]?.master_url
    if (!masterUrl) {
      return NextResponse.json(
        { error: 'Master file not available' },
        { status: 404 }
      )
    }

    // 7. Generate signed URL (expires in 5 minutes = 300 detik)
    const { data: signedUrl, error: signedError } = await supabase
      .storage
      .from('master-files')
      .createSignedUrl(masterUrl, 300)

    if (signedError || !signedUrl) {
      return NextResponse.json(
        { error: 'Failed to generate download link' },
        { status: 500 }
      )
    }

    return NextResponse.json({ 
      downloadUrl: signedUrl.signedUrl,
      expiresIn: 300 
    })

  } catch (error) {
    console.error('=== DOWNLOAD API ERROR ===', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}