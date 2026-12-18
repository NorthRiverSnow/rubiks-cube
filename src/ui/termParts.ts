import { GLOSSARY, type TermId } from "./glossaryTerms";

/** 文を分けた 1 つ分。用語の部分は、押せるようにする。 */
export type TextPart = string | { readonly termId: TermId; readonly text: string };

/** 用語を含むが、用語として押せるようにしない言葉。 */
const PLAIN_WORDS: readonly string[] = ["四角"];

/**
 * text を、ふつうの文と用語に分ける。同じ用語は、最初に出てきた 1 か所だけを用語にする。
 * 同じ言葉が何度も押せると、文が読みにくくなるため。
 */
export function termPartsOf(text: string): TextPart[] {
  const termIdByWord = new Map(GLOSSARY.map((term) => [term.word, term.id]));
  // why: 正規表現は、同じ位置から始まる言葉どうしでは、先に並べた言葉から一致を試す。
  // 一方がもう一方の先頭と同じ言葉の組（例:「段」と「段目」）を用語に追加しても、短い方に一致させないよう、長い言葉を先に並べる。
  const words = [...PLAIN_WORDS, ...termIdByWord.keys()].toSorted((a, b) => b.length - a.length);
  const pattern = new RegExp(`(${words.map(escapeRegExp).join("|")})`);
  const usedTermIds = new Set<TermId>();
  return text
    .split(pattern)
    .filter((segment) => segment !== "")
    .map((segment) => {
      const termId = termIdByWord.get(segment);
      if (termId === undefined || usedTermIds.has(termId)) {
        return segment;
      }
      usedTermIds.add(termId);
      return { termId, text: segment };
    });
}

function escapeRegExp(word: string): string {
  return word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
