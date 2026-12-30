/** The code in a model's answer: the last fenced block with a default export, or the text itself for a .tsx file. */
export const extractSource = (text, isCode) => {
    const blocks = [...text.matchAll(/^```[\w-]*[^\n]*\n([\s\S]*?)^```/gm)].map(([, code]) => code);
    if (!blocks.length) return text;
    if (isCode && !text.trimStart().startsWith('```')) return text;
    return blocks.filter((code) => /export default/.test(code)).at(-1) ?? blocks.at(-1);
};
