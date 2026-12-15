const SNAPSHOT_URL_PREFIX = "https://mbdgw.brighthorizons.com/api/parent/medias/v1/media/m/snapshot";

export function getImagesFromMail(mailBody) {
    let searchIndex = mailBody.indexOf(SNAPSHOT_URL_PREFIX);
    const images = [];

    while (searchIndex !== -1) {
        const endQuoteIndex = mailBody.indexOf('"', searchIndex);
        const imageUrl = mailBody.slice(searchIndex, endQuoteIndex);
        images.push(imageUrl);
        searchIndex = mailBody.indexOf(SNAPSHOT_URL_PREFIX, searchIndex + 1);
    }

    return images;
}
