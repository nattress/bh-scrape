import { google } from "googleapis";
import fs from "fs";
import { createHash } from "crypto";
import { readFile } from "fs/promises";
import imageDownloader from "image-downloader";
import { authorize } from "./authorization.js";
import { getCheckpoint, setCheckpoint } from "./checkpoint.js";
import logger from "./logging.js";
import { fileTypeFromFile } from "file-type";
import { getImagesFromMail } from "./parser.js";

const config = JSON.parse(await readFile(new URL("./config.json", import.meta.url)));
const Children = config.children;
const SaveFolder = config.saveFolder;

// Bright Horizons serves this sun-logo image once a snapshot link expires (~3 days).
const EXPIRED_PLACEHOLDER_MD5 = "41b85d6f0ac2724d61120c57779dc5ec";

async function isExpiredPlaceholder(fileName)
{
  const bytes = await readFile(fileName);
  return createHash("md5").update(bytes).digest("hex") === EXPIRED_PLACEHOLDER_MD5;
}

async function listAllMessages(gmail, q)
{
  const messages = [];
  let pageToken;
  do {
    const res = await gmail.users.messages.list({ userId: 'me', q, pageToken });
    messages.push(...(res.data.messages || []));
    pageToken = res.data.nextPageToken;
  } while (pageToken);
  return messages;
}

async function downloadImagesForChild(gmail, child, last72Hours)
{
  logger.debug(`Downloading images for ${child}.`);

  var checkpointDate = await getCheckpoint(child);

  // Search from the last checkpoint so missed runs are backfilled; fall back to 72 hours.
  const searchFrom = checkpointDate ?? last72Hours;
  const afterSeconds = Math.floor(searchFrom.getTime() / 1000);

  const messages = (await listAllMessages(gmail, `Daily Report for ${child} after:${afterSeconds}`)).reverse();
  logger.debug(`Found ${messages.length} daily reports for ${child} since ${searchFrom.toLocaleString()}.`);

  for (const message of messages) {
    const mail = await gmail.users.messages.get({
      userId: 'me',
      id: message.id
    });

    var to_date = new Date(parseInt(mail.data.internalDate));
    var fileDate = `${to_date.getFullYear()}-${("00" + (to_date.getMonth() + 1)).slice(-2)}-${("00" + to_date.getDate()).slice(-2)}`

    if (checkpointDate != null && to_date <= checkpointDate) {
      logger.debug(`Skipping previously downloaded photos for ${to_date.toLocaleDateString()}.`);
      continue;
    }

    let body_content = JSON.stringify(mail.data.payload.body.data);
    let data, buff;
    data = body_content;
    buff = new Buffer.from(data, "base64");
    var mailBody = buff.toString();

    const images = getImagesFromMail(mailBody);

    logger.debug(`Saving ${images.length} photos for ${to_date.toLocaleDateString()}`)
    var i = 1;
    for (var img of images) {
      try {
        let imageFileName = `${SaveFolder}\\${fileDate}_${i}_${child}.png`;
        let mp4FileName = `${SaveFolder}\\${fileDate}_${i}_${child}.mp4`;

        await imageDownloader.image({
          url: img,
          dest: imageFileName
        });

        if (await isExpiredPlaceholder(imageFileName)) {
          logger.warn(`Image ${i} for ${fileDate} has expired (got placeholder); not saving it.`);
          await fs.promises.unlink(imageFileName);
          i++;
          continue;
        }

        var type = await fileTypeFromFile(imageFileName);

        console.log(type);

        if (type.mime != "image/png" && type.mime != "image/jpeg") {
          console.log("Ooh, a video :)");
          await fs.rename(imageFileName, mp4FileName, (err) => {
            if (err) console.log("Error:" + err);
          });
        }
      } catch (error) {
        logger.error(`Failed to download/process image ${i} from ${img}:`, error.message);
        // Continue with next image
      }

      i++;
    }

    await setCheckpoint(child, mail.data.internalDate);
  };
}

/**
 * Lists the mail in the user's account.
 *
 * @param {google.auth.OAuth2} auth An authorized OAuth2 client.
 */
async function downloadImagesFromMail(auth) {
  var last72Hours = new Date();
  last72Hours.setTime(last72Hours.getTime() - (72 * 60 * 60 * 1000));
  
  const gmail = google.gmail({version: 'v1', auth});

  // Now we're authenticated, look up the daily report mail for each child.
  for (var child of Children)
  {
    await downloadImagesForChild(gmail, child, last72Hours);
  }
}

authorize().then(downloadImagesFromMail).catch(logger.error.bind(logger));
