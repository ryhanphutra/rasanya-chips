import React, { useState, useEffect, useCallback } from 'react';
import {
  Package,
  Plus,
  Pencil,
  Trash2,
  Upload,
  Image as ImageIcon,
} from 'lucide-react';
import { productRepository } from '../repositories/productRepository';
import { categoryRepository } from '../repositories/categoryRepository';
import { Button } from '../components/common/Button';
import { Input, Select } from '../components/common/Input';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { useToast } from '../context/ToastContext';

export const ProductsPage = ({ openCreateOnMount = false }) => {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    categoryId: '',
    price: '',
    stock: '0',
    minStock: '10',
    weightGram: '250',
    status: 'active',
    description: '',
    imageUrl: '',
  });
  const [errors, setErrors] = useState({});

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [prods, cats] = await Promise.all([
        productRepository.getAll({ includeInactive: true }),
        categoryRepository.getAll(),
      ]);
      setProducts(prods);
      setCategories(cats);
      return cats;
    } catch (err) {
      toast.error(err.message || 'Gagal memuat data produk.');
      return [];
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData().then((cats) => {
      if (openCreateOnMount) {
        setEditingProduct(null);
        setFormData({
          name: '',
          categoryId: cats.length > 0 ? String(cats[0].id) : '',
          price: '',
          stock: '0',
          minStock: '10',
          weightGram: '250',
          status: 'active',
          description: '',
          imageUrl: '',
        });
        setErrors({});
        setIsModalOpen(true);
      }
    });
  }, [loadData, openCreateOnMount]);

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      categoryId: categories.length > 0 ? String(categories[0].id) : '',
      price: '',
      stock: '0',
      minStock: '10',
      weightGram: '250',
      status: 'active',
      description: '',
      imageUrl: '',
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p) => {
    setEditingProduct(p);
    setFormData({
      name: p.name,
      categoryId: String(p.categoryId),
      price: String(p.price),
      stock: String(p.stock),
      minStock: String(p.minStock ?? 10),
      weightGram: String(p.weightGram ?? 250),
      status: p.status,
      description: p.description || '',
      imageUrl: p.imageUrl || '',
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const url = await productRepository.uploadImage(file);
      setFormData((prev) => ({ ...prev, imageUrl: url }));
      toast.success('Gambar produk berhasil diunggah.');
    } catch (err) {
      toast.error(err.message || 'Gagal mengunggah gambar.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Nama produk wajib diisi.';
    if (!formData.categoryId) newErrors.categoryId = 'Kategori produk harus dipilih.';
    const priceNum = Number(formData.price);
    if (Number.isNaN(priceNum) || priceNum < 0) newErrors.price = 'Harga tidak boleh negatif (BR-01).';
    if (!editingProduct) {
      const stockNum = Number(formData.stock);
      if (Number.isNaN(stockNum) || stockNum < 0) newErrors.stock = 'Stok awal tidak boleh negatif (BR-02).';
    }
    const minStockNum = Number(formData.minStock);
    if (Number.isNaN(minStockNum) || minStockNum < 0) newErrors.minStock = 'Ambang batas stok tidak boleh negatif.';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSaving(true);
    try {
      if (editingProduct) {
        await productRepository.update(editingProduct.id, {
          name: formData.name,
          categoryId: Number(formData.categoryId),
          price: priceNum,
          minStock: minStockNum,
          weightGram: Number(formData.weightGram) || 250,
          status: formData.status,
          description: formData.description,
          imageUrl: formData.imageUrl,
        });
        toast.success(`Produk "${formData.name}" berhasil diperbarui.`);
      } else {
        await productRepository.create({
          name: formData.name,
          categoryId: Number(formData.categoryId),
          price: priceNum,
          stock: Number(formData.stock) || 0,
          minStock: minStockNum,
          weightGram: Number(formData.weightGram) || 250,
          status: formData.status,
          description: formData.description,
          imageUrl: formData.imageUrl,
        });
        toast.success(`Produk "${formData.name}" berhasil ditambahkan.`);
      }
      setIsModalOpen(false);
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Gagal menyimpan produk.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    try {
      const result = await productRepository.delete(productToDelete.id);
      if (result.archived) {
        toast.warning(result.message);
      } else {
        toast.success(result.message);
      }
      setIsConfirmOpen(false);
      setProductToDelete(null);
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Gagal menghapus produk.');
    }
  };

  const getCategoryName = (catId, fallbackName) => {
    const cat = categories.find((c) => Number(c.id) === Number(catId));
    return cat ? cat.name : (fallbackName || '-');
  };

  const filteredProducts = products.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(search.toLowerCase()));
    const matchCategory = selectedCategory === 'all' || String(p.categoryId) === String(selectedCategory);
    const matchStatus = selectedStatus === 'all' || p.status === selectedStatus;
    return matchSearch && matchCategory && matchStatus;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          backgroundColor: 'var(--color-surface)',
          padding: '16px',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-subtle)',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px', flex: 1, minWidth: '260px' }}>
          <div style={{ minWidth: '200px', flex: 1 }}>
            <Input placeholder="Cari nama atau deskripsi produk..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div style={{ width: '180px' }}>
            <Select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
              <option value="all">Semua Kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={String(c.id)}>{c.name}</option>
              ))}
            </Select>
          </div>
          <div style={{ width: '150px' }}>
            <Select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)}>
              <option value="all">Semua Status</option>
              <option value="active">Aktif</option>
              <option value="inactive">Nonaktif</option>
            </Select>
          </div>
        </div>

        <Button variant="primary" icon={Plus} onClick={handleOpenCreate}>
          Tambah Produk
        </Button>
      </div>

      {loading ? (
        <div style={{ padding: '48px', textAlign: 'center', color: 'var(--color-muted)', backgroundColor: '#FFFFFF', borderRadius: '12px' }}>
          Memuat data produk...
        </div>
      ) : filteredProducts.length === 0 ? (
        <EmptyState
          icon={Package}
          title="Tidak ada produk keripik"
          description={search || selectedCategory !== 'all' ? 'Tidak ada produk yang cocok dengan filter aktif.' : 'Mulai tambahkan produk keripik pertama.'}
          actionLabel={search ? undefined : 'Tambah Produk'}
          onAction={handleOpenCreate}
        />
      ) : (
        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-subtle)',
            overflowX: 'auto',
          }}
        >
          <table style={{ textAlign: 'left', minWidth: '800px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)', backgroundColor: '#FAFAFA' }}>
                <th style={{ padding: '14px 18px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)', width: '60px' }}>Foto</th>
                <th style={{ padding: '14px 18px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)' }}>Nama Produk</th>
                <th style={{ padding: '14px 18px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)' }}>Kategori</th>
                <th style={{ padding: '14px 18px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)' }}>Harga Jual</th>
                <th style={{ padding: '14px 18px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)' }}>Stok</th>
                <th style={{ padding: '14px 18px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)' }}>Status</th>
                <th style={{ padding: '14px 18px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)', textAlign: 'right' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((p) => {
                const isLowStock = p.stock <= (p.minStock ?? 10) && p.stock > 0;
                const isOutOfStock = p.stock === 0;
                return (
                  <tr key={p.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '12px 18px' }}>
                      <div style={{ width: '44px', height: '44px', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--color-border)' }}>
                        {p.imageUrl ? (
                          <img src={p.imageUrl} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <ImageIcon size={20} color="var(--color-muted)" />
                        )}
                      </div>
                    </td>
                    <td style={{ padding: '12px 18px' }}>
                      <div style={{ fontWeight: 600, color: 'var(--color-text)' }}>{p.name}</div>
                      {p.description && (
                        <div style={{ fontSize: '12px', color: 'var(--color-muted)', maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {p.description}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '12px 18px', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                      {getCategoryName(p.categoryId, p.categoryName)}
                    </td>
                    <td style={{ padding: '12px 18px', fontWeight: 700 }}>
                      Rp {p.price.toLocaleString('id-ID')}
                    </td>
                    <td style={{ padding: '12px 18px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontWeight: 700 }}>{p.stock}</span>
                        {isOutOfStock ? <Badge status="out_of_stock" label="Habis" size="sm" /> : isLowStock ? <Badge status="low_stock" label="Menipis" size="sm" /> : null}
                      </div>
                    </td>
                    <td style={{ padding: '12px 18px' }}>
                      <Badge status={p.status === 'active' ? 'active' : 'inactive'} label={p.status === 'active' ? 'Aktif' : 'Nonaktif'} size="sm" />
                    </td>
                    <td style={{ padding: '12px 18px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                        <Button variant="secondary" size="sm" icon={Pencil} onClick={() => handleOpenEdit(p)}>Edit</Button>
                        <Button variant="danger" size="sm" icon={Trash2} onClick={() => { setProductToDelete(p); setIsConfirmOpen(true); }}>Hapus</Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Tambah / Edit Produk */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingProduct ? 'Edit Data Produk' : 'Tambah Produk Baru'} maxWidth="600px">
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <Input label="Nama Produk Keripik" required placeholder="Contoh: Keripik Pisang Cokelat Lumer" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} error={errors.name} />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Select label="Kategori Rasa" required value={formData.categoryId} onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })} error={errors.categoryId}>
              <option value="">Pilih Kategori...</option>
              {categories.map((c) => (
                <option key={c.id} value={String(c.id)}>{c.name}</option>
              ))}
            </Select>
            <Input label="Harga Jual (Rp)" type="number" min="0" required value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} error={errors.price} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            {!editingProduct ? (
              <Input label="Stok Awal" type="number" min="0" required value={formData.stock} onChange={(e) => setFormData({ ...formData, stock: e.target.value })} error={errors.stock} />
            ) : (
              <div>
                <div style={{ fontSize: '12px', color: 'var(--color-muted)' }}>Stok Saat Ini</div>
                <div style={{ fontWeight: 700, paddingTop: '8px' }}>{formData.stock} unit</div>
              </div>
            )}
            <Input label="Min. Stok" type="number" min="0" required value={formData.minStock} onChange={(e) => setFormData({ ...formData, minStock: e.target.value })} error={errors.minStock} />
            <Input label="Berat (gram)" type="number" min="1" value={formData.weightGram} onChange={(e) => setFormData({ ...formData, weightGram: e.target.value })} />
          </div>

          {/* Upload Gambar Produk */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '12px', borderRadius: '8px', backgroundColor: '#FAFAFA', border: '1px solid var(--color-border)' }}>
            <div style={{ fontSize: '13px', fontWeight: 700 }}>Foto Produk (Upload File JPG/PNG/WEBP max 2MB atau URL)</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              {formData.imageUrl && (
                <img src={formData.imageUrl} alt="Preview" style={{ width: '56px', height: '56px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--color-border)' }} />
              )}
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '8px', backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer', border: '1px solid #FECDBB' }}>
                <Upload size={15} />
                <span>{uploadingImage ? 'Mengunggah...' : 'Upload Gambar'}</span>
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageUpload} disabled={uploadingImage} style={{ display: 'none' }} />
              </label>
              <div style={{ flex: 1, minWidth: '180px' }}>
                <Input placeholder="Atau tempel URL gambar https://..." value={formData.imageUrl} onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })} />
              </div>
            </div>
          </div>

          <Select label="Status Ketersediaan" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
            <option value="active">Aktif (Tampil di Marketplace &amp; POS)</option>
            <option value="inactive">Nonaktif (Disembunyikan)</option>
          </Select>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '13px', fontWeight: 600 }}>Deskripsi Produk</label>
            <textarea rows={3} placeholder="Keterangan rasa, tekstur, kemasan..." value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--color-border)', outline: 'none' }} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>Batal</Button>
            <Button variant="primary" type="submit" isLoading={saving} disabled={uploadingImage}>
              {editingProduct ? 'Simpan Perubahan' : 'Tambah Produk'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Konfirmasi Hapus Produk"
        message={`Apakah Anda yakin ingin menghapus produk "${productToDelete?.name}"? Jika produk memiliki riwayat transaksi, produk akan diarsipkan untuk menjaga integritas laporan.`}
        confirmText="Hapus / Arsipkan"
      />
    </div>
  );
};
