/**
 * @file DocumentTitle.test.tsx
 * @description Verifies that route-specific browser tab titles match their pages.
 * @author zxy-2025
 */

import { beforeEach, describe, expect, it } from "vitest";
import { render, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import i18n from "../../i18n";
import { DocumentTitle } from "../DocumentTitle";

describe("DocumentTitle", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("zh");
    document.title = "Claude Code Agent Monitor";
  });

  it("uses the Codex ecosystem title for the /codex route", async () => {
    render(
      <MemoryRouter initialEntries={["/codex"]}>
        <DocumentTitle />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(document.title).toBe("Codex 生态 · Claude Code Agent Monitor");
    });
  });
});
