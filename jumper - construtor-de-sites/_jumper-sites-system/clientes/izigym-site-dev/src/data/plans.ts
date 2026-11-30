export interface GymPlan {
  id: number;
  name: string;
  description: string;
  price: number;
  promotionalPrice?: number;
  promotionalMonths?: number;
  promotionalPeriod?: string;
  regularPriceStarts?: string;
  features: string[];
  checkoutUrl: string;
  trackingPlacement: string;
}

export const SISTEMA_PACTO_CHECKOUT_URL =
  "https://vendas.online.sistemapacto.com.br/planos?un=1&k=6e2660773cc378e250e6a8731d6830e5";

export const plans: GymPlan[] = [
  {
    id: 5,
    trackingPlacement: "plan_card_izi_one",
    name: "Izi One",
    description: "Plano essencial para treinar na unidade de matrícula.",
    price: 157,
    features: [
      "Musculação",
      "Cardio",
      "Aulas coletivas",
      "Sem permanência mínima",
    ],
    checkoutUrl: SISTEMA_PACTO_CHECKOUT_URL,
  },
  {
    id: 6,
    trackingPlacement: "plan_card_izi_prime",
    name: "Izi Prime",
    description: "Plano completo com benefícios exclusivos IZI Prime.",
    price: 187,
    promotionalPrice: 0.27,
    promotionalPeriod: "Novembro e dezembro/2026",
    regularPriceStarts: "janeiro de 2027",
    features: [
      "Acesso a qualquer unidade",
      "Izi Cycle",
      "Izi Relax",
      "5 convidados por mês",
    ],
    checkoutUrl: "https://vendas.online.sistemapacto.com.br/checkout?un=1&k=6e2660773cc378e250e6a8731d6830e5&pl=2&cupom=BLACKIZI",
  },
];
