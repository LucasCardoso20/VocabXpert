import { googleReturnPage } from "../googleReturnPage.ts";

describe("googleReturnPage", () => {
  it("leva o código e o estado de volta ao app", () => {
    const page = googleReturnPage("?state=AMb%2F1&code=4%2F0Ab");

    expect(page).toContain(
      'href="vocabxpertfrontend://login?state=AMb%2F1&#38;code=4%2F0Ab"'
    );
  });

  it("não deixa a resposta injetar código na página", () => {
    const page = googleReturnPage(`?code="><script>alert('x')</script>`);

    expect(page).not.toContain("<script>alert");
    expect(page).not.toContain('code="');
  });
});
