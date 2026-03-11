const express = require("express");
const bodyParser = require("body-parser");
const axios = require("axios");

const app = express();
app.use(bodyParser.json());

const BOT_TOKEN = process.env.BOT_TOKEN;

let videos = [];

app.post("/webhook", async (req, res) => {
  const message = req.body.message;

  if (message && message.video) {
    const fileId = message.video.file_id;
    const caption = message.caption || "New Video";

    videos.unshift({
      fileId,
      caption,
      views: 0
    });
  }

  res.sendStatus(200);
});

app.get("/videos", (req, res) => {
  res.json(videos);
});

app.get("/video/:index", async (req, res) => {
  const index = req.params.index;
  const video = videos[index];

  if (!video) return res.send("Video not found");

  video.views++;

  const file = await axios.get(
    `https://api.telegram.org/bot${BOT_TOKEN}/getFile?file_id=${video.fileId}`
  );

  const filePath = file.data.result.file_path;
  const videoUrl = `https://api.telegram.org/file/bot${BOT_TOKEN}/${filePath}`;

  res.json({
    caption: video.caption,
    videoUrl,
    views: video.views
  });
});

app.get("/", (req, res) => {
  res.send("Backend Running");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Server started"));
