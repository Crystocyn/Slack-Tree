import { App } from "@slack/bolt";
import { config } from "dotenv";
import { initializeApp } from "firebase/app";
import { getDatabase, ref, push } from "firebase/database";


config();

const app = new App({
    token: process.env.SLACK_BOT_TOKEN!,
    signingSecret: process.env.SLACK_SIGNING_SECRET!,
});

const firebaseConfig = {
  apiKey: "AIzaSyBNArBCmUwaG82EKqfqfUqVft7INmszORE",
  authDomain: "chrimatree-c2149.firebaseapp.com",
  databaseURL: "https://chrimatree-c2149-default-rtdb.firebaseio.com",
  projectId: "chrimatree-c2149",
  storageBucket: "chrimatree-c2149.firebasestorage.app",
  messagingSenderId: "84925387395",
  appId: "1:84925387395:web:699f7f9817e581896041b6",
  measurementId: "G-DWSTD87MVZ"
};

const firebaseApp = initializeApp(firebaseConfig);
const db = getDatabase(firebaseApp);

function getRandomHexColor(): string {
    const hex = Math.floor(Math.random() * 0xffffff).toString(16);
    return `#${hex.padStart(6, '0')}`;
}

(async () => {
    app.event("member_joined_channel", async ({ event, say }) => {
     if (event.channel === process.env.CHANNEL_ID) {
        await say(`You only have one shot, <@${event.user}> 💡`)
     }
    });

    app.message(/^!roll$/i, async ({ say }) => {
        const diceFaces = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
        const roll = Math.floor(Math.random() * 6) + 1;
        const dieEmoji = diceFaces[roll - 1];
        
        await say(`You rolled a *${roll}* ${dieEmoji}`);
    });

    app.message(/^!coinflip$/i, async ({ say }) => {
        const coin = Math.random() < 0.5 ? "Heads" : "Tails";
        await say(`It landed on *${coin}* 🪙!`);
    });

    app.message(/^!gift\s+(.+)/i, async ({ message, context, client, say }) => {
        const rawText = context.matches[1].trim();
        const hexMatch = rawText.match(/(?:#([0-9a-fA-F]{6})\b|:([0-9a-fA-F]{6}):)/);
    const extractedHex = hexMatch ? (hexMatch[1] || hexMatch[2]) : null;
    const color = extractedHex ? `#${extractedHex}` : getRandomHexColor();
        const cleanMessage = rawText
      .replace(/(?:#[0-9a-fA-F]{6}\b|:[0-9a-fA-F]{6}:)/, "")
      .trim();

        if (!cleanMessage) {
            await say("Please provide a message for your gift.");
            return;
        }

        let userName = "Anonymous";
        if ("user" in message && message.user) {
            try {
                const userInfo = await client.users.info({ user: message.user });
                userName =
                    userInfo.user?.profile?.display_name ||
                    userInfo.user?.real_name ||
                    userInfo.user?.name ||
                    message.user;
            } catch {
                userName = message.user;
            }
        }
        const randomGiftNum = Math.floor(Math.random() * 10);
        const randomX = Math.floor(Math.random() * 81) + 10;
        const randomY = Math.floor(Math.random() * 81) + 10;
        
        await push(ref(db, "gifts"), {
            name: userName.slice(0, 30),
            message: cleanMessage.slice(0, 200),
            picture: `gift${randomGiftNum}.png`,
            color: color,
            x: randomX,
            y: randomY,
        });
        
        await say(`🎁 Your gift has been sent with color \`${color}\`!`);
        await say(`You can view the gifts at: <https://tree.crystocyn.de|Gift-Tree>`);
        });

    await app.start(process.env.PORT || 3000);

    app.logger.info('Your Slack bot is running!');
})();
