/**
 * @license
 * Copyright 2026 Google Inc.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { describe, it, expect } from "vitest";
import { resolveRelativePath } from "#src/kvstore/url.js";

describe("resolveRelativePath", () => {
  it("appends simple components", () => {
    expect(resolveRelativePath("a/b/", "c")).toEqual("a/b/c");
    expect(resolveRelativePath("a/b", "c/d/")).toEqual("a/b/c/d/");
    expect(resolveRelativePath("", "c")).toEqual("c");
    expect(resolveRelativePath("a/", "./c")).toEqual("a/c");
  });

  it("handles parent components", () => {
    expect(resolveRelativePath("a/b/", "../c")).toEqual("a/c");
    expect(resolveRelativePath("a/b/c/", "../../d")).toEqual("a/d");
  });

  it("allows parent components to reach the root", () => {
    expect(resolveRelativePath("a/", "../c")).toEqual("c");
    expect(resolveRelativePath("a/b/", "../../c/d")).toEqual("c/d");
    expect(
      resolveRelativePath(
        "v1.0.1/segmentation/",
        "../../v1.0/segmentation/8x8x8",
      ),
    ).toEqual("v1.0/segmentation/8x8x8");
    expect(resolveRelativePath("a/", "..")).toEqual("");
  });

  it("rejects parent components above the root", () => {
    expect(() => resolveRelativePath("", "../c")).toThrow(
      /Invalid relative path/,
    );
    expect(() => resolveRelativePath("a/", "../../c")).toThrow(
      /Invalid relative path/,
    );
    expect(() => resolveRelativePath("a/b/", "../../../c")).toThrow(
      /Invalid relative path/,
    );
  });
});
