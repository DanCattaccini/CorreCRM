import { describe, it, expect } from "vitest";
import { extract } from "../src/extractor";

describe("extractor", () => {
  it("extracts phone and name from WhatsApp-style conversation", () => {
    const text = `João Silva
Oi, quero um orçamento para um site
(11) 98765-4321`;
    const result = extract(text, "WHATSAPP");
    expect(result.fields.phone).toBeTruthy();
    expect(result.fields.contactName).toBe("João Silva");
    expect(result.evidence.phone).toBeTruthy();
    expect(result.evidence.contactName).toBeTruthy();
  });

  it("extracts money in R$ format", () => {
    const text = "O valor seria R$ 2.500,00 para o projeto.";
    const result = extract(text, "WHATSAPP");
    expect(result.fields.valueEstimatedCents).toBe(250000);
    expect(result.evidence.valueEstimatedCents).toBeTruthy();
  });

  it("adds needs_user_input when phone is missing", () => {
    const text = "Oi, quero um orçamento para redes sociais. Meu nome é Ana.";
    const result = extract(text, "INSTAGRAM");
    expect(result.needs_user_input).toContain("phone");
  });

  it("extracts email when present", () => {
    const text = "Contato: maria@empresa.com.br - projeto de logo";
    const result = extract(text, "EMAIL");
    expect(result.fields.email).toBe("maria@empresa.com.br");
    expect(result.evidence.email).toBeTruthy();
  });

  it("extracts suggested date from 'amanhã'", () => {
    const text = "Podemos falar amanhã sobre o orçamento? (11) 99999-0000";
    const result = extract(text, "WHATSAPP");
    expect(result.fields.suggestedNextActionDate).toBeTruthy();
  });

  it("returns evidence with correct snippet and positions for phone", () => {
    const text = "Ligue para 11987654321 por favor.";
    const result = extract(text, "WHATSAPP");
    expect(result.fields.phone).toBeTruthy();
    const ev = result.evidence.phone;
    expect(ev).toBeTruthy();
    expect(ev!.snippet).toBeTruthy();
    expect(ev!.start).toBeGreaterThanOrEqual(0);
    expect(ev!.end).toBeLessThanOrEqual(text.length);
  });

  it("handles empty input", () => {
    const result = extract("", "OTHER");
    expect(result.fields.contactName).toBeNull();
    expect(result.fields.phone).toBeNull();
    expect(result.needs_user_input).toContain("phone");
    expect(result.needs_user_input).toContain("contactName");
  });

  it("handles garbage input without throwing", () => {
    const text = "asdf !@#$% 123";
    const result = extract(text, "OTHER");
    expect(result.fields.source).toBe("OTHER");
    expect(result.needs_user_input.length).toBeGreaterThan(0);
  });
});
