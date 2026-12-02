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
import { OrientationState, OrientationSync } from "#src/navigation_state.js";
import { TrackableBoolean } from "#src/trackable_boolean.js";
import { quat } from "#src/util/geom.js";

function makeRotation(angle: number) {
  return quat.setAxisAngle(quat.create(), [0, 0, 1], angle);
}

const IDENTITY = [0, 0, 0, 1];

// Lets the microtask that copies a change run.
const flush = () => Promise.resolve();

describe("OrientationSync", () => {
  it("does nothing while disabled", async () => {
    const source = new OrientationState(makeRotation(0.5));
    const target = new OrientationState();
    new OrientationSync(source, target, new TrackableBoolean(false));
    expect(Array.from(target.orientation)).toEqual(IDENTITY);
    source.assign(new OrientationState(makeRotation(1)));
    await flush();
    expect(Array.from(target.orientation)).toEqual(IDENTITY);
  });

  it("copies source to target when enabled", () => {
    const source = new OrientationState(makeRotation(0.5));
    const target = new OrientationState();
    const enabled = new TrackableBoolean(false);
    new OrientationSync(source, target, enabled);
    enabled.value = true;
    expect(target.orientation).toEqual(source.orientation);
  });

  it("copies source to target when constructed enabled", () => {
    const source = new OrientationState(makeRotation(0.5));
    const target = new OrientationState();
    new OrientationSync(source, target, new TrackableBoolean(true));
    expect(target.orientation).toEqual(source.orientation);
  });

  it("propagates changes in both directions", async () => {
    const source = new OrientationState();
    const target = new OrientationState();
    new OrientationSync(source, target, new TrackableBoolean(true));
    let targetChanges = 0;
    let sourceChanges = 0;
    target.changed.add(() => ++targetChanges);
    source.changed.add(() => ++sourceChanges);

    source.assign(new OrientationState(makeRotation(0.5)));
    await flush();
    expect(target.orientation).toEqual(makeRotation(0.5));
    expect(targetChanges).toBe(1);
    expect(sourceChanges).toBe(1);

    target.restoreState(Array.from(makeRotation(1)));
    await flush();
    expect(source.orientation).toEqual(target.orientation);
    expect(targetChanges).toBe(2);
    expect(sourceChanges).toBe(2);
  });

  it("copies the orientation that changed last", async () => {
    const source = new OrientationState();
    const target = new OrientationState();
    new OrientationSync(source, target, new TrackableBoolean(true));
    target.assign(new OrientationState(makeRotation(0.5)));
    source.assign(new OrientationState(makeRotation(1)));
    await flush();
    expect(target.orientation).toEqual(makeRotation(1));
  });

  it("does not copy a change if disabled before the copy runs", async () => {
    const source = new OrientationState();
    const target = new OrientationState();
    const enabled = new TrackableBoolean(true);
    new OrientationSync(source, target, enabled);
    target.assign(new OrientationState(makeRotation(0.5)));
    source.assign(new OrientationState(makeRotation(1)));
    enabled.value = false;
    await flush();
    expect(target.orientation).toEqual(makeRotation(0.5));
    expect(source.orientation).toEqual(makeRotation(1));
  });

  it("stops propagating when disposed", async () => {
    const source = new OrientationState();
    const target = new OrientationState();
    const sync = new OrientationSync(
      source,
      target,
      new TrackableBoolean(true),
    );
    sync.dispose();
    source.assign(new OrientationState(makeRotation(0.5)));
    await flush();
    expect(Array.from(target.orientation)).toEqual(IDENTITY);
  });
});
