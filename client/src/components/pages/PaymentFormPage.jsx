import PageHeader from "../PageHeader";
import PaymentForm from "../PaymentForm";

export default function PaymentFormPage({ onCreatePayment, showToast }) {
  return (
    <section className="space-y-6">
      <PageHeader
        title="Input Pembayaran Baru"
        subtitle="Pilih unit sekolah (MI atau TK) untuk menyesuaikan kategori tagihan secara otomatis."
      />
      <PaymentForm onSubmitPayment={onCreatePayment} showToast={showToast} />
    </section>
  );
}
