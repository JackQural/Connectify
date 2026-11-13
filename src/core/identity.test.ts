import { describe, expect, it } from "vitest";
import { identityFromAuthUser } from "./identity";

describe("identityFromAuthUser (what Google/GitHub tell us about the person)", () => {
  it("uses the Google full name and picture", () => {
    expect(
      identityFromAuthUser({
        id: "u1",
        email: "priya@gmail.com",
        user_metadata: { full_name: "Priya Raman", avatar_url: "https://g.example/p.png" },
      }),
    ).toEqual({
      authId: "u1",
      name: "Priya Raman",
      email: "priya@gmail.com",
      avatarUrl: "https://g.example/p.png",
    });
  });

  it("falls back to the GitHub username when there is no full name", () => {
    expect(
      identityFromAuthUser({
        id: "u2",
        email: "dev@example.com",
        user_metadata: { user_name: "octodev", avatar_url: "https://gh.example/a.png" },
      }).name,
    ).toBe("octodev");
  });

  it("falls back to the part of the email before @ when nothing else is given", () => {
    expect(identityFromAuthUser({ id: "u3", email: "arun.k@example.com", user_metadata: {} }).name).toBe(
      "arun.k",
    );
  });

  it("still gives a name when the provider sends nothing useful", () => {
    expect(identityFromAuthUser({ id: "u4" })).toEqual({
      authId: "u4",
      name: "New member",
      email: null,
      avatarUrl: null,
    });
  });
});
