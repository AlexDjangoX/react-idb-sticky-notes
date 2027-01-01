import {
  findMarkdownHashTarget,
  hashIdFromHref,
  scrollMarkdownHash,
} from "../src/content/scrollMarkdownHash";

describe("hashIdFromHref", () => {
  it("reads a decoded fragment id", () => {
    expect(hashIdFromHref("#user-content-fn-1")).toBe("user-content-fn-1");
    expect(hashIdFromHref("#user-content-fnref-1")).toBe(
      "user-content-fnref-1",
    );
  });

  it("rejects non-hash hrefs", () => {
    expect(hashIdFromHref("")).toBeNull();
    expect(hashIdFromHref("#")).toBeNull();
    expect(hashIdFromHref("https://example.com#fn-1")).toBeNull();
  });
});

describe("scrollMarkdownHash", () => {
  it("scrolls the matching target inside the markdown root", () => {
    const root = document.createElement("div");
    root.dataset.testid = "sticky-note-markdown";
    const from = document.createElement("a");
    from.href = "#user-content-fn-1";
    const target = document.createElement("li");
    target.id = "user-content-fn-1";
    const outside = document.createElement("li");
    outside.id = "user-content-fn-1";
    root.append(from, target);
    document.body.append(root, outside);

    const scrollIntoView = vi.fn();
    target.scrollIntoView = scrollIntoView;

    expect(findMarkdownHashTarget(from, "#user-content-fn-1")).toBe(target);
    expect(scrollMarkdownHash(from, "#user-content-fn-1")).toBe(true);
    expect(scrollIntoView).toHaveBeenCalledTimes(1);

    root.remove();
    outside.remove();
  });

  it("does nothing when the target is missing", () => {
    const root = document.createElement("div");
    root.dataset.testid = "sticky-note-markdown";
    const from = document.createElement("a");
    root.append(from);
    document.body.append(root);

    expect(scrollMarkdownHash(from, "#user-content-fn-1")).toBe(false);

    root.remove();
  });
});
