import React, { useState, useEffect } from 'react';
import {
  Layers,
  Plus,
  Pencil,
  Trash2,
  Package,
  Search,
  AlertCircle
} from 'lucide-react';
import { categoryRepository } from '../repositories/categoryRepository';
import { productRepository } from '../repositories/productRepository';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Modal } from '../components/common/Modal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { useToast } from '../context/ToastContext';

export const CategoriesPage = () => {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [errors, setErrors] = useState({});

  // Confirm Delete Dialog
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [cats, prods] = await Promise.all([
        categoryRepository.getAll(),
        productRepository.getAll({ includeInactive: true }),
      ]);
      setCategories(cats);
      setProducts(prods);
    } catch (err) {
      toast.error(err.message || 'Gagal memuat data kategori.');
    }
  };

  const getProductCountByCategory = (catId) => {
    return products.filter((p) => Number(p.categoryId) === Number(catId)).length;
  };

  const handleOpenCreate = () => {
    setEditingCategory(null);
    setFormData({ name: '', description: '' });
    setErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEdit = (cat) => {
    setEditingCategory(cat);
    setFormData({ name: cat.name, description: cat.description || '' });
    setErrors({});
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!formData.name || !formData.name.trim()) {
      newErrors.name = 'Nama kategori wajib diisi.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      if (editingCategory) {
        await categoryRepository.update(editingCategory.id, formData);
        toast.success(`Kategori "${formData.name}" berhasil diperbarui.`);
      } else {
        await categoryRepository.create(formData);
        toast.success(`Kategori "${formData.name}" berhasil ditambahkan.`);
      }
      setIsModalOpen(false);
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Terjadi kesalahan saat menyimpan kategori.');
    }
  };

  const handleRequestDelete = (cat) => {
    const linkedCount = getProductCountByCategory(cat.id);
    if (linkedCount > 0) {
      toast.warning(`Kategori "${cat.name}" masih digunakan oleh ${linkedCount} produk. Pindahkan atau hapus produk terlebih dahulu.`);
      return;
    }
    setCategoryToDelete(cat);
    setIsConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!categoryToDelete) return;
    try {
      await categoryRepository.delete(categoryToDelete.id);
      toast.success(`Kategori "${categoryToDelete.name}" berhasil dihapus.`);
      setIsConfirmOpen(false);
      setCategoryToDelete(null);
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Gagal menghapus kategori.');
    }
  };

  const filteredCategories = categories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.description && c.description.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Top Header Actions */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px'
        }}
      >
        <div style={{ width: '100%', maxWidth: '320px' }}>
          <Input
            placeholder="Cari kategori rasa..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <Button variant="primary" icon={Plus} onClick={handleOpenCreate}>
          Tambah Kategori
        </Button>
      </div>

      {/* Categories Cards / Table */}
      {filteredCategories.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="Tidak ada kategori"
          description={search ? 'Tidak ada kategori yang cocok dengan pencarian Anda.' : 'Mulai tambahkan kategori rasa untuk produk keripik.'}
          actionLabel={search ? undefined : 'Tambah Kategori Pertama'}
          onAction={handleOpenCreate}
        />
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '16px'
          }}
        >
          {filteredCategories.map((cat) => {
            const productCount = getProductCountByCategory(cat.id);
            return (
              <div
                key={cat.id}
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--color-border)',
                  boxShadow: 'var(--shadow-subtle)',
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '16px'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div
                        style={{
                          width: '38px',
                          height: '38px',
                          borderRadius: '10px',
                          backgroundColor: 'var(--color-primary-light)',
                          color: 'var(--color-primary)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}
                      >
                        <Layers size={20} />
                      </div>
                      <div>
                        <h4 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--color-text)' }}>
                          {cat.name}
                        </h4>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: 'var(--color-muted)' }}>
                          <Package size={13} />
                          <span>{productCount} Produk terhubung</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '12px', lineHeight: 1.5 }}>
                    {cat.description || <span style={{ color: 'var(--color-muted)', fontStyle: 'italic' }}>Tanpa deskripsi tambahan</span>}
                  </p>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    gap: '8px',
                    borderTop: '1px solid var(--color-border)',
                    paddingTop: '12px'
                  }}
                >
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={Pencil}
                    onClick={() => handleOpenEdit(cat)}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    icon={Trash2}
                    onClick={() => handleRequestDelete(cat)}
                    style={{ backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger)', border: '1px solid var(--color-danger-border)' }}
                  >
                    Hapus
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Tambah / Edit Kategori */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCategory ? 'Edit Kategori Produk' : 'Tambah Kategori Produk'}
      >
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Input
            label="Nama Kategori"
            required
            placeholder="Contoh: Keripik Singkong"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            error={errors.name}
          />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: 'var(--font-size-base)', fontWeight: 500, color: 'var(--color-text)' }}>
              Deskripsi Kategori (Opsional)
            </label>
            <textarea
              rows={3}
              placeholder="Deskripsi singkat variasi rasa atau karakteristik olahan..."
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
              {editingCategory ? 'Simpan Perubahan' : 'Tambah Kategori'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Hapus Kategori Rasa"
        message={`Apakah Anda yakin ingin menghapus kategori "${categoryToDelete?.name}"? Tindakan ini tidak dapat dibatalkan.`}
        confirmText="Hapus Kategori"
      />
    </div>
  );
};
