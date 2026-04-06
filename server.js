import express from "express";
import fetch from "node-fetch";
import { GoogleAuth } from "google-auth-library";

const app = express();
app.use(express.json());

const PROJECT_ID = "carryo-f0015";

const auth = new GoogleAuth({
  credentials: JSON.parse(process.env.FIREBASE_KEY),
  scopes: ["https://www.googleapis.com/auth/firebase.messaging"],
});

app.post("/send", async (req, res) => {
  try {
    const { token, title, body } = req.body;

    if (!token) {
      return res.status(400).json({ error: "Missing token" });
    }

    const client = await auth.getClient();
    const accessToken = await client.getAccessToken();

    const response = await fetch(
      `https://fcm.googleapis.com/v1/projects/${PROJECT_ID}/messages:send`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: {
            token,
            notification: {
              title: title || "Notification",
              body: body || "Hello 👋",
            },
          },
        }),
      }
    );

    const data = await response.json();
    res.json({ success: true, data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to send push" });
  }
});

app.listen(3000, () => {
  console.log("Push server running on port 3000");
});