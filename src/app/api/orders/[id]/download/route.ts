// import { createClient } from '@/lib/supabase/server'
// import { NextResponse } from 'next/server'

// export async function GET(
//   request: Request,
//   { params }: { params: { id: string } }
// ) {
//   const supabase = await createClient()
//   const orderId = params.id

//   try {
//     // 1. Cek user yang login
//     const { data: { user }, error: authError } = await supabase.auth.getUser()
//     if (authError || !user) {
//       return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
//     }

//     // 2. Cek apakah user adalah admin
//     const { data: userData } = await supabase
//       .from('user')
//       .select('peran')
//       .eq('id_user', user.id)
//       .single()

//     const isAdmin = userData?.peran === 'admin'

//     // 3. Ambil data order + cek ownership
//     const { data: order, error: orderError } = await supabase
//       .from('orders')
//       .select(`
//         id,
//         status,
//         user_id,
//         order_items (
//           product_id,
//           products:product_id (
//             master_url
//           )
//         )
//       `)
//       .eq('id', orderId)
//       .single()

//     if (orderError || !order) {
//       return NextResponse.json({ error: 'Order not found' }, { status: 404 })
//     }

//     // 4. Validasi: hanya owner atau admin
//     if (order.user_id !== user.id && !isAdmin) {
//       return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
//     }

//     // 5. Validasi: status harus "completed"
//     if (order.status !== 'completed') {
//       return NextResponse.json(
//         { error: 'Order not completed yet' },
//         { status: 400 }
//       )
//     }

//     // 6. Ambil master_url dari produk
//     const masterUrl = order.order_items?.[0]?.products?.master_url
//     if (!masterUrl) {
//       return NextResponse.json(
//         { error: 'Master file not available' },
//         { status: 404 }
//       )
//     }

//     // 7. Generate signed URL (expires in 5 minutes = 300 detik)
//     const { data: signedUrl, error: signedError } = await supabase
//       .storage
//       .from('master-files')
//       .createSignedUrl(masterUrl, 300)

//     if (signedError || !signedUrl) {
//       return NextResponse.json(
//         { error: 'Failed to generate download link' },
//         { status: 500 }
//       )
//     }

//     return NextResponse.json({ 
//       downloadUrl: signedUrl.signedUrl,
//       expiresIn: 300 
//     })

//   } catch (error) {
//     console.error('Download error:', error)
//     return NextResponse.json(
//       { error: 'Internal server error' },
//       { status: 500 }
//     )
//   }
// }