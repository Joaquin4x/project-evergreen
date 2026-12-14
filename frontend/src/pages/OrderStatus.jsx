import { Link } from "react-router-dom";
import { CheckCircle } from "lucide-react";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";

function OrderStatus() {
  return (
    <main className="min-h-screen bg-[#101511] pt-28 pb-20 text-[#F3EFE6]">
      <Container>
        <div className="mx-auto max-w-2xl rounded-3xl border border-[#C7A15A]/10 bg-[#182018] p-10 text-center">
          <CheckCircle className="mx-auto text-[#C7A15A]" size={56} />

          <span className="mt-6 block text-xs uppercase tracking-[0.35em] text-[#C7A15A]">
            Pedido recibido
          </span>

          <h1 className="mt-4 text-4xl font-bold">
            Tu pedido está en proceso
          </h1>

          <p className="mt-5 text-[#B8B3A7] leading-relaxed">
            Recibimos tu pedido correctamente. Si elegiste transferencia bancaria,
            recordá enviar el comprobante por WhatsApp para coordinar la entrega.
          </p>

          <div className="mt-8 rounded-2xl bg-[#101511] p-5 text-left text-[#B8B3A7]">
            <p>
              <strong className="text-[#F3EFE6]">Estado:</strong> Pendiente de confirmación
            </p>
            <p className="mt-2">
              <strong className="text-[#F3EFE6]">Próximo paso:</strong> Confirmaremos el pago y la entrega por WhatsApp.
            </p>
          </div>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center">
            <Button href="/catalogo">
              Seguir comprando
            </Button>

            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-lg border border-[#C7A15A] px-6 py-3 font-semibold text-[#C7A15A] transition hover:bg-[#C7A15A] hover:text-[#101511]"
            >
              Volver al inicio
            </Link>
          </div>
        </div>
      </Container>
    </main>
  );
}

export default OrderStatus;