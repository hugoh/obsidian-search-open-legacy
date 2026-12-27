import { describe, expect, test } from "bun:test";
import { findTerms, matchedTerms } from "./matchHighlight";

describe("matchedTerms", () => {
  test("reads the matched text out of the row content", () => {
    expect(
      matchedTerms({ content: "A tropical Pineapple.", matches: [[11, 20]] }),
    ).toEqual(["Pineapple"]);
  });

  test("lists each distinct term once, whatever its case", () => {
    const content = "Kiwi and kiwi and plum";
    expect(
      matchedTerms({
        content,
        matches: [
          [0, 4],
          [9, 13],
          [18, 22],
        ],
      }),
    ).toEqual(["Kiwi", "plum"]);
  });

  test("ignores a missing, empty or malformed match", () => {
    expect(matchedTerms(undefined)).toEqual([]);
    expect(matchedTerms({ content: "text" })).toEqual([]);
    expect(matchedTerms({ content: "text", matches: [] })).toEqual([]);
    expect(
      matchedTerms({ content: "a b", matches: [[1, 2], "x", [0], [5, 9]] }),
    ).toEqual([]);
  });
});

describe("findTerms", () => {
  const found = (text: string, terms: string[]) =>
    findTerms(text, terms).map(([start, end]) => text.slice(start, end));

  test("finds every occurrence of every term, whatever its case", () => {
    expect(found("Kiwi, plum and KIWI", ["kiwi", "Plum"])).toEqual([
      "Kiwi",
      "KIWI",
      "plum",
    ]);
  });

  test("is not thrown off by letters that get longer in lower case", () => {
    const text = "İstanbul İzmir İçel qqmark";
    expect(found(text, ["qqmark"])).toEqual(["qqmark"]);
    expect(found(text, ["İzmir"])).toEqual(["İzmir"]);
  });

  test("takes the terms literally", () => {
    const term = "a.b*(c)[d]{e}|f/g\\h^$+?-";
    expect(found(`axb ${term}`, [term])).toEqual([term]);
  });
});
