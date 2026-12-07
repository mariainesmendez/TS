export type FaqItem = { question: string; answer: string };

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  return (
    <section className="mx-auto max-w-3xl px-4 py-8">
      <h2 className="mb-4 text-lg font-semibold">Frequently asked questions</h2>
      <div className="divide-y rounded-xl border dark:divide-gray-800 dark:border-gray-800">
        {items.map((item) => (
          <details key={item.question} className="group p-4">
            <summary className="cursor-pointer list-none text-sm font-medium marker:content-none">
              <span className="flex items-center justify-between gap-3">
                {item.question}
                <span className="shrink-0 text-gray-400 transition-transform group-open:rotate-45">+</span>
              </span>
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-gray-500">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
