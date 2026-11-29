import { isValidNewPassword, normalizeCredentialLogin } from "@/lib/password-auth";

type Input = Record<string, unknown>;

function field(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export function parseAdminUserPassword(input: Input) {
  const password = typeof input.password === "string" ? input.password : "";
  if (!isValidNewPassword(password)) {
    throw new Error("Gebruik een tijdelijk wachtwoord van 8 tot 128 tekens");
  }

  if (input.credentialLogin === undefined) return { password };

  const credentialLogin = normalizeCredentialLogin(field(input.credentialLogin));
  if (!/^[a-z0-9][a-z0-9._-]{0,63}$/.test(credentialLogin)) {
    throw new Error("Gebruik letters, cijfers, punten, koppeltekens of underscores voor de gebruikersnaam");
  }
  return { credentialLogin, password };
}

export function parseAdminUserCreate(input: Input) {
  const email = field(input.email).toLowerCase();
  const displayName = field(input.displayName);
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Vul een geldig e-mailadres in");
  }

  if (displayName.length > 120) throw new Error("De naam mag maximaal 120 tekens bevatten");

  return {
    ...parseAdminUserPassword({ ...input, credentialLogin: input.credentialLogin ?? "" }),
    displayName: displayName || null,
    email,
  };
}
