export const ISO_LIMP_RANGES = {
  // Position de Hero face à 1 ou 2 limpers passifs (field live 100-500€)
  IP: { // CO ou BTN
    iso: ["77+","A8s+","A5s","KTs+","QTs+","JTs","ATo+","KJo+","QJo"],
    overlimp: ["22","33","44","55","66","A2s","A3s","A4s","A6s","A7s","K8s","K9s","Q9s","J9s","T9s","98s","87s","76s","65s"],
    explanation: "En position (CO/BTN) face à des limpers live, isolez mergé (grosses cartes et paires moyennes+) pour jouer un pot en position contre une range cappée. Overlimpez les petites paires et connecteurs assortis pour réaliser votre équité à moindre coût."
  },
  OOP: { // SB ou BB (en BB, check au lieu de fold)
    iso: ["88+","A9s+","KJs+","QJs","AJo+","KQo"],
    overlimp: ["22","33","44","55","66","77","A2s","A3s","A4s","A5s","A6s","A7s","A8s","K9s","KTs","Q9s","QTs","J9s","JTs","T9s","98s","87s"],
    explanation: "Hors de position (SB/BB), resserrez drastiquement votre range d'isolation : les limpers live callent trop souvent et vous serez forcé de jouer post-flop hors de position. Complétez/checkez les mains à potentiel."
  }
};
