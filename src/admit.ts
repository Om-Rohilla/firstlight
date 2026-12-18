import ts from "typescript";

export function admit(base: string, changed: string): boolean {
  if (!base.includes("describe, it, expect")) return false;
  if (!base.includes("const sharedService = new BookingService(() => now);"))
    return false;

  const expected = buildExpected(base);

  if (changed === base) return false;
  if (canonical(expected) !== canonical(changed)) return false;

  return true;
}

function buildExpected(base: string): string {
  let result = base;
  result = result.replace(
    "describe, it, expect",
    "describe, it, expect, beforeEach",
  );
  result = result.replace(
    "const sharedService = new BookingService(() => now);",
    "let sharedService = new BookingService(() => now); beforeEach(() => { now = 100; sharedService = new BookingService(() => now); });",
  );
  return result;
}

function canonical(text: string): string {
  const scanner = ts.createScanner(
    ts.ScriptTarget.Latest,
    false,
    ts.LanguageVariant.Standard,
    text,
  );
  const tokens: string[] = [];

  let token: ts.SyntaxKind | undefined = scanner.scan();
  while (token !== ts.SyntaxKind.EndOfFileToken) {
    if (
      token !== ts.SyntaxKind.WhitespaceTrivia &&
      token !== ts.SyntaxKind.NewLineTrivia
    ) {
      tokens.push(scanner.getTokenText());
    }
    token = scanner.scan();
  }

  return JSON.stringify(tokens);
}
