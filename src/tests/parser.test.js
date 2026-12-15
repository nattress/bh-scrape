import { describe, it, expect } from "vitest";
import { getImagesFromMail } from "../parser.js";

describe("getImagesFromMail", () => {
    const SNAPSHOT_URL = "https://mbdgw.brighthorizons.com/api/parent/medias/v1/media/m/snapshot";

    it("returns empty array when no images found", () => {
        const mailBody = "Hello, this is a test email with no images.";
        expect(getImagesFromMail(mailBody)).toEqual([]);
    });

    it("extracts single image URL", () => {
        const mailBody = `<img src="${SNAPSHOT_URL}/abc123?token=xyz" alt="photo">`;
        const result = getImagesFromMail(mailBody);
        expect(result).toHaveLength(1);
        expect(result[0]).toBe(`${SNAPSHOT_URL}/abc123?token=xyz`);
    });

    it("extracts multiple image URLs", () => {
        const mailBody = `
            <img src="${SNAPSHOT_URL}/img1?token=a" alt="photo1">
            <img src="${SNAPSHOT_URL}/img2?token=b" alt="photo2">
            <img src="${SNAPSHOT_URL}/img3?token=c" alt="photo3">
        `;
        const result = getImagesFromMail(mailBody);
        expect(result).toHaveLength(3);
        expect(result[0]).toContain("img1");
        expect(result[1]).toContain("img2");
        expect(result[2]).toContain("img3");
    });

    it("handles URLs with query parameters", () => {
        const mailBody = `<img src="${SNAPSHOT_URL}/photo?token=abc&size=large&format=png" alt="">`;
        const result = getImagesFromMail(mailBody);
        expect(result).toHaveLength(1);
        expect(result[0]).toContain("token=abc");
        expect(result[0]).toContain("size=large");
    });

    it("ignores non-Bright Horizons URLs", () => {
        const mailBody = `
            <img src="https://example.com/image.png" alt="">
            <img src="${SNAPSHOT_URL}/real-image?token=xyz" alt="">
            <img src="https://other-site.com/photo.jpg" alt="">
        `;
        const result = getImagesFromMail(mailBody);
        expect(result).toHaveLength(1);
        expect(result[0]).toContain("real-image");
    });
});
