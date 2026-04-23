export function buildTaskNumber(sequence: number, year = new Date().getUTCFullYear()): string {
  return `TSK-${year}-${String(sequence).padStart(5, "0")}`;
}

export function buildProtocolNumber(sequence: number, year = new Date().getUTCFullYear()): string {
  return `PRT-${year}-${String(sequence).padStart(5, "0")}`;
}
