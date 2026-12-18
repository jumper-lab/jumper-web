export function renderFaqSection({ id, heading, title, questions, after = '', home = false }) {
  return `<section class="section faq-section${home ? ' home-faq' : ''}" id="${id}" aria-labelledby="${heading}">
    <div class="shell split">
      <div class="faq-heading" data-reveal>
        <p class="eyebrow">Perguntas frequentes</p>
        <h2 id="${heading}">${title}</h2>
      </div>
      <div>
        <div class="faq surface-panel">
          ${questions.map(([question, answer]) => `<details>
            <summary><span class="faq-question">${question}</span><span class="faq-icon" aria-hidden="true"></span></summary>
            <p>${answer}</p>
          </details>`).join('')}
        </div>
        ${after}
      </div>
    </div>
  </section>`;
}
