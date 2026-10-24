import React, { useState, useEffect } from 'react';
import {
  Package,
  Plus,
  Pencil,
  Trash2,
  Search,
  Filter,
  CheckCircle2,
  Image as ImageIcon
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

export const ProductsPage = () => {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  // Modal Create/Edit State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    categoryId: '',
    price: '',
    stock: '',
    minStock: '10',
    status: 'active',
    description: '',
    imageUrl: ''
  });
  const [errors, setErrors] = useState({});

  // Confirm Delete Dialog
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setProducts(productRepository.getAll());
    setCategories(categoryRepository.getAll());
  };

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      categoryId: categories.length > 0 ? categories[0].id : '',
      price: '',
      stock: '0',
      minStock: '10',
      status: 'active',
      description: '',
      imageUrl: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=400&q=80'
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p) => {
    setEditingProduct(p);
    setFormData({
      name: p.name,
      categoryId: p.categoryId,
      price: String(p.price),
      stock: String(p.stock),
      minStock: String(p.minStock ?? 10),
      status: p.status,
      description: p.description || '',
      imageUrl: p.imageUrl || ''
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = 'Nama produk wajib diisi.';
    if (!formData.categoryId) newErrors.categoryId = 'Kategori produk harus dipilih.';

    const priceNum = Number(formData.price);
    if (isNaN(priceNum) || priceNum < 0) {
      newErrors.price = 'Harga tidak boleh negatif (BR-01).';
    }

    if (!editingProduct) {
      const stockNum = Number(formData.stock);
      if (isNaN(stockNum) || stockNum < 0) {
        newErrors.stock = 'Stok awal tidak boleh negatif (BR-02).';
      }
    }

    const minStockNum = Number(formData.minStock);
    if (isNaN(minStockNum) || minStockNum < 0) {
      newErrors.minStock = 'Ambang batas stok tidak boleh negatif.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      if (editingProduct) {
        productRepository.update(editingProduct.id, {
          name: formData.name,
          categoryId: formData.categoryId,
          price: priceNum,
          minStock: minStockNum,
          status: formData.status,
          description: formData.description,
          imageUrl: formData.imageUrl
        });
        toast.success(`Produk "${formData.name}" berhasil diperbarui.`);
      } else {
        productRepository.create({
          name: formData.name,
          categoryId: formData.categoryId,
          price: priceNum,
          stock: Number(formData.stock) || 0,
          minStock: minStockNum,
          status: formData.status,
          description: formData.description,
          imageUrl: formData.imageUrl
        });
        toast.success(`Produk "${formData.name}" berhasil ditambahkan.`);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.message || 'Gagal menyimpan produk.');
    }
  };

  const handleRequestDelete = (p) => {
    setProductToDelete(p);
    setIsConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!productToDelete) return;
    try {
      const result = productRepository.delete(productToDelete.id);
      if (result.archived) {
        toast.warning(result.message);
      } else {
        toast.success(result.message);
      }
      setIsConfirmOpen(false);
      setProductToDelete(null);
      loadData();
    } catch (err) {
      toast.error(err.message || 'Gagal menghapus produk.');
    }
  };

  const getCategoryName = (catId) => {
    const cat = categories.find((c) => c.id === catId);
    return cat ? cat.name : '-';
  };

  const filteredProducts = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(search.toLowerCase()));
    const matchCategory = selectedCategory === 'all' || p.categoryId === selectedCategory;
    const matchStatus = selectedStatus === 'all' || p.status === selectedStatus;
    return matchSearch && matchCategory && matchStatus;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Action Header & Filters */}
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
          boxShadow: 'var(--shadow-subtle)'
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px', flex: 1, minWidth: '280px' }}>
          <div style={{ minWidth: '200px', flex: 1 }}>
            <Input
              placeholder="Cari nama atau deskripsi produk..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ width: '180px' }}>
            <Select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="all">Semua Kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </div>

          <div style={{ width: '150px' }}>
            <Select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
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

      {/* Table Data Produk */}
      {filteredProducts.length === 0 ? (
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
            overflowX: 'auto'
          }}
        >
          <table style={{ textAlign: 'left', minWidth: '780px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)', backgroundColor: '#FAFAFA' }}>
                <th style={{ padding: '14px 18px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)', width: '60px' }}>Foto</th>
                <th style={{ padding: '14px 18px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)' }}>Nama Produk</th>
                <th style={{ padding: '14px 18px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)' }}>Kategori</th>
                <th style={{ padding: '14px 18px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)' }}>Harga Jual</th>
                <th style={{ padding: '14px 18px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)' }}>Stok Saat Ini</th>
                <th style={{ padding: '14px 18px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)' }}>Status</th>
                <th style={{ padding: '14px 18px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)', textAlign: 'right' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((p) => {
                const isLowStock = p.stock <= (p.minStock ?? 10) && p.stock > 0;
                const isOutOfStock = p.stock === 0;

                return (
                  <tr
                    key={p.id}
                    style={{
                      borderBottom: '1px solid var(--color-border)',
                      transition: 'background var(--transition-fast)'
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FFFBF7')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <td style={{ padding: '12px 18px' }}>
                      <div
                        style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: '8px',
                          overflow: 'hidden',
                          backgroundColor: '#F3F4F6',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: '1px solid var(--color-border)'
                        }}
                      >
                        {p.imageUrl ? (
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            onError={(e) => { e.target.style.display = 'none'; }}
                          />
                        ) : (
                          <ImageIcon size={20} color="var(--color-muted)" />
                        )}
                      </div>
                    </td>

                    <td style={{ padding: '12px 18px' }}>
                      <div style={{ fontWeight: 600, color: 'var(--color-text)', fontSize: '14px' }}>
                        {p.name}
                      </div>
                      {p.description && (
                        <div style={{ fontSize: '12px', color: 'var(--color-muted)', marginTop: '2px', maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {p.description}
                        </div>
                      )}
                    </td>

                    <td style={{ padding: '12px 18px', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                      {getCategoryName(p.categoryId)}
                    </td>

                    <td style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--color-text)', fontSize: '14px' }}>
                      Rp {p.price.toLocaleString('id-ID')}
                    </td>

                    <td style={{ padding: '12px 18px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontWeight: 700, fontSize: '14px' }}>{p.stock}</span>
                        <span style={{ fontSize: '11px', color: 'var(--color-muted)' }}>unit</span>
                        {isOutOfStock ? (
                          <Badge status="out_of_stock" label="Habis" size="sm" />
                        ) : isLowStock ? (
                          <Badge status="low_stock" label="Menipis" size="sm" />
                        ) : null}
                      </div>
                    </td>

                    <td style={{ padding: '12px 18px' }}>
                      <Badge
                        status={p.status === 'active' ? 'active' : 'inactive'}
                        label={p.status === 'active' ? 'Aktif' : 'Nonaktif'}
                        size="sm"
                      />
                    </td>

                    <td style={{ padding: '12px 18px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                        <Button
                          variant="secondary"
                          size="sm"
                          icon={Pencil}
                          onClick={() => handleOpenEdit(p)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          icon={Trash2}
                          onClick={() => handleRequestDelete(p)}
                          style={{ backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger)', border: '1px solid var(--color-danger-border)' }}
                        >
                          Hapus
                        </Button>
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
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? 'Edit Data Produk' : 'Tambah Produk Baru'}
        maxWidth="560px"
      >
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Input
            label="Nama Produk Keripik"
            required
            placeholder="Contoh: Keripik Pisang Cokelat Lumer"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            error={errors.name}
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <Select
              label="Kategori Rasa"
              required
              value={formData.categoryId}
              onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
              error={errors.categoryId}
            >
              <option value="">Pilih Kategori...</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>

            <Input
              label="Harga Jual (Rp)"
              type="number"
              min="0"
              required
              placeholder="Contoh: 18000"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              error={errors.price}
              helperText="Harga tidak boleh bernilai negatif (BR-01)"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            {!editingProduct ? (
              <Input
                label="Stok Awal"
                type="number"
                min="0"
                required
                placeholder="Contoh: 25"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                error={errors.stock}
                helperText="Stok tidak boleh bernilai negatif (BR-02)"
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-muted)' }}>Stok Saat Ini</span>
                <span style={{ fontSize: '15px', fontWeight: 700, color: 'var(--color-text)' }}>
                  {formData.stock} unit (Gunakan menu Manajemen Stok untuk penyesuaian)
                </span>
              </div>
            )}

            <Input
              label="Ambang Stok Menipis"
              type="number"
              min="1"
              required
              value={formData.minStock}
              onChange={(e) => setFormData({ ...formData, minStock: e.target.value })}
              error={errors.minStock}
              helperText="Batas notifikasi peringatan restock (Default 10)"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <Select
              label="Status Ketersediaan"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="active">Aktif (Dapat Dijual)</option>
              <option value="inactive">Nonaktif (Disembunyikan dari POS)</option>
            </Select>

            <Input
              label="URL Foto Produk"
              placeholder="https://..."
              value={formData.imageUrl}
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              helperText="Tautan gambar atau foto kemasan produk"
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: 'var(--font-size-base)', fontWeight: 500, color: 'var(--color-text)' }}>
              Deskripsi Produk
            </label>
            <textarea
              rows={2}
              placeholder="Keterangan bumbu, berat bersih, atau saran penyajian..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                outline: 'none',
                fontFamily: 'inherit',
                fontSize: 'var(--font-size-base)',
                resize: 'vertical'
              }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
            <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>
              Batal
            </Button>
            <Button variant="primary" type="submit">
              {editingProduct ? 'Simpan Perubahan' : 'Tambah Produk'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Konfirmasi Hapus Produk"
        message={`Apakah Anda yakin ingin menghapus produk "${productToDelete?.name}"? Jika produk memiliki riwayat transaksi, produk akan otomatis dinonaktifkan (diarsipkan) agar integritas laporan historis tetap terjaga.`}
        confirmText="Hapus / Nonaktifkan"
      />
    </div>
  );
};
