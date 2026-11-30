import Link from "next/link";

export default function AdminNotFound() {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <h1 className="display text-4xl text-chalk uppercase">Não encontrado</h1>
      <p className="mt-2 text-fog">Esse item não existe mais ou o endereço está errado.</p>
      <Link href="/admin" className="btn btn-volt mt-6">
        Voltar para os produtos
      </Link>
    </div>
  );
}
