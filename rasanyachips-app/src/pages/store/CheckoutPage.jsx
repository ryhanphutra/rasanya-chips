import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { MapPin, CreditCard, ShieldCheck, CheckCircle2, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { authRepository } from '../../repositories/authRepository';
import { orderRepository } from '../../repositories/orderRepository';
import { formatRupiah } from '../../utils/format';
import { Input, Textarea } from '../../components/common/Input';
import { Button } from '../../components/common/Button';

export const CheckoutPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { cart, refreshCart } = useCart();
  const toast = useToast();

  const directItemsState = location.state?.directItems || null;
  const selectedProductIds = location.state?.selectedProductIds || null;

  const [addresses, setAddresses] = useState([]);
  const [recipientName, setRecipientName] = useState(currentUser?.name || '');
  const [recipientPhone, setRecipientPhone] = useState(currentUser?.phone || '');
  const [shippingAddress, setShippingAddress] = useState('');
  const [shippingNote, setShippingNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Transfer Bank');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;
    authRepository
      .getAddresses()
      .then((list) => {
        if (!mounted) return;
        setAddresses(list);
        const def = list.find((a) => a.isDefault) || list[0];
        if (def) {
          setRecipientName(def.recipientName);
          setRecipientPhone(def.recipientPhone);
          const formatted = [def.fullAddress, def.city, def.postalCode].filter(Boolean).join(', ');
          setShippingAddress(formatted);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const checkoutItems = directItemsState
    ? directItemsState.map((d) => ({
        productId: d.product.id,
        name: d.product.name,
        imageUrl: d.product.imageUrl,
        price: d.product.price,
        quantity: d.quantity,
      }))
    : (cart.items || []).filter((item) => {
        if (!item.isAvailable) return false;
        if (Array.isArray(selectedProductIds) && selectedProductIds.length > 0) {
          return selectedProductIds.includes(item.productId);
        }
        return true;
      });

  const subtotalAmount = checkoutItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shippingCost = subtotalAmount >= 100000 ? 0 : 12000;
  const totalAmount = subtotalAmount + shippingCost;

  const handleSelectAddress = (addr) => {
    setRecipientName(addr.recipientName);
    setRecipientPhone(addr.recipientPhone);
    setShippingAddress([addr.fullAddress, addr.city, addr.postalCode].filter(Boolean).join(', '));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (checkoutItems.length === 0) {
      toast.error('Tidak ada produk yang dipilih untuk checkout.');
      return;
    }
    if (!recipientName.trim() || !recipientPhone.trim() || !shippingAddress.trim()) {
      toast.error('Nama penerima, nomor HP, dan alamat pengiriman wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        recipientName: recipientName.trim(),
        recipientPhone: recipientPhone.trim(),
        shippingAddress: shippingAddress.trim(),
        shippingNote: shippingNote.trim(),
        paymentMethod,
      };

      if (directItemsState) {
        payload.directItems = checkoutItems.map((i) => ({ productId: i.productId, quantity: i.quantity }));
      } else {
        payload.selectedProductIds = checkoutItems.map((i) => i.productId);
      }

      const order = await orderRepository.checkout(payload);
      await refreshCart();
      toast.success(`Pesanan ${order.orderNumber} berhasil dibuat!`);
      navigate('/orders', { state: { highlightOrderId: order.id } });
    } catch (err) {
      toast.error(err.message || 'Gagal memproses checkout.');
    } finally {
      setSubmitting(false);
    }
  };

  if (checkoutItems.length === 0) {
    return (
      <div className="rc-container" style={{ paddingTop: '32px' }}>
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', padding: '56px 24px', textAlign: 'center', border: '1px solid var(--color-border)' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px' }}>Belum ada produk untuk di-checkout</h2>
          <p style={{ fontSize: '13px', color: 'var(--color-muted)', marginBottom: '16px' }}>
            Tambahkan keripik ke keranjang terlebih dahulu sebelum melakukan checkout.
          </p>
          <Link to="/products" style={{ color: 'var(--color-primary)', fontWeight: 700 }}>
            Jelajahi Produk
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rc-container" style={{ paddingTop: '20px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button type="button" onClick={() => navigate(-1)} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '13px', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
          <ArrowLeft size={16} /> Kembali
        </button>
        <h1 style={{ fontSize: '20px', fontWeight: 800 }}>Checkout Pesanan</h1>
      </div>

      <form onSubmit={handlePlaceOrder} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.65fr) minmax(300px, 1fr)', gap: '18px', alignItems: 'start' }} className="rc-checkout-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Alamat Pengiriman */}
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid var(--color-border)', padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-primary)' }}>
                <MapPin size={18} /> Alamat Pengiriman
              </h2>
              <Link to="/profile" style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-primary)' }}>
                Kelola Alamat Tersimpan
              </Link>
            </div>

            {addresses.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {addresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => handleSelectAddress(addr)}
                    style={{
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid var(--color-border)',
                      backgroundColor: '#FFFBF9',
                      fontSize: '12px',
                      textAlign: 'left',
                    }}
                  >
                    <strong>{addr.label}</strong> — {addr.recipientName}
                  </button>
                ))}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }} className="rc-two-col">
              <Input
                label="Nama Penerima"
                required
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Nama lengkap penerima"
              />
              <Input
                label="Nomor HP Penerima"
                required
                value={recipientPhone}
                onChange={(e) => setRecipientPhone(e.target.value)}
                placeholder="0812xxxxxxxx"
              />
            </div>

            <Textarea
              label="Alamat Lengkap Pengiriman"
              required
              rows={3}
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              placeholder="Nama jalan, nomor rumah, RT/RW, kecamatan, kota, kode pos"
            />

            <Input
              label="Catatan untuk Penjual (Opsional)"
              value={shippingNote}
              onChange={(e) => setShippingNote(e.target.value)}
              placeholder="Contoh: Packing bubble wrap ekstra"
            />
          </div>

          {/* Daftar Produk */}
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid var(--color-border)', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 700 }}>Produk Dipesan ({checkoutItems.length})</h2>
            {checkoutItems.map((item) => (
              <div key={item.productId} style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingBottom: '10px', borderBottom: '1px solid var(--color-border)' }}>
                <img src={item.imageUrl} alt={item.name} style={{ width: '56px', height: '56px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--color-border)' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '13.5px' }}>{item.name}</div>
                  <div style={{ fontSize: '12px', color: 'var(--color-muted)' }}>
                    {item.quantity} x {formatRupiah(item.price)}
                  </div>
                </div>
                <div style={{ fontWeight: 800, color: 'var(--color-text)' }}>
                  {formatRupiah(item.price * item.quantity)}
                </div>
              </div>
            ))}
          </div>

          {/* Metode Pembayaran */}
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid var(--color-border)', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CreditCard size={18} color="#EE4D2D" /> Metode Pembayaran
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px' }}>
              {[
                { value: 'Transfer Bank', desc: 'Verifikasi cepat BCA / BRI / Mandiri' },
                { value: 'QRIS', desc: 'Scan QR instan semua e-wallet' },
                { value: 'COD', desc: 'Bayar langsung saat kurir tiba' },
              ].map((m) => {
                const active = paymentMethod === m.value;
                return (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => setPaymentMethod(m.value)}
                    style={{
                      padding: '12px',
                      borderRadius: '8px',
                      border: active ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                      backgroundColor: active ? 'var(--color-primary-light)' : '#FFFFFF',
                      textAlign: 'left',
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: '13.5px', color: active ? 'var(--color-primary)' : 'var(--color-text)' }}>{m.value}</div>
                    <div style={{ fontSize: '11.5px', color: 'var(--color-muted)', marginTop: '3px' }}>{m.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Ringkasan Pembayaran */}
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid var(--color-border)', padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px', position: 'sticky', top: '130px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 800 }}>Rincian Pembayaran</h2>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px', color: 'var(--color-text-secondary)' }}>
            <span>Subtotal Produk</span>
            <span>{formatRupiah(subtotalAmount)}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px', color: 'var(--color-text-secondary)' }}>
            <span>Ongkos Kirim</span>
            <span style={{ color: shippingCost === 0 ? 'var(--color-success)' : undefined, fontWeight: shippingCost === 0 ? 700 : 500 }}>
              {shippingCost === 0 ? 'Gratis' : formatRupiah(shippingCost)}
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--color-border)', paddingTop: '12px' }}>
            <span style={{ fontWeight: 700, fontSize: '15px' }}>Total Pembayaran</span>
            <span style={{ fontWeight: 800, fontSize: '20px', color: 'var(--color-primary)' }}>{formatRupiah(totalAmount)}</span>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            icon={CheckCircle2}
            isLoading={submitting}
            style={{ width: '100%' }}
          >
            Buat Pesanan
          </Button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', color: 'var(--color-muted)' }}>
            <ShieldCheck size={15} color="#16A34A" style={{ flexShrink: 0 }} />
            <span>Total dan stok divalidasi langsung dari database server dengan transaksi atomik.</span>
          </div>
        </div>
      </form>

      <style>{`
        @media (max-width: 860px) {
          .rc-checkout-grid, .rc-two-col {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
