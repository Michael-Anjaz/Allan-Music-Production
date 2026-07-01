'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

interface ProductMasterUploadProps {
  productId: string
  currentMasterUrl?: string | null
  onUploadSuccess?: (url: string) => void
}

export default function ProductMasterUpload({ 
  productId, 
  currentMasterUrl,
  onUploadSuccess 
}: ProductMasterUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const supabase = createClient()

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validasi ukuran file (max 100MB)
    const maxSize = 100 * 1024 * 1024 // 100MB
    if (file.size > maxSize) {
      setError('File terlalu besar. Maksimal 100MB.')
      return
    }

    setUploading(true)
    setMessage('')
    setError('')

    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${productId}/master-${Date.now()}.${fileExt}`

      // Upload ke bucket master-files (private)
      const { error: uploadError } = await supabase
        .storage
        .from('master-files')
        .upload(fileName, file, { 
          cacheControl: '3600', 
          upsert: true 
        })

      if (uploadError) throw uploadError

      // Update kolom master_url di tabel products
      const { error: updateError } = await supabase
        .from('products')
        .update({ master_url: fileName })
        .eq('id', productId)

      if (updateError) throw updateError

      setMessage('✅ Master file berhasil diupload!')
      onUploadSuccess?.(fileName)
      
      // Reset input
      e.target.value = ''

    } catch (err: any) {
      console.error('Upload error:', err)
      setError(`❌ Gagal upload: ${err.message || 'Unknown error'}`)
    } finally {
      setUploading(false)
      setTimeout(() => {
        setMessage('')
        setError('')
      }, 5000)
    }
  }

  const handleDelete = async () => {
    if (!currentMasterUrl) return
    if (!confirm('Yakin mau hapus master file ini?')) return

    setUploading(true)
    setMessage('')
    setError('')

    try {
      // Hapus file dari storage
      const { error: deleteError } = await supabase
        .storage
        .from('master-files')
        .remove([currentMasterUrl])

      if (deleteError) throw deleteError

      // Update product: hapus master_url
      const { error: updateError } = await supabase
        .from('products')
        .update({ master_url: null })
        .eq('id', productId)

      if (updateError) throw updateError

      setMessage('✅ Master file berhasil dihapus!')
      onUploadSuccess?.('')

    } catch (err: any) {
      setError(`❌ Gagal hapus: ${err.message || 'Unknown error'}`)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div style={{
      border: '1px solid #e5e7eb',
      borderRadius: 8,
      padding: 20,
      background: '#f9fafb',
      marginTop: 16
    }}>
      <h3 style={{ 
        fontWeight: 600, 
        marginBottom: 4,
        fontSize: 16,
        color: '#111827'
      }}>
        🎵 Master File
      </h3>
      <p style={{ 
        fontSize: 13, 
        color: '#6b7280', 
        marginBottom: 16 
      }}>
        File high quality yang akan tersedia untuk customer setelah pesanan selesai. 
        Format: ZIP, WAV, MP3, FLAC, AIFF. Max 100MB.
      </p>

      {/* Status file */}
      {currentMasterUrl ? (
        <div style={{
          background: '#e8f5e9',
          border: '1px solid #a5d6a7',
          borderRadius: 6,
          padding: '10px 14px',
          marginBottom: 16,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12
        }}>
          <div>
            <span style={{ color: '#2e7d32', fontSize: 13, fontWeight: 500 }}>
              ✅ File tersedia
            </span>
            <p style={{ 
              fontSize: 11, 
              color: '#6b7280', 
              marginTop: 2,
              fontFamily: 'monospace'
            }}>
              {currentMasterUrl}
            </p>
          </div>
          <button
            onClick={handleDelete}
            disabled={uploading}
            style={{
              padding: '6px 12px',
              background: '#ef4444',
              color: '#fff',
              border: 'none',
              borderRadius: 4,
              fontSize: 12,
              cursor: uploading ? 'not-allowed' : 'pointer',
              opacity: uploading ? 0.6 : 1
            }}
          >
            Hapus
          </button>
        </div>
      ) : (
        <div style={{
          background: '#fff3e0',
          border: '1px solid #ffcc80',
          borderRadius: 6,
          padding: '10px 14px',
          marginBottom: 16,
          color: '#e65100',
          fontSize: 13
        }}>
          ⚠️ Belum ada master file. Customer tidak akan bisa download setelah pesanan selesai.
        </div>
      )}

      {/* Upload button */}
      <label style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        padding: '10px 20px',
        background: uploading ? '#9ca3af' : '#2563eb',
        color: '#fff',
        borderRadius: 6,
        fontSize: 13,
        fontWeight: 500,
        cursor: uploading ? 'not-allowed' : 'pointer',
        transition: 'background 0.2s'
      }}>
        {uploading ? (
          <>
            <span style={{
              display: 'inline-block',
              width: 14,
              height: 14,
              border: '2px solid #fff',
              borderTopColor: 'transparent',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite'
            }} />
            Mengupload...
          </>
        ) : (
          <>
            ⬆️ {currentMasterUrl ? 'Ganti File' : 'Upload Master File'}
          </>
        )}
        <input
          type="file"
          style={{ display: 'none' }}
          onChange={handleUpload}
          disabled={uploading}
          accept=".zip,.wav,.mp3,.flac,.aiff,.rar"
        />
      </label>

      {/* Messages */}
      {message && (
        <p style={{ 
          marginTop: 12, 
          fontSize: 13, 
          color: '#2e7d32',
          fontWeight: 500
        }}>
          {message}
        </p>
      )}
      {error && (
        <p style={{ 
          marginTop: 12, 
          fontSize: 13, 
          color: '#c62828',
          fontWeight: 500
        }}>
          {error}
        </p>
      )}
    </div>
  )
}