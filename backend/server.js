const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");
require("dotenv").config(); // Load .env file

const app = express();
app.use(cors());
app.use(bodyParser.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log(" MongoDB Connected"))
.catch(err => console.error("MongoDB Connection Error:", err));

// Schema
const messageSchema = new mongoose.Schema({
    wa_id: String,
    name: String,
    text: String,
    status: { type: String, default: "sent" },
    meta_msg_id: String,
    timestamp: Date
});

const Message = mongoose.model("processed_messages", messageSchema);

// API to insert new messages
app.post("/webhook", async (req, res) => {
    const payload = req.body;
    try {
        if (payload.type === "message") {
            await Message.create({
                wa_id: payload.wa_id,
                name: payload.name,
                text: payload.text,
                meta_msg_id: payload.meta_msg_id,
                timestamp: new Date(payload.timestamp)
            });
        } else if (payload.type === "status") {
            await Message.findOneAndUpdate(
                { meta_msg_id: payload.meta_msg_id },
                { status: payload.status }
            );
        }
        res.status(200).send({ success: true });
    } catch (err) {
        res.status(500).send({ error: err.message });
    }
});

// Get all conversations grouped by wa_id
app.get("/conversations", async (req, res) => {
    const messages = await Message.aggregate([
        { $sort: { timestamp: 1 } },
        {
            $group: {
                _id: "$wa_id",
                name: { $first: "$name" },
                messages: { $push: "$$ROOT" }
            }
        }
    ]);
    res.json(messages);
});

// Send message (demo)
app.post("/send", async (req, res) => {
    const { wa_id, name, text } = req.body;
    const newMessage = await Message.create({
        wa_id, name, text, status: "sent", timestamp: new Date()
    });
    res.json(newMessage);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(` Server running on port ${PORT}`));
