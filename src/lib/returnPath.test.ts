import { beforeEach, expect, it, vi } from "vitest";
import {
  DEFAULT_RETURN_PATH,
  rememberReturnPath,
  safePath,
  takeReturnPath,
} from "./returnPath";

beforeEach(() => sessionStorage.clear());

it("accepts pages on this site", () => {
  expect(safePath("/review/uw-seattle")).toBe("/review/uw-seattle");
  expect(safePath("/search?q=a#top")).toBe("/search?q=a#top");
});

it.each([
  "//evil.example",
  "/\\evil.example",
  "/\t/evil.example",
  "/..//evil.example",
  "https://evil.example",
  "javascript:alert(1)",
  "review",
  "",
  null,
  "/login",
  "/login?next=/login",
])("refuses %j", (path) => {
  expect(safePath(path)).toBeNull();
});

it("returns the remembered page once", () => {
  rememberReturnPath("/review/uw-seattle");
  expect(takeReturnPath()).toBe("/review/uw-seattle");
  expect(takeReturnPath()).toBe(DEFAULT_RETURN_PATH);
});

it("does not trust a stored address that has been changed", () => {
  rememberReturnPath("/review");
  sessionStorage.setItem(sessionStorage.key(0)!, "//evil.example");
  expect(takeReturnPath()).toBe(DEFAULT_RETURN_PATH);
});

it("keeps working when storage is blocked", () => {
  const blocked = () => {
    throw new Error("blocked");
  };
  const set = vi
    .spyOn(Storage.prototype, "setItem")
    .mockImplementation(blocked);
  const get = vi
    .spyOn(Storage.prototype, "getItem")
    .mockImplementation(blocked);
  rememberReturnPath("/review");
  expect(takeReturnPath()).toBe(DEFAULT_RETURN_PATH);
  set.mockRestore();
  get.mockRestore();
});
