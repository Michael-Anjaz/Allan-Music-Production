import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const supabase = await createClient()
  const orderId = params.id

  console.log('=== DOWNLOAD API START ===')
  console.log('orderId:', orderId)

  try {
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

    // ... rest of the code

  } catch (error) {
    console.error('=== DOWNLOAD API ERROR ===', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}