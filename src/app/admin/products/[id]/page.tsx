import ProductMasterUpload from '@/components/admin/ProductMasterUpload'


<ProductMasterUpload 
  productId={product.id}
  currentMasterUrl={product.master_url}
  onUploadSuccess={(url) => {
    setProduct(prev => ({ ...prev, master_url: url }))
  }}
/>