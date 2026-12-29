// Tests your Cloudinary keys: signs a permission, uploads a tiny test picture, opens it, then deletes it.
// Run with: npx tsx scripts/check-cloudinary.ts
import "dotenv/config";
import { deflateSync } from "node:zlib";
import { v2 as cloudinary } from "cloudinary";
import { createEvidenceUploadTicket, evidenceUrl, isCloudinaryConfigured } from "../src/lib/server/cloudinary";

// Builds a valid 1x1 PNG in memory, so no test file is needed.
function tinyPng(): string {
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc32 = (buf: Buffer) => {
    let c = 0xffffffff;
    for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body));
    return Buffer.concat([length, body, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(1, 0);
  ihdr.writeUInt32BE(1, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type: RGB
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(Buffer.from([0, 20, 90, 160]))),
    chunk("IEND", Buffer.alloc(0)),
  ]);
  return `data:image/png;base64,${png.toString("base64")}`;
}

async function main() {
  const missing = ["CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"].filter((k) => !process.env[k]);
  if (missing.length > 0 || !isCloudinaryConfigured()) {
    console.log(`Not configured: add ${missing.join(", ")} to your .env file.`);
    console.log("(The site still works without them; photos are then saved in the database.)");
    process.exitCode = 1;
    return;
  }
  console.log(`Cloud name: ${process.env.CLOUDINARY_CLOUD_NAME}`);
  console.log(`Photos are ${process.env.CLOUDINARY_PUBLIC_PHOTOS === "true" ? "PUBLIC" : "PRIVATE (signed links)"}`);

  const ticket = createEvidenceUploadTicket("healthcheck");
  console.log(ticket ? "1/4 OK  Signing an upload permission works" : "1/4 FAILED  Could not sign");

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  const type = ticket?.type ?? "authenticated";
  const uploaded = await cloudinary.uploader.upload(tinyPng(), { folder: "mutiara/_healthcheck", type });
  console.log(`2/4 OK  Uploaded a test picture (${uploaded.public_id})`);

  const response = await fetch(evidenceUrl(uploaded.public_id));
  console.log(
    response.ok
      ? "3/4 OK  The picture can be opened with the link the website builds"
      : `3/4 FAILED  The link returned HTTP ${response.status}. If photos are private, check Cloudinary > Settings > Security > "Strict transformations" and "Restricted media types".`,
  );

  await cloudinary.uploader.destroy(uploaded.public_id, { type });
  console.log("4/4 OK  Test picture deleted");
  if (!response.ok) process.exitCode = 1;
}

main().catch((error) => {
  const message = error?.error?.message ?? error?.message ?? String(error);
  console.error(`FAILED: ${message}`);
  console.error("Check the three CLOUDINARY_* values (cloud name, API key and API secret) in your .env file.");
  process.exitCode = 1;
});
