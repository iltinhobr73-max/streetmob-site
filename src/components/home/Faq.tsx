import { HelpCircle } from "lucide-react";

const questions = [
  {
    q: "Como saber qual veículo é ideal para mim?",
    a: "Explore as categorias, confira a ficha técnica dos modelos disponíveis e converse com a equipe para esclarecer dúvidas sobre o seu trajeto.",
  },
  {
    q: "As informações de autonomia e velocidade são iguais em todos os modelos?",
    a: "Não. Cada veículo pode ter características diferentes. Confira os dados cadastrados na página de cada modelo e confirme os detalhes com a loja.",
  },
  {
    q: "Posso perguntar sobre condições de pagamento?",
    a: "Sim. O botão de WhatsApp de cada modelo abre uma conversa identificando o veículo de interesse para que a equipe informe as condições atuais.",
  },
  {
    q: "Como confirmar se um modelo está disponível?",
    a: "Veja a situação indicada no catálogo e confirme pelo WhatsApp antes de visitar a loja, pois o estoque pode mudar.",
  },
];

export function Faq() {
  return (
    <section aria-labelledby="faq-title" className="bg-carbon py-20 sm:py-28">
      <div className="container-x grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div>
          <HelpCircle size={30} className="mb-5 text-volt" aria-hidden="true" />
          <h2 id="faq-title" className="display text-[clamp(2.5rem,6vw,4rem)] text-chalk uppercase">Perguntas frequentes</h2>
          <p className="mt-5 max-w-md leading-relaxed text-fog">Entenda como comparar os modelos e entre em contato para informações atualizadas.</p>
        </div>
        <div className="divide-y divide-steel rounded-2xl border border-steel bg-graphite px-5 sm:px-7">
          {questions.map(({ q, a }) => (
            <details key={q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-5 font-semibold text-chalk [&::-webkit-details-marker]:hidden">
                {q}
                <span aria-hidden="true" className="shrink-0 text-xl text-volt transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 max-w-2xl leading-relaxed text-fog">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
