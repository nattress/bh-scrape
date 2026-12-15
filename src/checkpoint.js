import fs from "fs/promises";
import logger from "./logging.js";

const CheckpointFileName = ".bh_scrape_checkpoint_state";

export async function getCheckpoint(child) {
    try {
        const content = await fs.readFile(`./${CheckpointFileName}.${child}`);
        const checkpoint = JSON.parse(content);
        const checkpointDate = new Date(parseInt(checkpoint.date));
        logger.debug(`Checkpoint date loaded: ${checkpointDate}.`);
        return checkpointDate;
    } catch (err) {
        return null;
    }
}

export async function setCheckpoint(child, gmailInternalDate) {
    const saveModel = { date: gmailInternalDate };
    const saveBytes = JSON.stringify(saveModel);
    await fs.writeFile(`./${CheckpointFileName}.${child}`, saveBytes);
}
