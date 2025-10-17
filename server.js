import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "public")));

const PORT = process.env.PORT || 3000;

/**
 * 1) Cloudflare Images - Direct Upload URL
 * Server will call Cloudflare API to create a direct upload URL and return it to client.
 */
app.post("/api/images/direct-upload", async (req, res) => {
  try {
    console.log("=== CF Images Direct Upload Request ===");
    
    const accountId = process.env.CF_ACCOUNT_ID;
    const apiToken = process.env.CF_IMAGES_API_TOKEN;

    console.log("Account ID:", accountId ? "Set" : "Missing");
    console.log("API Token:", apiToken ? "Set" : "Missing");

    if (!accountId || !apiToken) {
      console.log("Missing CF config in .env");
      return res.status(500).json({ 
        error: "Missing CF config in .env",
        details: {
          accountId: !!accountId,
          apiToken: !!apiToken
        }
      });
    }

    const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/images/v1/direct_upload`;
    console.log("CF API URL:", url);

    // We can POST optional fields like "requireSignedURLs", "metadata", etc.
    const r = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}), // Empty body for direct upload URL request
    });

    console.log("CF API Response Status:", r.status);
    const j = await r.json();
    console.log("CF API Response:", JSON.stringify(j, null, 2));
    
    if (!r.ok) {
      return res.status(500).json({ error: "CF Images API error", detail: j });
    }
    // j.result.uploadURL và j.result.id là 2 trường quan trọng
    return res.json(j.result);
  } catch (err) {
    console.error("Error in direct-upload:", err);
    return res.status(500).json({ error: err.message, stack: err.stack });
  }
});

/**
 * 2) Cloudflare R2 - Presigned PUT URL (S3-compatible)
 */
app.post("/api/r2/presign", async (req, res) => {
  try {
    const { key, contentType } = req.body;
    if (!key) return res.status(400).json({ error: "Missing key" });

    const endpoint = process.env.R2_ENDPOINT;
    const region = "auto"; // R2 thường dùng "auto"
    const accessKeyId = process.env.R2_ACCESS_KEY;
    const secretAccessKey = process.env.R2_SECRET_KEY;
    const bucket = process.env.R2_BUCKET;

    if (!endpoint || !accessKeyId || !secretAccessKey || !bucket) {
      return res.status(500).json({ error: "Missing R2 config in .env" });
    }

    const client = new S3Client({
      region,
      endpoint,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
      forcePathStyle: false,
    });

    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: contentType || "application/octet-stream",
      // nếu muốn public-read có thể thêm ACL: 'public-read' (tùy CORS / policy)
    });

    const signedUrl = await getSignedUrl(client, command, { expiresIn: 3600 }); // 1 giờ
    return res.json({ url: signedUrl, method: "PUT", key });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
