import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button } from "./button";

describe("Button", () => {
  it("renders a native button that joins the given classes", () => {
    render(<Button className="w-full">Ver más</Button>);

    const button = screen.getByRole("button", { name: "Ver más" });
    expect(button.tagName).toBe("BUTTON");
    expect(button.className).toContain("w-full");
  });
});
