import { pickReminderWords } from "../pickReminderWords.ts";

const now = new Date("2027-01-10T12:00:00Z");
const day = (d: number) => new Date(Date.UTC(2027, 0, d));
const word = (id: string, created: number, due?: number | null) => ({
  id,
  createdAt: day(created),
  progresses: due === undefined ? [] : [{ nextDueAt: due === null ? null : day(due) }],
});

describe("pickReminderWords", () => {
  const words = [
    word("sem-data", 1, null),
    word("futura", 1, 20),
    word("nova-antiga", 2),
    word("vencida-ontem", 1, 9),
    word("nova-recente", 8),
    word("vencida-ha-dias", 1, 3),
  ];

  it("põe vencidas antes das novas e das agendadas", () => {
    expect(pickReminderWords(words, now, 10).map((w) => w.id)).toEqual([
      "vencida-ha-dias",
      "vencida-ontem",
      "nova-recente",
      "nova-antiga",
      "futura",
      "sem-data",
    ]);
  });

  it("respeita o limite", () => {
    expect(pickReminderWords(words, now, 2).map((w) => w.id)).toEqual([
      "vencida-ha-dias",
      "vencida-ontem",
    ]);
  });
});
