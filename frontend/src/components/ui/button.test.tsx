import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button, buttonVariants } from "./button";

describe("Button", () => {
  it("renders a native button that joins the given classes", () => {
    render(<Button className="w-full">Ver más</Button>);

    const button = screen.getByRole("button", { name: "Ver más" });
    expect(button.tagName).toBe("BUTTON");
    expect(button.className).toContain("w-full");
  });

  // DESIGN.md, «Controles».
  it("paints the main action red and 52 px tall", () => {
    const classes = buttonVariants({ variant: "action", size: "lg" });

    expect(classes).toContain("bg-action-red");
    expect(classes).toContain("h-13");
  });

  it("outlines the secondary one in white and fills it on hover", () => {
    const classes = buttonVariants({ variant: "outline" });

    expect(classes).toContain("border-2");
    expect(classes).toContain("border-white");
    expect(classes).toContain("hover:bg-white");
  });

  it("gives icon buttons a 44 px area", () => {
    expect(buttonVariants({ size: "icon" })).toContain("size-11");
  });

  it("keeps the focus outline of the page", () => {
    expect(buttonVariants()).not.toContain("outline-none");
  });
});
