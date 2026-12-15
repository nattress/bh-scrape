import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { getCheckpoint, setCheckpoint } from "../checkpoint.js";
import fs from "fs/promises";
import path from "path";

describe("checkpoint", () => {
    const testChild = "test-child";
    const checkpointFile = `.bh_scrape_checkpoint_state.${testChild}`;

    afterEach(async () => {
        try {
            await fs.unlink(checkpointFile);
        } catch (err) {
            // File may not exist, ignore
        }
    });

    describe("getCheckpoint", () => {
        it("returns null when no checkpoint exists", async () => {
            const result = await getCheckpoint(testChild);
            expect(result).toBeNull();
        });

        it("returns date from saved checkpoint", async () => {
            const testDate = Date.now();
            await fs.writeFile(checkpointFile, JSON.stringify({ date: testDate }));

            const result = await getCheckpoint(testChild);
            expect(result).toBeInstanceOf(Date);
            expect(result.getTime()).toBe(testDate);
        });
    });

    describe("setCheckpoint", () => {
        it("saves checkpoint that can be retrieved", async () => {
            const testDate = Date.now();
            await setCheckpoint(testChild, testDate);

            const result = await getCheckpoint(testChild);
            expect(result).toBeInstanceOf(Date);
            expect(result.getTime()).toBe(testDate);
        });

        it("overwrites existing checkpoint", async () => {
            const oldDate = Date.now() - 1000;
            const newDate = Date.now();

            await setCheckpoint(testChild, oldDate);
            await setCheckpoint(testChild, newDate);

            const result = await getCheckpoint(testChild);
            expect(result.getTime()).toBe(newDate);
        });
    });
});
