/**
 * Calcula a média dos CheckPoints.
 * Regra: São 3 CPs e a menor nota dentre as 3 é desconsiderada.
 * A média é feita apenas com as 2 maiores notas.
 *
 * @param cp1 - Nota do CheckPoint 1 (0 a 10)
 * @param cp2 - Nota do CheckPoint 2 (0 a 10)
 * @param cp3 - Nota do CheckPoint 3 (0 a 10)
 * @returns A média das 2 maiores notas, ou null se alguma nota for inválida
 */
export function calcularMedia(
  cp1: number | null,
  cp2: number | null,
  cp3: number | null,
): number | null {
  // Verifica se todas as notas foram preenchidas
  if (cp1 === null || cp2 === null || cp3 === null) {
    return null;
  }

  // Verifica se as notas estão no intervalo válido (0 a 10)
  if (cp1 < 0 || cp1 > 10 || cp2 < 0 || cp2 > 10 || cp3 < 0 || cp3 > 10) {
    return null;
  }

  // Ordena as notas e descarta a menor
  const notas = [cp1, cp2, cp3].sort((a, b) => a - b);

  // notas[0] é a menor (descartada)
  // notas[1] e notas[2] são as duas maiores
  const media = (notas[1] + notas[2]) / 2;

  // Arredonda para 1 casa decimal
  return Math.round(media * 10) / 10;
}

/*
 Valida se uma nota está no intervalo válido (0 a 10).
 */
export function isNotaValida(nota: number): boolean {
  return nota >= 0 && nota <= 10;
}
